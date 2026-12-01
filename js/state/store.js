import { DAYS, getDay, getUnits, getUnitsFromExercises } from '../data/week.js';
import {
  dateKey,
  dateForDayInWeek,
  dayIdFromDate,
  legacyDateForDay,
  nextWeekDateForDay,
  parseDateKey,
  weekInfoFromDate,
} from '../lib/format.js';
import { actualSuggestion, summarizeActual } from '../lib/reps.js';
import { readJSON, writeJSON } from '../lib/storage.js';

const STATE_KEY = 'ritu.state.v2';
const LEGACY_PROGRESS_KEY = 'ritu.progress.v1';
const LEGACY_ACTIVE_KEY = 'ritu.active.v1';
const STATE_VERSION = 2;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const LIGHT_MODE_DAYS = new Set(['selasa', 'rabu', 'jumat', 'sabtu']);
const LIGHT_MODE_FLAG = 'lightMode2At';

const isValidDateKey = (value) => DATE_RE.test(String(value ?? '')) && !Number.isNaN(parseDateKey(value).getTime());
const isValidDay = (value) => DAYS.some((day) => day.id === value);
const parseCheckin = (value) => {
  if (value == null || value === '') return null;
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  return Math.min(5, Math.max(1, Math.round(number)));
};

function cleanExercises(list = [], fallbackId = 'custom') {
  const seen = new Set();
  return list.slice(0, 8).map((item, index) => {
    let id = String(item?.id ?? `${fallbackId}-custom-${index + 1}`);
    while (seen.has(id)) id = `${id}-${index + 1}`;
    seen.add(id);
    return {
      id,
      name: String(item?.name ?? 'Gerakan baru').slice(0, 80),
      target: String(item?.target ?? 'Fokus khusus').slice(0, 80),
      sets: Math.min(6, Math.max(1, Math.round(Number(item?.sets) || 2))),
      reps: String(item?.reps ?? '8–10 repetisi').slice(0, 60),
      rest: [40, 45, 60].includes(Number(item?.rest)) ? Number(item.rest) : 60,
      posture: String(item?.posture ?? 'Jaga tubuh tetap lurus dan gerak terkendali.').slice(0, 400),
      ...(item?.progressions ? { progressions: item.progressions } : {}),
    };
  });
}

function makeSession(date, { migrated = false, exercises } = {}) {
  const dayId = dayIdFromDate(parseDateKey(date));
  const day = getDay(dayId);
  const units = {};
  (day.type === 'rest' ? getUnits(day) : getUnitsFromExercises(exercises ?? day.exercises)).forEach((unit) => {
    units[unit.id] = false;
  });
  return {
    date,
    dayId,
    units,
    actual: {},
    status: 'planned',
    closed: false,
    note: '',
    reasons: [],
    effort: null,
    energy: null,
    suggestion: '',
    ...(migrated ? { migrated: true, estimated: true } : {}),
    rev: 1,
    updatedAt: new Date().toISOString(),
  };
}

