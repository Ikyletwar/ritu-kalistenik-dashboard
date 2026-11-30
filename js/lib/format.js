export const pad2 = (value) => String(Math.max(0, Math.floor(value))).padStart(2, '0');

export function formatCountdown(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  return `${pad2(Math.floor(total / 60))}:${pad2(total % 60)}`;
}

/** Format mm:ss.cs untuk stopwatch. */
export function formatStopwatch(milliseconds) {
  const ticks = Math.max(0, Math.floor(milliseconds / 10));
  const centiseconds = ticks % 100;
  const seconds = Math.floor(ticks / 100) % 60;
  const minutes = Math.floor(ticks / 6000);
  return `${pad2(minutes)}:${pad2(seconds)}.${pad2(centiseconds)}`;
}

const DAY_IDS = ['minggu', 'senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu'];

export function dayIdFromDate(date = new Date()) {
  return DAY_IDS[date.getDay()];
}

export function dateKey(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

const WEEK_INDEX = { senin: 0, selasa: 1, rabu: 2, kamis: 3, jumat: 4, sabtu: 5, minggu: 6 };
const DAY_MS = 86_400_000;

/** Parse "YYYY-MM-DD" sebagai tanggal lokal (bukan UTC). */
export function parseDateKey(key) {
  const [year, month, day] = String(key).split('-').map(Number);
  return new Date(year, (month ?? 1) - 1, day ?? 1);
}

export function addDays(key, amount) {
  const date = parseDateKey(key);
  date.setDate(date.getDate() + amount);
  return dateKey(date);
}

export function mondayOf(key) {
  const date = parseDateKey(key);
  const offset = (date.getDay() + 6) % 7; // Senin = 0
  date.setDate(date.getDate() - offset);
  return dateKey(date);
}

/** Tanggal untuk dayId dalam minggu yang memuat baseKey. */
export function dateForDayInWeek(dayId, baseKey) {
  const monday = parseDateKey(mondayOf(baseKey));
  monday.setDate(monday.getDate() + (WEEK_INDEX[dayId] ?? 0));
  return dateKey(monday);
}

/** Tanggal dayId terdekat sebelum/tepat anchor (dipakai migrasi v1). */
export function legacyDateForDay(dayId, anchorKey) {
  const anchorIndex = WEEK_INDEX[dayIdFromDate(parseDateKey(anchorKey))] ?? 0;
  const dayIndex = WEEK_INDEX[dayId] ?? 0;
  const delta = (anchorIndex - dayIndex + 7) % 7;
  return addDays(anchorKey, -delta);
}

/** Tanggal dayId pada minggu berikutnya dari baseKey. */
export function nextWeekDateForDay(dayId, baseKey) {
  return addDays(dateForDayInWeek(dayId, baseKey), 7);
}

/** W1 = minggu anchor; 4 minggu = 1 bulan program. */
export function weekInfoFromDate(key, anchorKey) {
  const anchorMonday = parseDateKey(mondayOf(anchorKey)).getTime();
  const currentMonday = parseDateKey(mondayOf(key)).getTime();
  const week = Math.max(1, Math.floor((currentMonday - anchorMonday) / (7 * DAY_MS)) + 1);
  return { week, month: Math.ceil(week / 4), weekInMonth: ((week - 1) % 4) + 1 };
}

export function formatToday(date = new Date()) {
  return new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

/** Jam lokal perangkat dalam format 24 jam, termasuk detik. */
export function formatClock(date = new Date()) {
  return `${pad2(date.getHours())}:${pad2(date.getMinutes())}:${pad2(date.getSeconds())}`;
}

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}
