import { DAYS, getUnits } from '../data/week.js';
import { delegate, escapeHTML, qs, qsa } from '../lib/dom.js';
import { parseDateKey } from '../lib/format.js';
import { quickRepValues, summarizeActual } from '../lib/reps.js';

const isHold = (reps) => /tahan|kontraksi|detik kerja/i.test(reps);
const STATUS_LABEL = {
  full: 'Target penuh',
  partial: 'Adaptasi',
  fatigue: 'Fatigue',
  skip: 'Skip',
};

const formatShort = (key) =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }).format(parseDateKey(key));

/** Tab harian + daftar gerakan + checklist set. */
export function createDayView(tabsRoot, panelRoot, store, onRest) {
  let dayId = store.getActiveDay();

  tabsRoot.innerHTML = DAYS.map(
    (day) => `
      <button
        type="button"
        role="tab"
        id="tab-${day.id}"
        data-day-tab="${day.id}"
        aria-controls="day-panel"
        aria-selected="false"
        tabindex="-1"
        data-tone="${day.tone}"
      >
        <span class="tab__code">${escapeHTML(day.code)}</span>
        <span class="tab__label">${escapeHTML(day.label)}</span>
        <span class="tab__today" data-today-badge hidden>HARI INI</span>
      </button>`,
  ).join('');

  function syncTabs() {
    const todayId = store.getTodayDayId();
    qsa('[role="tab"]', tabsRoot).forEach((tab) => {
      const active = tab.dataset.dayTab === dayId;
      const isToday = tab.dataset.dayTab === todayId;
      const badge = qs('[data-today-badge]', tab);

      tab.setAttribute('aria-selected', String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.classList.toggle('is-active', active);
      tab.classList.toggle('is-today', isToday);
      badge.hidden = !isToday;
    });
  }

  function setchecklist(units, actual = {}) {
    return units
      .map((unit) => {
        const values = unit.min != null ? quickRepValues(unit.reps ?? `${unit.min}–${unit.max}`) : [];
        const recorded = actual[unit.id];
        return `
          <div class="set-item" data-set-item="${escapeHTML(unit.id)}">
            <label class="set-chip">
              <input type="checkbox" data-unit="${escapeHTML(unit.id)}" />
              <span class="set-chip__box" aria-hidden="true"></span>
              <span>${escapeHTML(unit.label)}</span>
              <span class="set-chip__actual" data-actual-badge ${recorded ? '' : 'hidden'}>
                ${recorded ? `${escapeHTML(String(recorded))} rep` : ''}
              </span>
            </label>
            ${
              values.length
                ? `<div class="set-reps" data-reps-row hidden>
                    <span class="set-reps__label">Rep aktual · target ${escapeHTML(String(unit.min))}–${escapeHTML(String(unit.max))}</span>
                    <div class="set-reps__quick">
                      ${values
                        .map(
                          (value) => `<button type="button" class="rep-button" data-rep="${value}" aria-pressed="false">${value}</button>`,
                        )
                        .join('')}
                    </div>
                    <label class="set-reps__custom">
                      <span class="sr-only">Rep aktual khusus untuk ${escapeHTML(unit.label)}</span>
                      <input type="number" data-rep-custom min="1" max="100" inputmode="numeric" placeholder="lain" />
                    </label>
                  </div>`
                : ''
            }
          </div>`;
      })
      .join('');
  }

  function exerciseCard(exercise, index, units, actual = {}) {
    const hold = isHold(exercise.reps);
    return `
      <article class="exercise" data-exercise-id="${escapeHTML(exercise.id)}">
        <div class="exercise__top">
          <div class="exercise__heading">
            <span class="exercise__index">${String(index + 1).padStart(2, '0')}</span>
            <div>
              <h4>${escapeHTML(exercise.name)}</h4>
              <p class="exercise__target">${escapeHTML(exercise.target)}</p>
            </div>
          </div>
          <div class="exercise__meta">
            <span>${exercise.sets} set × ${escapeHTML(exercise.reps)}</span>
            <span>Istirahat ${exercise.rest}d</span>
          </div>
        </div>

        <fieldset class="sets">
          <legend class="sr-only">Checklist set: ${escapeHTML(exercise.name)}</legend>
          ${setchecklist(units, actual)}
        </fieldset>

        <details class="posture">
          <summary>Panduan postur <span aria-hidden="true">↗</span></summary>
          <p>${escapeHTML(exercise.posture)}</p>
        </details>

        <div class="exercise__actions">
          <button type="button" class="btn btn--tiny" data-rest="${exercise.rest}">Istirahat ${exercise.rest}d</button>
          ${hold ? '<button type="button" class="btn btn--tiny btn--ghost" data-open-stopwatch>Buka stopwatch</button>' : ''}
        </div>
      </article>`;
  }

  function renderPanel() {
    const date = store.resolveDate(dayId);
    const day = store.getEffectiveDay(dayId, date);
    const units = getUnits(day);
    const stats = store.getDayStats(dayId);
    panelRoot.setAttribute('aria-labelledby', `tab-${day.id}`);

    if (day.type === 'rest') {
      panelRoot.innerHTML = `
        <div class="day-panel__inner" data-tone="${day.tone}">
          <header class="day-header">
            <div>
              <p class="eyebrow">${escapeHTML(day.tag)}</p>
              <h3>${escapeHTML(day.focus)}</h3>
            </div>
            <div class="day-header__meta">
              <span>${units.length} tugas recovery</span>
              <span class="tabular">${stats.percent}% selesai</span>
            </div>
          </header>
          <div class="rest-hero">
            <span class="rest-hero__code">RS</span>
            <div>
              <h4>Tidak ada sesi hari ini.</h4>
              ${day.notes.map((note) => `<p>${escapeHTML(note)}</p>`).join('')}
            </div>
          </div>
          <fieldset class="sets sets--recovery">
            <legend>Checklist pemulihan</legend>
            ${setchecklist(units, {})}
          </fieldset>
        </div>`;
    } else {
      const session = store.getSession(dayId);
      const reminder = store.getReminderFor(dayId);
      const stateLabel = session.closed ? STATUS_LABEL[session.status] ?? 'Ditutup' : 'Sesi terbuka';
      const actualSummary = summarizeActual(units, session.actual);
      const actualText = actualSummary.logged
        ? `${actualSummary.logged} set tercatat · terbaik ${actualSummary.best} rep`
        : 'Belum ada rep aktual';

      panelRoot.innerHTML = `
        <div class="day-panel__inner" data-tone="${day.tone}">
          <header class="day-header">
            <div>
              <p class="eyebrow">${escapeHTML(day.tag)}</p>
              <h3>${escapeHTML(day.focus)}</h3>
            </div>
            <div class="day-header__meta">
              <span>${day.exercises.length} gerakan</span>
              <span>${stats.total} set</span>
              <span>±${day.duration} menit</span>
              <span class="status-chip ${session.closed ? 'status-chip--cyan' : ''}">${escapeHTML(stateLabel)}</span>
            </div>
          </header>

          <div class="prep-strip">
            <span class="prep-strip__code">03'</span>
            <p><strong>Pemanasan wajib</strong> sebelum set pertama.</p>
            <button type="button" class="link-button" data-open-guide="warmup">Buka panduan →</button>
          </div>

          ${
            reminder
              ? `<div class="reminder-strip">
                   <span class="reminder-strip__label">Catatan ${escapeHTML(formatShort(reminder.forDate))}</span>
                   <p>${escapeHTML(reminder.text || reminder.suggestion)}</p>
                 </div>`
              : ''
          }

          <div class="exercise-list">
            ${day.exercises
              .map((exercise, index) =>
                exerciseCard(
                  exercise,
                  index,
                  units.filter((unit) => unit.exerciseId === exercise.id),
                  session.actual,
                ),
              )
              .join('')}
          </div>

          <div class="prep-strip prep-strip--cool">
            <span class="prep-strip__code">02'</span>
            <p><strong>Pendinginan</strong> setelah set terakhir.</p>
            <button type="button" class="link-button" data-open-guide="cooldown">Buka panduan →</button>
          </div>

          <div class="session-cta">
            <div>
              <span class="eyebrow">Penutupan sesi</span>
              <p><span data-cta-count>${stats.done} / ${stats.total} set</span> · <span data-cta-actual>${actualText}</span></p>
              <p class="session-cta__hint">${
                session.closed ? 'Fase selesai · catatan bisa diubah kapan saja.' : 'Fase boleh selesai walau belum penuh.'
              }</p>
            </div>
            <div class="session-cta__actions">
              <button type="button" class="btn btn--ghost btn--tiny" data-edit-exercises>
                Edit gerakan
              </button>
              <button type="button" class="btn" data-finish data-date="${escapeHTML(session.date)}">
                ${session.closed ? 'Ubah catatan sesi' : 'Selesaikan sesi'}
              </button>
            </div>
          </div>
        </div>`;
    }

    syncProgress();
  }

  function syncProgress() {
    const stats = store.getDayStats(dayId);
    const actual = store.getSession(dayId).actual;
    const ctaCount = qs('[data-cta-count]', panelRoot);
    if (ctaCount) ctaCount.textContent = `${stats.done} / ${stats.total} set`;
    const ctaActual = qs('[data-cta-actual]', panelRoot);
    if (ctaActual) {
      ctaActual.textContent = stats.logged
        ? `${stats.logged} set tercatat · terbaik ${stats.best} rep`
        : 'Belum ada rep aktual';
    }

    qsa('[data-set-item]', panelRoot).forEach((item) => {
      const unitId = item.dataset.setItem;
      const checked = qs('input[data-unit]', item)?.checked ?? false;
      const row = qs('[data-reps-row]', item);
      if (row) row.hidden = !checked;

      const badge = qs('[data-actual-badge]', item);
      if (badge) {
        badge.hidden = actual[unitId] == null;
        badge.textContent = actual[unitId] == null ? '' : `${actual[unitId]} rep`;
      }

      qsa('[data-rep]', item).forEach((button) => {
        const selected = Number(button.dataset.rep) === Number(actual[unitId]);
        button.classList.toggle('is-selected', selected);
        button.setAttribute('aria-pressed', String(selected));
      });

      const custom = qs('[data-rep-custom]', item);
      if (custom && document.activeElement !== custom) custom.value = actual[unitId] ?? '';
    });

    qsa('input[data-unit]', panelRoot).forEach((input) => {
      input.checked = store.isDone(dayId, input.dataset.unit);
      input.closest('.set-chip')?.classList.toggle('is-done', input.checked);
    });

    qsa('[data-exercise-id]', panelRoot).forEach((card) => {
      const inputs = qsa('input[data-unit]', card);
      const complete = inputs.length > 0 && inputs.every((input) => input.checked);
      card.classList.toggle('is-complete', complete);
    });
  }

  function revealActiveTab() {
    const activeTab = qs(`[data-day-tab="${dayId}"]`, tabsRoot);
    if (!activeTab) return;

    const tabRect = activeTab.getBoundingClientRect();
    const containerRect = tabsRoot.getBoundingClientRect();
    const outside = tabRect.left < containerRect.left || tabRect.right > containerRect.right;
    if (!outside) return;

    const targetLeft =
      tabsRoot.scrollLeft + tabRect.left - containerRect.left - (containerRect.width - tabRect.width) / 2;
    // Langsung, tanpa animasi: ini scroll internal tabs, bukan scroll halaman.
    tabsRoot.scrollLeft = Math.max(0, targetLeft);
  }

  function setDay(nextDayId) {
    dayId = nextDayId;
    syncTabs();
    revealActiveTab();
    renderPanel();
  }

  delegate(tabsRoot, 'click', '[role="tab"]', (_event, tab) => store.setActiveDay(tab.dataset.dayTab));

  tabsRoot.addEventListener('keydown', (event) => {
    const tabs = qsa('[role="tab"]', tabsRoot);
    const current = tabs.indexOf(document.activeElement);
    if (current < 0) return;

    let next = current;
    if (event.key === 'ArrowRight') next = (current + 1) % tabs.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
    else if (event.key === 'Home') next = 0;
    else if (event.key === 'End') next = tabs.length - 1;
    else return;

    event.preventDefault();
    store.setActiveDay(tabs[next].dataset.dayTab);
    tabs[next].focus();
  });

  delegate(panelRoot, 'change', 'input[data-unit]', (_event, input) => {
    store.toggleUnit(dayId, input.dataset.unit);
  });

  delegate(panelRoot, 'click', '[data-rep]', (_event, button) => {
    const item = button.closest('[data-set-item]');
    if (item) store.setActualRep(dayId, item.dataset.setItem, button.dataset.rep);
  });

  delegate(panelRoot, 'change', '[data-rep-custom]', (_event, input) => {
    const item = input.closest('[data-set-item]');
    if (item) store.setActualRep(dayId, item.dataset.setItem, input.value);
  });

  delegate(panelRoot, 'click', '[data-rest]', (_event, button) => {
    onRest(Number(button.dataset.rest));
  });

  delegate(panelRoot, 'click', '[data-finish]', (_event, button) => {
    document.dispatchEvent(
      new CustomEvent('ritu:finish', { detail: { dateKey: button.dataset.date ?? store.resolveDate(dayId) } }),
    );
  });

  delegate(panelRoot, 'click', '[data-edit-exercises]', () => {
    document.dispatchEvent(
      new CustomEvent('ritu:edit', { detail: { dayId, dateKey: store.resolveDate(dayId) } }),
    );
  });

  store.subscribe((event) => {
    if (event.type === 'day') setDay(event.dayId);
    else if (event.type === 'import' || event.type === 'template') renderPanel();
    else if (event.dayId === dayId) {
      if (event.type === 'session' || event.reset) renderPanel();
      else syncProgress();
    }
  });

  setDay(dayId);
  return { setDay, syncProgress };
}