function normalizeState(raw) {
  const today = dateKey();
  const anchor = isValidDateKey(raw?.settings?.anchorDate) ? raw.settings.anchorDate : today;
  const needsLightMode = !raw?.migration?.[LIGHT_MODE_FLAG];

  const global = Object.fromEntries(
    Object.entries(raw?.templates?.global ?? {})
      .filter(([dayId]) => isValidDay(dayId))
      .map(([dayId, list]) => [dayId, cleanExercises(list, dayId)]),
  );
  const byDate = Object.fromEntries(
    Object.entries(raw?.templates?.byDate ?? {})
      .filter(([date]) => isValidDateKey(date))
      .map(([date, list]) => [date, cleanExercises(list, date)]),
  );

  // Migrasi sekali: hapus template lama Selasa–Sabtu supaya mode ringan benar-benar tampil.
  if (needsLightMode) {
    LIGHT_MODE_DAYS.forEach((dayId) => {
      delete global[dayId];
    });
    Object.keys(byDate).forEach((date) => {
      if (LIGHT_MODE_DAYS.has(dayIdFromDate(parseDateKey(date)))) delete byDate[date];
    });
  }

  const templates = { global, byDate };
  const exercisesFor = (date, dayId) =>
    templates.byDate[date] ?? templates.global[dayId] ?? getDay(dayId).exercises ?? [];

  const sessions = {};
  Object.values(raw?.sessions ?? {}).forEach((session) => {
    if (!isValidDateKey(session?.date) || !isValidDay(session?.dayId)) return;
    const base = makeSession(session.date, {
      migrated: Boolean(session.migrated),
      exercises: exercisesFor(session.date, session.dayId),
    });
    const units = Object.fromEntries(Object.keys(base.units).map((unitId) => [unitId, Boolean(session.units?.[unitId])]));
    const actual = Object.fromEntries(
      Object.entries(session.actual ?? {})
        .filter(([unitId, value]) => unitId in units && Number.isFinite(Number(value)) && Number(value) > 0 && Number(value) <= 100)
        .map(([unitId, value]) => [unitId, Math.round(Number(value))]),
    );
    sessions[session.date] = { ...base, ...session, units, actual };
  });

  const migration = { ...(raw?.migration ?? {}) };
  if (needsLightMode) migration[LIGHT_MODE_FLAG] = new Date().toISOString();

  return {
    version: STATE_VERSION,
    app: 'ritu',
    settings: {
      anchorDate: anchor,
      viewDate: isValidDateKey(raw?.settings?.viewDate) ? raw.settings.viewDate : today,
      lastViewedDayId: isValidDay(raw?.settings?.lastViewedDayId)
        ? raw.settings.lastViewedDayId
        : dayIdFromDate(parseDateKey(today)),
      restPreset: raw?.settings?.restPreset ?? 60,
    },
    sessions,
    templates,
    notes: Array.isArray(raw?.notes) ? raw.notes.slice(-300) : [],
    progression: { ...(raw?.progression ?? {}) },
    migration,
  };
}

function migrateLegacy() {
  const today = dateKey();
  const legacyProgress = readJSON(LEGACY_PROGRESS_KEY, {}) ?? {};
  const legacyActive = readJSON(LEGACY_ACTIVE_KEY, null);
  const anchor = isValidDateKey(legacyActive?.date) ? legacyActive.date : today;
  const sessions = {};

  DAYS.forEach((day) => {
    const source = legacyProgress?.[day.id] ?? {};
    const hasDone = Object.values(source).some(Boolean);
    const isAnchorDay = day.id === dayIdFromDate(parseDateKey(anchor));
    if (!hasDone && !isAnchorDay) return;

    const date = legacyDateForDay(day.id, anchor);
    const session = makeSession(date, { migrated: true });
    Object.entries(source).forEach(([unitId, done]) => {
      if (unitId in session.units) session.units[unitId] = Boolean(done);
    });
    sessions[date] = session;
  });

  return normalizeState({
    settings: {
      anchorDate: anchor,
      viewDate: today,
      lastViewedDayId: isValidDay(legacyActive?.dayId) ? legacyActive.dayId : dayIdFromDate(),
    },
    sessions,
    migration: {
      done: true,
      at: new Date().toISOString(),
      from: { progressKey: LEGACY_PROGRESS_KEY, activeKey: LEGACY_ACTIVE_KEY },
    },
  });
}

function loadState() {
  const saved = readJSON(STATE_KEY, null);
  if (saved?.version === STATE_VERSION && saved?.app === 'ritu') {
    const normalized = normalizeState(saved);
    writeJSON(STATE_KEY, normalized);
    return normalized;
  }
  const migrated = migrateLegacy();
  writeJSON(STATE_KEY, migrated);
  return migrated;
}

