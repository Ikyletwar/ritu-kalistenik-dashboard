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
