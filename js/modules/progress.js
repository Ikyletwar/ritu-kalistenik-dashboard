import { getDay } from '../data/week.js';
import { escapeHTML, qs } from '../lib/dom.js';
import { notify } from '../lib/ui.js';

/** Progress bar harian, penutupan sesi, dan konfirmasi reset inline. */
export function createProgress(root, store) {
  let dayId = store.getActiveDay();
  let resetArmed = false;
  let resetTimer;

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
    <p class="session-progress__actual" data-actual>Belum ada rep aktual</p>
    <div class="session-progress__actions">
      <button type="button" class="btn btn--ghost btn--tiny" data-finish-current>Tutup sesi</button>
      <button type="button" class="btn btn--ghost btn--tiny" data-reset>Reset progres</button>
    </div>
    <div data-pending-slot></div>
  `;

  const label = qs('[data-label]', root);
  const count = qs('[data-count]', root);
  const percent = qs('[data-percent]', root);
  const track = qs('[data-track]', root);
  const bar = qs('[data-bar]', root);
  const actualText = qs('[data-actual]', root);
  const reset = qs('[data-reset]', root);
  const finish = qs('[data-finish-current]', root);
  const pendingSlot = qs('[data-pending-slot]', root);

  function disarmReset() {
    resetArmed = false;
    reset.classList.remove('is-armed');
    reset.textContent = `Reset progres ${getDay(dayId).label}`;
    window.clearTimeout(resetTimer);
  }

  function syncPending() {
    const pending = store.getPendingPreviousSession();
    if (!pending) {
      pendingSlot.innerHTML = '';
      return;
    }

    const previousDay = getDay(pending.dayId);
    pendingSlot.innerHTML = `
      <div class="pending-banner">
        <div>
          <span class="eyebrow">Sesi kemarin</span>
          <p><strong>${escapeHTML(previousDay.label)} belum ditutup.</strong> Gapapa — aman berhenti di sini.</p>
        </div>
        <button type="button" class="btn btn--tiny" data-finish-prev data-date="${escapeHTML(pending.date)}">
          Tutup ${escapeHTML(previousDay.label)}
        </button>
      </div>`;
  }

  function sync() {
    const stats = store.getDayStats(dayId);
    const day = getDay(dayId);
    const session = store.getSession(dayId);
    label.textContent = `${day.label} · ${store.resolveDate(dayId)}`;
    count.textContent = `${stats.done} / ${stats.total}`;
    percent.textContent = `${stats.percent}%`;
    bar.style.width = `${stats.percent}%`;
    track.setAttribute('aria-valuenow', String(stats.percent));
    actualText.textContent = stats.logged
      ? `${stats.logged} set tercatat · ${stats.below} di bawah minimum · terbaik ${stats.best} rep`
      : 'Belum ada rep aktual';
    finish.textContent = session.closed ? 'Ubah catatan sesi' : 'Tutup sesi';
    if (!resetArmed) reset.textContent = `Reset progres ${day.label}`;
    syncPending();
  }

  function setDay(nextDayId) {
    dayId = nextDayId;
    disarmReset();
    sync();
  }

  reset.addEventListener('click', () => {
    if (!resetArmed) {
      resetArmed = true;
      reset.classList.add('is-armed');
      reset.textContent = 'Yakin? Klik lagi';
      resetTimer = window.setTimeout(disarmReset, 4000);
      return;
    }
    disarmReset();
    store.resetDay(dayId);
    notify(`Progres ${getDay(dayId).label} direset.`);
  });

  finish.addEventListener('click', () => {
    document.dispatchEvent(
      new CustomEvent('ritu:finish', { detail: { dateKey: store.resolveDate(dayId) } }),
    );
  });

  pendingSlot.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('[data-finish-prev]') : null;
    if (!button) return;
    document.dispatchEvent(new CustomEvent('ritu:finish', { detail: { dateKey: button.dataset.date } }));
  });

  store.subscribe((event) => {
    if (event.type === 'day') setDay(event.dayId);
    else sync();
  });

  sync();
  return { setDay, sync };
}
