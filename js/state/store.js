import { DAYS, getDay, getUnits } from '../data/week.js';
import { dateKey, dayIdFromDate } from '../lib/format.js';
import { readJSON, writeJSON } from '../lib/storage.js';

const PROGRESS_KEY = 'ritu.progress.v1';
const ACTIVE_KEY = 'ritu.active.v1';

/**
 * State pusat: progress checklist per hari + hari yang sedang dibuka.
 * Semua perubahan memicu subscriber dengan event { type, ... }.
 */
export function createStore() {
  const savedProgress = readJSON(PROGRESS_KEY, {});
  const progress = {};

  DAYS.forEach((day) => {
    progress[day.id] = {};
    getUnits(day).forEach((unit) => {
      progress[day.id][unit.id] = Boolean(savedProgress?.[day.id]?.[unit.id]);
    });
  });

  let currentDateKey = dateKey();
  const savedActive = readJSON(ACTIVE_KEY, null);
  const activeIsToday = savedActive?.date === currentDateKey && DAYS.some((day) => day.id === savedActive.dayId);
  let activeDay = activeIsToday ? savedActive.dayId : dayIdFromDate();

  const listeners = new Set();
  const emit = (type, payload = {}) => {
    listeners.forEach((listener) => listener({ type, ...payload }));
  };

  return {
    getActiveDay: () => activeDay,

    getTodayDayId: () => dayIdFromDate(),

    /** Dipanggil oleh clock global. True berarti tanggal/hari baru terdeteksi. */
    syncToday() {
      const nextDateKey = dateKey();
      if (nextDateKey === currentDateKey) return false;

      currentDateKey = nextDateKey;
      activeDay = dayIdFromDate();
      writeJSON(ACTIVE_KEY, { date: currentDateKey, dayId: activeDay });
      emit('day', { dayId: activeDay, reason: 'date-change' });
      return true;
    },

    setActiveDay(dayId) {
      if (!DAYS.some((day) => day.id === dayId) || dayId === activeDay) return;
      activeDay = dayId;
      writeJSON(ACTIVE_KEY, { date: dateKey(), dayId });
      emit('day', { dayId });
    },

    getProgress(dayId = activeDay) {
      return progress[dayId] ?? {};
    },

    isDone(dayId, unitId) {
      return Boolean(progress[dayId]?.[unitId]);
    },

    toggleUnit(dayId, unitId) {
      if (!(unitId in (progress[dayId] ?? {}))) return;
      progress[dayId][unitId] = !progress[dayId][unitId];
      writeJSON(PROGRESS_KEY, progress);
      emit('progress', { dayId, unitId });
    },

    resetDay(dayId) {
      Object.keys(progress[dayId] ?? {}).forEach((unitId) => {
        progress[dayId][unitId] = false;
      });
      writeJSON(PROGRESS_KEY, progress);
      emit('progress', { dayId, reset: true });
    },

    getDayStats(dayId) {
      const units = getUnits(getDay(dayId));
      const done = units.filter((unit) => this.isDone(dayId, unit.id)).length;
      return {
        done,
        total: units.length,
        percent: units.length ? Math.round((done / units.length) * 100) : 0,
      };
    },

    subscribe(listener) {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
  };
}
