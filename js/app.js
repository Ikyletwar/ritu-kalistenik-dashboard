import { getDay } from './data/week.js';
import { qs } from './lib/dom.js';
import { formatClock, formatToday, prefersReducedMotion } from './lib/format.js';
import { unlockAudio } from './lib/sound.js';
import { initToast, notify } from './lib/ui.js';
import { createDataTools } from './modules/data-tools.js';
import { createDayView } from './modules/day.js';
import { createExerciseEditor } from './modules/exercise-editor.js';
import { openGuide, renderGuides } from './modules/guides.js';
import { createProgress } from './modules/progress.js';
import { createProgression } from './modules/progression.js';
import { renderProfile } from './modules/profile.js';
import { createRestTimer } from './modules/rest-timer.js';
import { createSessionFinish } from './modules/session-finish.js';
import { createStopwatch } from './modules/stopwatch.js';
import { createWeeklyTable } from './modules/weekly.js';
import { createStore } from './state/store.js';

function revealTools(target) {
  const section = target ?? qs('#kontrol');
  section?.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'start',
  });
}

function bootstrap() {
  initToast(qs('#toast'));

  const store = createStore();
  const restTimer = createRestTimer(qs('#rest-timer-root'));
  const stopwatch = createStopwatch(qs('#stopwatch-root'));
  createSessionFinish(qs('#finish-root'), store);
  createExerciseEditor(qs('#editor-root'), store);

  renderProfile(qs('#profile-root'));
  renderGuides(qs('#guides-root'));
  createWeeklyTable(qs('#weekly-root'), store);
  createProgression(qs('#progression-root'), store);
  createProgress(qs('#session-progress'), store);
  createDataTools(qs('#data-tools-root'), store);

  createDayView(qs('#day-tabs'), qs('#day-panel'), store, (seconds) => {
    restTimer.setSeconds(seconds, true);
    revealTools(qs('#rest-timer-root'));
    notify(`Rest timer ${seconds} detik dimulai.`);
  });

  const todayLabel = qs('#today-label');
  const todayDateEl = qs('[data-today-date]', todayLabel);
  const todayClockEl = qs('[data-today-clock]', todayLabel);
  const todayActiveEl = qs('[data-today-active]', todayLabel);

  function syncTodayLabel(date = new Date()) {
    const active = getDay(store.getActiveDay());
    const today = getDay(store.getTodayDayId());
    const week = store.getWeekInfo();
    todayDateEl.textContent = `${formatToday(date)} ·`;
    todayClockEl.textContent = formatClock(date);
    todayActiveEl.textContent = `${today.short} · ${active.short} aktif · W${week.week}`;
  }

  function tickClock() {
    const date = new Date();
    if (store.syncToday()) {
      notify(`Hari berganti — ${getDay(store.getTodayDayId()).label} aktif.`);
    }
    syncTodayLabel(date);
  }

  store.subscribe((event) => {
    if (event.type === 'day') syncTodayLabel();
  });

  tickClock();
  window.setInterval(tickClock, 1000);

  document.addEventListener('click', (event) => {
    const guideButton = event.target instanceof Element ? event.target.closest('[data-open-guide]') : null;
    if (guideButton) {
      openGuide(guideButton.dataset.openGuide);
      return;
    }

    const stopwatchButton = event.target instanceof Element ? event.target.closest('[data-open-stopwatch]') : null;
    if (stopwatchButton) {
      revealTools(qs('#stopwatch-root'));
      qs('#stopwatch-root [data-action="toggle"]')?.focus({ preventScroll: true });
    }
  });

  // Web Audio hanya boleh dibuka setelah gesture pengguna.
  window.addEventListener('pointerdown', unlockAudio, { passive: true });
  window.addEventListener('keydown', unlockAudio);
}

bootstrap();
