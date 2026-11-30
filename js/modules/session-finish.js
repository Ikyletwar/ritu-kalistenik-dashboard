import { getDay } from '../data/week.js';
import { delegate, escapeHTML, qs, qsa } from '../lib/dom.js';
import { nextWeekDateForDay, parseDateKey } from '../lib/format.js';
import { actualSuggestion, summarizeActual } from '../lib/reps.js';
import { notify } from '../lib/ui.js';

const STATUS = {
  full: 'Target penuh',
  partial: 'Adaptasi',
  fatigue: 'Fatigue',
  skip: 'Skip',
};

const REASONS = ['Sphinx terlalu berat', 'Waktu habis', 'Tubuh lelah', 'Gerakan lain'];

const shortDate = (key) =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }).format(parseDateKey(key));

const statusOf = (stats) => (stats.percent === 100 ? 'full' : 'partial');

function previewFor(session, form, summary) {
  const next = shortDate(nextWeekDateForDay(session.dayId, session.date));
  const status = form.status;
  const effort = Number(form.effort || 0);
  const energy = Number(form.energy || 0);

  if (status === 'skip') return 'Tidak ada penalti. Lanjutkan pola minggu ini tanpa mengejar set.';
  if (status === 'fatigue' || effort >= 4 || energy > 0 && energy <= 2) {
    return `Fokus pulih. ${next} pakai wall press 2×8 sebelum coba Sphinx lagi.`;
  }
  if (form.reasons.some((reason) => /sphinx|tricep/i.test(reason))) {
    return `${next}: wall press 2×8 atau kneeling tricep ext 2×5, turun 3 detik. Sphinx masih dikunci.`;
  }
  const repAdvice = actualSuggestion(summary, next);
  if (repAdvice) return repAdvice;
  if (status === 'full' && effort > 0 && effort <= 2) {
    return `${next}: tambah 1 repetisi di wide & standard. Variasi lain ditahan.`;
  }
  if (form.stats.percent < 100) return `${next}: ulangi target minggu ini dulu, jangan naik dulu.`;
  return `${next}: lanjut progresi satu variabel saja.`;
}