function suggestionFor(session, stats, summary) {
  const nextDate = nextWeekDateForDay(session.dayId, session.date);
  const nextLabel = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }).format(
    parseDateKey(nextDate),
  );

  if (session.status === 'skip') return 'Tidak ada penalti. Lanjutkan pola minggu ini tanpa mengejar set.';
  const highEffort = session.effort != null && Number(session.effort) >= 4;
  const lowEnergy = session.energy != null && Number(session.energy) <= 2;
  if (session.status === 'fatigue' || highEffort || lowEnergy) {
    return `Fokus pulih. Senin berikutnya (${nextLabel}) pakai wall press 2×8 sebelum coba Sphinx lagi.`;
  }
  if (/sphinx|tricep/i.test((session.reasons ?? []).join(' '))) {
    return `${nextLabel}: wall press 2×8 atau kneeling tricep ext 2×5, turun 3 detik. Sphinx masih dikunci.`;
  }
  const repAdvice = actualSuggestion(summary, nextLabel);
  if (repAdvice) return repAdvice;
  if (session.status === 'full' && Number(session.effort) <= 2) {
    return `${nextLabel}: tambah 1 repetisi di wide & standard. Variasi lain ditahan.`;
  }
  if (stats.percent < 100) return `${nextLabel}: ulangi target minggu ini dulu, jangan naik dulu.`;
  return `${nextLabel}: lanjut progresi satu variabel saja.`;
}

/**
 * State pusat v2: sesi berbasis tanggal, bukan hanya hari.
 * API lama tetap didukung supaya modul existing tidak perlu rewrite besar.
 */
