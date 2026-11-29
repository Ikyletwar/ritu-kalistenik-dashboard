import { getDay } from '../data/week.js';
import { escapeHTML, qs } from '../lib/dom.js';
import { notify } from '../lib/ui.js';

/** Progress bar harian + tombol reset. */
export function createProgress(root, store) {
  let dayId = store.getActiveDay();

  root.innerHTML = `
    <div class="session-progress__top">
      <div>
        <span class="session-progress__label" data-label>Hari ini</span>
        <strong class="tabular" data-count>0 / 0</strong>
      </div>
      <strong class="tabular session-progress__percent" data-percent>0%</strong>
    </div>
    <div class="session-progress__track" role="progressbar" aria-label="Progres sesi" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" data-track>
      <span data-bar></span>
    </div>
    <button type="button" class="btn btn--ghost btn--tiny" data-reset>Reset progres ${escapeHTML(getDay(dayId).label)}</button>
  `;

  const label = qs('[data-label]', root);
  const count = qs('[data-count]', root);
  const percent = qs('[data-percent]', root);
  const track = qs('[data-track]', root);
  const bar = qs('[data-bar]', root);
  const reset = qs('[data-reset]', root);

  function sync() {
    const stats = store.getDayStats(dayId);
    const day = getDay(dayId);
    label.textContent = `${day.label} · ${stats.total === 0 ? 'Recovery' : `${stats.total} unit`}`;
    count.textContent = `${stats.done} / ${stats.total}`;
    percent.textContent = `${stats.percent}%`;
    bar.style.width = `${stats.percent}%`;
    track.setAttribute('aria-valuenow', String(stats.percent));
    reset.textContent = `Reset progres ${day.label}`;
  }

  function setDay(nextDayId) {
    dayId = nextDayId;
    sync();
  }

  reset.addEventListener('click', () => {
    const day = getDay(dayId);
    const confirmed = window.confirm(`Hapus semua centang untuk ${day.label}? Tindakan ini tidak bisa dibatalkan.`);
    if (!confirmed) return;
    store.resetDay(dayId);
    notify(`Progres ${day.label} direset.`);
  });

  store.subscribe((event) => {
    if (event.type === 'day') setDay(event.dayId);
    else sync();
  });

  sync();
  return { setDay, sync };
}