/** Bottom sheet untuk menutup sesi parsial dengan jujur dan adaptif. */
export function createSessionFinish(root, store) {
  let currentDate = null;
  let previousFocus = null;
  let inertRestore = [];

  function formState() {
    const checkedStatus = qs('input[name="finish-status"]:checked', root);
    const actual = Object.fromEntries(
      qsa('[data-actual-unit]', root)
        .map((input) => [input.dataset.actualUnit, input.value.trim()])
        .filter(([, value]) => value !== '' && Number.isFinite(Number(value)) && Number(value) > 0 && Number(value) <= 100)
        .map(([unitId, value]) => [unitId, Math.round(Number(value))]),
    );
    const summary = summarizeActual(store.getUnitMeta(currentDate), actual);
    return {
      status: checkedStatus?.value ?? 'partial',
      reasons: qsa('input[name="finish-reason"]:checked', root).map((input) => input.value),
      effort: qs('[data-checkin="effort"].is-selected', root)?.dataset.value ?? '',
      energy: qs('[data-checkin="energy"].is-selected', root)?.dataset.value ?? '',
      note: qs('[data-finish-note]', root)?.value ?? '',
      actual,
      summary,
      stats: store.getDayStats(currentDate),
    };
  }

  function syncPreview() {
    const session = store.getSession(currentDate);
    const target = qs('[data-finish-preview]', root);
    if (!target) return;
    const form = formState();
    target.textContent = previewFor(session, form, form.summary);
  }

  function syncCheckins() {
    qsa('[data-checkin]', root).forEach((button) => {
      const selected = button.classList.contains('is-selected');
      button.setAttribute('aria-pressed', String(selected));
    });
    syncPreview();
  }

  function close() {
    if (!currentDate) return;
    root.innerHTML = '';
    document.body.classList.remove('is-sheet-open');
    inertRestore.forEach(({ element, value }) => {
      element.inert = value;
    });
    inertRestore = [];
    currentDate = null;
    previousFocus?.focus?.({ preventScroll: true });
    previousFocus = null;
  }

  function open(date = store.resolveDate(store.getActiveDay())) {
    currentDate = store.resolveDate(date);
    const session = store.getSession(currentDate);
    const day = getDay(session.dayId);
    const stats = store.getDayStats(currentDate);
    const units = store.getUnitMeta(currentDate);
    const summary = summarizeActual(units, session.actual);
    const next = shortDate(nextWeekDateForDay(session.dayId, session.date));
    const initialStatus = session.closed ? session.status ?? statusOf(stats) : statusOf(stats);
    const groups = summary.entries.reduce((list, entry) => {
      let group = list.find((item) => item.id === entry.exerciseId);
      if (!group) {
        group = { id: entry.exerciseId, name: entry.exerciseName, entries: [] };
        list.push(group);
      }
      group.entries.push(entry);
      return list;
    }, []);
    previousFocus = document.activeElement;

    root.innerHTML = `
      <div class="finish-overlay" data-finish-overlay>
        <section class="finish-sheet" role="dialog" aria-modal="true" aria-labelledby="finish-title" aria-describedby="finish-subtitle">
          <div class="finish-sheet__handle" aria-hidden="true"></div>
          <header class="finish-sheet__head">
            <div>
              <p class="eyebrow">Penutupan sesi · ${escapeHTML(shortDate(session.date))}</p>
              <h2 id="finish-title">Tutup ${escapeHTML(day.label)}</h2>
              <p id="finish-subtitle" class="finish-sheet__sub">
                ${stats.done} / ${stats.total} set tercentang · ${
                  summary.logged
                    ? `${summary.logged} set tercatat, terbaik ${summary.best} rep. Belum penuh? Wajar.`
                    : 'Belum ada rep aktual. Boleh ditutup apa adanya.'
                }
              </p>
            </div>
            <button type="button" class="icon-button" data-close aria-label="Tutup panel">✕</button>
          </header>

          <form class="finish-form" data-finish-form novalidate>
            <fieldset class="finish-field">
              <legend>Status sesi</legend>
              <div class="finish-status-grid">
                ${Object.entries(STATUS)
                  .map(
                    ([value, label]) => `
                      <label class="choice-chip">
                        <input type="radio" name="finish-status" value="${value}" ${value === initialStatus ? 'checked' : ''} />
                        <span>${escapeHTML(label)}</span>
                      </label>`,
                  )
                  .join('')}
              </div>
            </fieldset>

            <fieldset class="finish-field">
              <legend>Alasan <span class="finish-field__hint">maks. 2</span></legend>
              <div class="reason-chips">
                ${REASONS.map(
                  (reason) => `
                    <label class="choice-chip choice-chip--small">
                      <input type="checkbox" name="finish-reason" value="${escapeHTML(reason)}" ${session.reasons?.includes(reason) ? 'checked' : ''} />
                      <span>${escapeHTML(reason)}</span>
                    </label>`,
                ).join('')}
              </div>
            </fieldset>

            ${
              groups.length
                ? `<details class="finish-reps" ${summary.logged ? 'open' : ''}>
                    <summary>
                      <span>Detail rep per set</span>
                      <span class="finish-reps__count">${summary.logged}/${summary.total} tercatat</span>
                    </summary>
                    <p class="finish-reps__hint">
                      Isi berapa rep yang benar-benar kamu bisa. Di bawah minimum tetap dicatat — itu progres, bukan gagal.
                    </p>
                    <div class="finish-reps__list">
                      ${groups
                        .map(
                          (group) => `
                            <div class="finish-reps__group">
                              <h4>${escapeHTML(group.name)}</h4>
                              <div class="finish-reps__inputs">
                                ${group.entries
                                  .map(
                                    (entry) => `
                                      <label class="finish-reps__input">
                                        <span>${escapeHTML(entry.label)}</span>
                                        <input
                                          type="number"
                                          data-actual-unit="${escapeHTML(entry.unitId)}"
                                          min="1"
                                          max="100"
                                          inputmode="numeric"
                                          value="${entry.value ?? ''}"
                                          placeholder="${entry.min}–${entry.max}"
                                          aria-label="Rep aktual ${escapeHTML(group.name)} ${escapeHTML(entry.label)}"
                                        />
                                      </label>`,
                                  )
                                  .join('')}
                              </div>
                            </div>`,
                        )
                        .join('')}
                    </div>
                  </details>`
                : ''
            }

            <div class="finish-checkins">
              ${['effort', 'energy']
                .map((field) => {
                  const label = field === 'effort' ? 'Seberapa berat?' : 'Sisa energi?';
                  const current = session[field];
                  return `
                    <fieldset class="finish-field">
                      <legend>${label}</legend>
                      <div class="checkin-row">
                        ${[1, 2, 3, 4, 5]
                          .map(
                            (value) => `
                              <button
                                type="button"
                                class="checkin-button ${current === value ? 'is-selected' : ''}"
                                data-checkin="${field}"
                                data-value="${value}"
                                aria-pressed="${current === value}"
                              >${value}</button>`,
                          )
                          .join('')}
                      </div>
                    </fieldset>`;
                })
                .join('')}
            </div>

            <label class="finish-field">
              <span>Catatan untuk ${escapeHTML(next)}</span>
              <span class="finish-field__hint">Catatan ini tidak dipindah ke besok.</span>
              <textarea
                class="finish-textarea"
                data-finish-note
                maxlength="240"
                rows="3"
                placeholder="Contoh: Sphinx masih dikunci, mulai dari wall press."
              >${escapeHTML(session.note ?? '')}</textarea>
            </label>

            <div class="finish-suggestion" role="status" aria-live="polite">
              <span class="finish-suggestion__label">Saran RITU</span>
              <p data-finish-preview></p>
            </div>

            <div class="finish-actions">
              <button type="button" class="btn btn--ghost" data-cancel>Nanti saja</button>
              <button type="submit" class="btn">Simpan penutupan</button>
            </div>
          </form>
        </section>
      </div>`;

    document.body.classList.add('is-sheet-open');
    [qs('.topbar'), qs('#main')].forEach((element) => {
      if (!element) return;
      inertRestore.push({ element, value: element.inert });
      element.inert = true;
    });

    syncCheckins();
    qs('[data-close]', root)?.focus({ preventScroll: true });
  }

  delegate(root, 'click', '[data-checkin]', (_event, button) => {
    const field = button.dataset.checkin;
    qsa(`[data-checkin="${field}"]`, root).forEach((sibling) => {
      sibling.classList.toggle('is-selected', sibling === button);
    });
    syncCheckins();
  });

  delegate(root, 'change', 'input[type="radio"], input[type="checkbox"]', () => {
    const reasons = qsa('input[name="finish-reason"]:checked', root);
    if (reasons.length <= 2) {
      syncPreview();
      return;
    }
    const last = reasons[reasons.length - 1];
    last.checked = false;
    notify('Maksimal dua alasan. Pilih yang paling berpengaruh.');
    syncPreview();
  });

  delegate(root, 'input', '[data-actual-unit]', syncPreview);
  delegate(root, 'change', '[data-actual-unit]', syncPreview);

  delegate(root, 'click', '[data-close], [data-cancel]', close);

  root.addEventListener('click', (event) => {
    if (event.target === qs('[data-finish-overlay]', root)) close();
  });

  qs('[data-finish-form]', root)?.addEventListener?.('submit', (event) => event.preventDefault());
  root.addEventListener('submit', (event) => {
    if (!event.target.matches('[data-finish-form]')) return;
    event.preventDefault();
    const form = formState();
    if (form.reasons.length > 2) return;
    const session = store.finishSession(currentDate, form);
    close();
    notify(`Sesi ${getDay(session.dayId).label} ditutup · ${STATUS[session.status]}.`);
  });

  document.addEventListener('keydown', (event) => {
    if (!currentDate) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;

    const focusables = qsa(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
      root,
    ).filter((element) => element.getClientRects().length > 0);
    if (!focusables.length) return;

    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener('ritu:finish', (event) => {
    open(event.detail?.dateKey ?? store.resolveDate(store.getActiveDay()));
  });

  return { open, close };
}