export function createStore() {
  let state = loadState();
  let activeDay = state.settings.lastViewedDayId;
  const listeners = new Set();

  const emit = (type, payload = {}) => {
    listeners.forEach((listener) => listener({ type, ...payload }));
  };
  const persist = () => writeJSON(STATE_KEY, state);

  function resolveDate(target = activeDay) {
    if (isValidDateKey(target)) return target;
    return dateForDayInWeek(isValidDay(target) ? target : activeDay, state.settings.viewDate);
  }

  function effectiveExercises(dayId, date) {
    const day = getDay(dayId);
    if (day.type === 'rest') return day.exercises ?? [];
    return state.templates.byDate[date] ?? state.templates.global[dayId] ?? day.exercises;
  }

  function syncSessionUnits(session, exercises) {
    const next = {};
    const nextActual = {};
    getUnitsFromExercises(exercises).forEach((unit) => {
      next[unit.id] = Boolean(session.units?.[unit.id]);
      if (Number.isFinite(Number(session.actual?.[unit.id]))) nextActual[unit.id] = Number(session.actual[unit.id]);
    });
    session.units = next;
    session.actual = nextActual;
    markUpdated(session);
  }

  function summaryFor(session) {
    const day = getDay(session.dayId);
    if (day.type === 'rest') return summarizeActual([], {});
    const units = getUnits({ ...day, exercises: effectiveExercises(session.dayId, session.date) });
    return summarizeActual(units, session.actual);
  }

  function ensureSession(target = activeDay) {
    const date = resolveDate(target);
    if (!state.sessions[date]) {
      const dayId = dayIdFromDate(parseDateKey(date));
      state.sessions[date] = makeSession(date, { exercises: effectiveExercises(dayId, date) });
      persist();
    }
    return state.sessions[date];
  }

  function getDayStats(target = activeDay) {
    const session = ensureSession(target);
    const units = Object.keys(session.units);
    const done = units.filter((unitId) => session.units[unitId]).length;
    const summary = summaryFor(session);
    return {
      done,
      total: units.length,
      percent: units.length ? Math.round((done / units.length) * 100) : 0,
      status: session.status,
      closed: session.closed,
      logged: summary.logged,
      hits: summary.hits,
      below: summary.below,
      best: summary.best,
      average: summary.average,
      repTotal: summary.total,
    };
  }

  function markUpdated(session) {
    session.rev = (session.rev ?? 1) + 1;
    session.updatedAt = new Date().toISOString();
  }

  return {
    getActiveDay: () => activeDay,
    getTodayDayId: () => dayIdFromDate(),
    getTodayDate: () => dateKey(),
    getViewDate: () => state.settings.viewDate,
    getAnchorDate: () => state.settings.anchorDate,
    getWeekInfo: () => weekInfoFromDate(state.settings.viewDate, state.settings.anchorDate),
    resolveDate,
    ensureSession,
    getSession: (target = activeDay) => ensureSession(target),

    getEffectiveExercises: (dayId, baseDate = resolveDate(dayId)) => effectiveExercises(dayId, baseDate),
    getEffectiveDay(dayId, baseDate = resolveDate(dayId)) {
      const day = getDay(dayId);
      if (day.type === 'rest') return day;
      return { ...day, exercises: effectiveExercises(dayId, baseDate) };
    },
    getUnitMeta(dayIdOrDate = activeDay) {
      const date = resolveDate(dayIdOrDate);
      const session = ensureSession(date);
      const day = getDay(session.dayId);
      return day.type === 'rest'
        ? getUnits(day)
        : getUnits({ ...day, exercises: effectiveExercises(session.dayId, date) });
    },

    getTemplateSource(dayId, baseDate = resolveDate(dayId)) {
      if (state.templates.byDate[baseDate]) return 'today';
      if (state.templates.global[dayId]) return 'all';
      return 'default';
    },

    saveDayTemplate(dayId, exercises, { scope = 'today', baseDate = resolveDate(dayId) } = {}) {
      if (!isValidDay(dayId) || getDay(dayId).type === 'rest') return null;
      const clean = cleanExercises(exercises, dayId);
      if (scope === 'all') {
        state.templates.global[dayId] = clean;
        Object.values(state.sessions)
          .filter((session) => session.dayId === dayId)
          .forEach((session) => syncSessionUnits(session, clean));
      } else {
        state.templates.byDate[baseDate] = clean;
        syncSessionUnits(ensureSession(baseDate), clean);
      }
      persist();
      emit('template', { dayId, dateKey: baseDate, scope });
      return clean;
    },

    resetDayTemplate(dayId, { scope = 'today', baseDate = resolveDate(dayId) } = {}) {
      if (scope === 'all') delete state.templates.global[dayId];
      else delete state.templates.byDate[baseDate];
      const clean = effectiveExercises(dayId, baseDate);
      if (scope === 'all') {
        Object.values(state.sessions)
          .filter((session) => session.dayId === dayId)
          .forEach((session) => syncSessionUnits(session, clean));
      } else {
        syncSessionUnits(ensureSession(baseDate), clean);
      }
      persist();
      emit('template', { dayId, dateKey: baseDate, scope, reset: true });
      return clean;
    },

    setActiveDay(dayId) {
      if (!isValidDay(dayId) || dayId === activeDay) return;
      activeDay = dayId;
      state.settings.lastViewedDayId = dayId;
      persist();
      emit('day', { dayId, dateKey: resolveDate(dayId) });
    },

    syncToday() {
      const today = dateKey();
      if (today === state.settings.viewDate) return false;
      state.settings.viewDate = today;
      activeDay = dayIdFromDate();
      state.settings.lastViewedDayId = activeDay;
      ensureSession(today);
      persist();
      emit('day', { dayId: activeDay, dateKey: today, reason: 'date-change' });
      return true;
    },

    getDayStats,
    isDone(dayIdOrDate, unitId) {
      return Boolean(ensureSession(dayIdOrDate).units[unitId]);
    },

    toggleUnit(dayIdOrDate, unitId) {
      const session = ensureSession(dayIdOrDate);
      if (!(unitId in session.units)) return;
      session.units[unitId] = !session.units[unitId];
      if (!session.units[unitId]) delete session.actual[unitId];
      markUpdated(session);
      persist();
      emit('unit', { dayId: session.dayId, dateKey: session.date, unitId });
    },

    setActualRep(dayIdOrDate, unitId, value) {
      const session = ensureSession(dayIdOrDate);
      if (!(unitId in session.units)) return;
      const reps = Math.round(Number(value));
      if (!Number.isFinite(reps) || reps < 1 || reps > 100) {
        delete session.actual[unitId];
      } else {
        session.actual[unitId] = reps;
        session.units[unitId] = true;
      }
      markUpdated(session);
      persist();
      emit('actual', { dayId: session.dayId, dateKey: session.date, unitId, reps });
      return reps;
    },

    resetDay(dayIdOrDate) {
      const session = ensureSession(dayIdOrDate);
      Object.keys(session.units).forEach((unitId) => {
        session.units[unitId] = false;
      });
      session.actual = {};
      session.status = 'planned';
      session.closed = false;
      markUpdated(session);
      persist();
      emit('unit', { dayId: session.dayId, dateKey: session.date, reset: true });
    },

    finishSession(target, payload = {}) {
      const session = ensureSession(target);
      const stats = getDayStats(session.date);
      const effort = parseCheckin(payload.effort);
      const energy = parseCheckin(payload.energy);
      let status = payload.status ?? (stats.percent === 100 ? 'full' : 'partial');
      const highEffort = effort != null && effort >= 4;
      const lowEnergy = energy != null && energy <= 2;
      if (highEffort || lowEnergy || status === 'fatigue') status = 'fatigue';

      session.status = status;
      session.closed = true;
      session.note = String(payload.note ?? '').slice(0, 240);
      session.reasons = Array.isArray(payload.reasons) ? payload.reasons.slice(0, 2) : [];
      session.effort = effort;
      session.energy = energy;
      session.actual = Object.fromEntries(
        Object.entries(payload.actual ?? session.actual ?? {})
          .filter(([unitId, value]) => unitId in session.units && Number.isFinite(Number(value)) && Number(value) > 0 && Number(value) <= 100)
          .map(([unitId, value]) => [unitId, Math.round(Number(value))]),
      );
      session.suggestion = suggestionFor(session, stats, summaryFor(session));
      markUpdated(session);

      if (session.note || session.suggestion) {
        state.notes = state.notes.filter((note) => note.sourceDate !== session.date);
        state.notes.push({
          id: `note-${session.date}`,
          sourceDate: session.date,
          dayId: session.dayId,
          forDate: nextWeekDateForDay(session.dayId, session.date),
          text: session.note || session.suggestion,
          suggestion: session.suggestion,
          resolved: false,
        });
      }

      persist();
      emit('session', { dayId: session.dayId, dateKey: session.date, status });
      return session;
    },

    reopenSession(target) {
      const session = ensureSession(target);
      session.closed = false;
      session.status = 'planned';
      markUpdated(session);
      persist();
      emit('session', { dayId: session.dayId, dateKey: session.date, status: 'planned' });
      return session;
    },

    getReminderFor(dayId) {
      const forDate = nextWeekDateForDay(dayId, state.settings.viewDate);
      return state.notes.find((note) => note.forDate === forDate && !note.resolved) ?? null;
    },

    getPendingPreviousSession() {
      const today = state.settings.viewDate;
      const previous = new Date(parseDateKey(today));
      previous.setDate(previous.getDate() - 1);
      const previousKey = dateKey(previous);
      const session = state.sessions[previousKey];
      if (!session || session.closed || getDay(session.dayId).type !== 'workout') return null;
      return session;
    },

    serialize() {
      return JSON.stringify({ ...state, exportedAt: new Date().toISOString() }, null, 2);
    },

    hydrate(json, { mode = 'replace' } = {}) {
      const raw = typeof json === 'string' ? JSON.parse(json) : json;
      if (raw?.app !== 'ritu' || Number(raw?.version) !== STATE_VERSION) {
        throw new Error('File ini bukan cadangan RITU yang didukung.');
      }
      const incoming = normalizeState(raw);
      if (mode === 'replace') {
        state = incoming;
      } else {
        Object.entries(incoming.sessions).forEach(([date, session]) => {
          const local = state.sessions[date];
          if (!local || (session.rev ?? 1) > (local.rev ?? 1)) state.sessions[date] = session;
        });
        const seen = new Set(state.notes.map((note) => note.id));
        incoming.notes.forEach((note) => {
          if (!seen.has(note.id)) state.notes.push(note);
        });
      }
      activeDay = state.settings.lastViewedDayId;
      persist();
      emit('import', { mode });
      return { ok: true, sessions: Object.keys(state.sessions).length };
    },

    getMigrationReport: () => state.migration,
    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
