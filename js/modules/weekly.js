import { DAYS } from '../data/week.js';
import { delegate, escapeHTML } from '../lib/dom.js';

const STATUS_LABEL = {
  full: 'Penuh',
  partial: 'Adaptasi',
  fatigue: 'Fatigue',
  skip: 'Skip',
};

/** Tabel ringkasan 7 hari; barisnya juga shortcut ke tab harian. */
export function createWeeklyTable(root, store) {
  root.innerHTML = `
    <table class="week-table">
      <caption class="sr-only">Ringkasan jadwal latihan 7 hari dan progres checklist</caption>
      <thead>
        <tr>
          <th scope="col">Hari</th>
          <th scope="col">Fokus</th>
          <th scope="col">Durasi</th>
          <th scope="col">Volume</th>
          <th scope="col">Progres</th>
        </tr>
      </thead>
      <tbody>
        ${DAYS.map(
          (day) => `
            <tr data-day-row="${day.id}">
              <th scope="row" data-label="Hari">
                <button type="button" class="day-link" data-day="${day.id}">
                  <span class="day-link__code" data-tone="${day.tone}">${escapeHTML(day.code)}</span>
                  <span>${escapeHTML(day.label)}</span>
                  <span class="day-link__today" data-today-badge hidden>HARI INI</span>
                </button>
              </th>
              <td data-label="Fokus">
                <span class="cell-focus">${escapeHTML(day.focus)}</span>
                <span class="cell-tag">${escapeHTML(day.tag)}</span>
              </td>
              <td data-label="Durasi">${day.duration ? `±${day.duration} mnt` : '—'}</td>
              <td data-label="Volume" class="tabular" data-volume="${day.id}"></td>
              <td data-label="Progres">
                <div class="mini-progress">
                  <div class="mini-progress__track"><span data-mini-bar="${day.id}"></span></div>
                  <span class="mini-progress__value tabular" data-mini-value="${day.id}">0%</span>
                </div>
                <span class="mini-status" data-mini-status="${day.id}" hidden></span>
              </td>
            </tr>`,
        ).join('')}
      </tbody>
    </table>
  `;

  delegate(root, 'click', '[data-day]', (_event, button) => store.setActiveDay(button.dataset.day));

  function sync() {
    DAYS.forEach((day) => {
      const stats = store.getDayStats(day.id);
      const row = root.querySelector(`[data-day-row="${day.id}"]`);
      const bar = root.querySelector(`[data-mini-bar="${day.id}"]`);
      const value = root.querySelector(`[data-mini-value="${day.id}"]`);
      const volume = root.querySelector(`[data-volume="${day.id}"]`);
      const button = root.querySelector(`[data-day="${day.id}"]`);
      const badge = root.querySelector(`[data-day="${day.id}"] [data-today-badge]`);
      const statusEl = root.querySelector(`[data-mini-status="${day.id}"]`);
      const session = store.getSession(day.id);

      badge.hidden = day.id !== store.getTodayDayId();
      volume.textContent =
        day.type === 'rest'
          ? 'Recovery'
          : `${stats.total} set${stats.best ? ` · best ${stats.best}` : ''}`;
      bar.style.width = `${stats.percent}%`;
      value.textContent = `${stats.percent}%`;
      statusEl.hidden = !session.closed;
      statusEl.textContent = session.closed ? STATUS_LABEL[session.status] ?? 'Ditutup' : '';
      statusEl.dataset.status = session.status ?? '';
      row.classList.toggle('is-active', day.id === store.getActiveDay());
      button.setAttribute('aria-current', day.id === store.getActiveDay() ? 'true' : 'false');
    });
  }

  store.subscribe(() => sync());
  sync();
  return { sync };
}
