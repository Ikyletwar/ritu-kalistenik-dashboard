import { getDay } from '../data/week.js';
import { delegate, escapeHTML, qs, qsa } from '../lib/dom.js';
import { parseDateKey } from '../lib/format.js';
import { notify } from '../lib/ui.js';

const REST_OPTIONS = [40, 45, 60];
const formatDate = (key) =>
  new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }).format(parseDateKey(key));
const clone = (exercises) => exercises.map((exercise) => ({ ...exercise, progressions: undefined }));

/** Drawer editor gerakan: scope hari ini saja / semua minggu. */
export function createExerciseEditor(root, store) {
  let context = null;
  let model = [];
  let previousFocus = null;
  let inertRestore = [];

  function close() {
    if (!context) return;
    root.innerHTML = '';
    document.body.classList.remove('is-sheet-open');
    inertRestore.forEach(({ element, value }) => {
      element.inert = value;
    });
    inertRestore = [];
    context = null;
    model = [];
    previousFocus?.focus?.({ preventScroll: true });
    previousFocus = null;
  }

  function exerciseRow(exercise, index, total) {
    return `
      <article class="editor-row" data-editor-row data-index="${index}">
        <header class="editor-row__head">
          <span class="editor-row__index tabular">${String(index + 1).padStart(2, '0')}</span>
          <div class="editor-row__tools">
            <button type="button" class="icon-button icon-button--tiny" data-move="up" ${index === 0 ? 'disabled' : ''} aria-label="Naikkan gerakan ${index + 1}">↑</button>
            <button type="button" class="icon-button icon-button--tiny" data-move="down" ${index === total - 1 ? 'disabled' : ''} aria-label="Turunkan gerakan ${index + 1}">↓</button>
            <button type="button" class="icon-button icon-button--tiny" data-remove aria-label="Hapus gerakan ${index + 1}">✕</button>
          </div>
        </header>

        <div class="editor-row__grid">
          <label class="editor-field editor-field--wide">
            <span>Nama gerakan</span>
            <input type="text" data-field="name" maxlength="80" value="${escapeHTML(exercise.name)}" />
          </label>
          <label class="editor-field">
            <span>Set</span>
            <input type="number" data-field="sets" min="1" max="6" inputmode="numeric" value="${Number(exercise.sets)}" />
          </label>
          <label class="editor-field editor-field--wide">
            <span>Repetisi / durasi</span>
            <input type="text" data-field="reps" maxlength="60" value="${escapeHTML(exercise.reps)}" />
          </label>
        </div>

        <details class="editor-advanced">
          <summary>Opsi lanjutan <span aria-hidden="true">↗</span></summary>
          <div class="editor-row__grid">
            <label class="editor-field editor-field--wide">
              <span>Fokus otot</span>
              <input type="text" data-field="target" maxlength="80" value="${escapeHTML(exercise.target)}" />
            </label>
            <label class="editor-field">
              <span>Istirahat</span>
              <select data-field="rest">
                ${REST_OPTIONS.map(
                  (rest) => `<option value="${rest}" ${Number(exercise.rest) === rest ? 'selected' : ''}>${rest} detik</option>`,
                ).join('')}
              </select>
            </label>
            <label class="editor-field editor-field--full">
              <span>Panduan postur</span>
              <textarea data-field="posture" maxlength="400" rows="3">${escapeHTML(exercise.posture)}</textarea>
            </label>
          </div>
        </details>
      </article>`;
  }

  function renderRows(focusIndex = null) {
    const list = qs('[data-editor-list]', root);
    if (!list) return;
    list.innerHTML = model.map((exercise, index) => exerciseRow(exercise, index, model.length)).join('');
    if (focusIndex != null) {
      qs(`[data-editor-row][data-index="${focusIndex}"] [data-field="name"]`, root)?.focus({ preventScroll: true });
    }
  }

  function readRows() {
    qsa('[data-editor-row]', root).forEach((row, index) => {
      qsa('[data-field]', row).forEach((input) => {
        const field = input.dataset.field;
        model[index][field] = field === 'sets' || field === 'rest' ? Number(input.value) : input.value;
      });
    });
  }

  function showError(message) {
    const error = qs('[data-editor-error]', root);
    if (!error) return;
    error.textContent = message;
    error.hidden = !message;
  }

  function open({ dayId, dateKey = store.resolveDate(dayId) }) {
    if (!dayId || getDay(dayId).type === 'rest') return;
    context = { dayId, dateKey: store.resolveDate(dateKey) };
    model = clone(store.getEffectiveExercises(dayId, context.dateKey));
    previousFocus = document.activeElement;
    const source = store.getTemplateSource(dayId, context.dateKey);
    const sourceLabel = { default: 'template bawaan', today: 'edit hari ini', all: 'edit semua minggu' }[source];

    root.innerHTML = `
      <div class="editor-overlay" data-editor-overlay>
        <section class="editor-drawer" role="dialog" aria-modal="true" aria-labelledby="editor-title">
          <header class="editor-drawer__head">
            <div>
              <p class="eyebrow">Editor gerakan · ${escapeHTML(formatDate(context.dateKey))}</p>
              <h2 id="editor-title">Ubah ${escapeHTML(getDay(dayId).label)}</h2>
              <p class="editor-drawer__sub">Sumber saat ini: ${escapeHTML(sourceLabel)}.</p>
            </div>
            <button type="button" class="icon-button" data-editor-close aria-label="Tutup editor">✕</button>
          </header>

          <form class="editor-form" data-editor-form novalidate>
            <fieldset class="finish-field">
              <legend>Simpan perubahan untuk</legend>
              <div class="finish-status-grid">
                <label class="choice-chip">
                  <input type="radio" name="editor-scope" value="today" checked />
                  <span>Hari ini saja</span>
                </label>
                <label class="choice-chip">
                  <input type="radio" name="editor-scope" value="all" />
                  <span>Semua minggu</span>
                </label>
              </div>
              <p class="editor-scope__hint">Default aman: hanya tanggal ini. Pilih semua minggu untuk mengubah template.</p>
            </fieldset>

            <div data-editor-list></div>

            <p class="editor-error" data-editor-error role="alert" hidden></p>

            <div class="editor-actions">
              <button type="button" class="btn btn--ghost btn--tiny" data-editor-add>Tambah gerakan</button>
              <button type="button" class="btn btn--ghost btn--tiny" data-editor-reset ${source === 'default' ? 'disabled' : ''}>
                Pakai template bawaan
              </button>
              <button type="submit" class="btn">Simpan gerakan</button>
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

    renderRows();
    qs('[data-editor-close]', root)?.focus({ preventScroll: true });
  }

  delegate(root, 'click', '[data-move]', (_event, button) => {
    readRows();
    const row = button.closest('[data-editor-row]');
    const index = Number(row.dataset.index);
    const target = button.dataset.move === 'up' ? index - 1 : index + 1;
    if (target < 0 || target >= model.length) return;
    [model[index], model[target]] = [model[target], model[index]];
    renderRows(target);
  });

  delegate(root, 'click', '[data-remove]', (_event, button) => {
    readRows();
    const row = button.closest('[data-editor-row]');
    const index = Number(row.dataset.index);
    model.splice(index, 1);
    renderRows(Math.min(index, model.length - 1));
    showError('');
  });

  delegate(root, 'click', '[data-editor-add]', () => {
    readRows();
    if (model.length >= 8) {
      showError('Maksimal 8 gerakan per sesi supaya tetap 15–20 menit.');
      return;
    }
    const id = `custom-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    model.push({
      id,
      name: 'Gerakan baru',
      target: 'Fokus otot',
      sets: 2,
      reps: '8–10 repetisi',
      rest: 45,
      posture: 'Jaga tubuh tetap lurus dan gerak terkendali.',
    });
    renderRows(model.length - 1);
    showError('');
  });

  delegate(root, 'click', '[data-editor-close]', close);
  delegate(root, 'click', 'button[data-editor-reset]', (_event, button) => {
    if (button.dataset.confirm !== 'true') {
      button.dataset.confirm = 'true';
      button.textContent = 'Yakin? Klik lagi';
      return;
    }
    store.resetDayTemplate(context.dayId, {
      scope: qs('input[name="editor-scope"]:checked', root)?.value ?? 'today',
      baseDate: context.dateKey,
    });
    close();
    notify('Template bawaan dipulihkan.');
  });

  root.addEventListener('click', (event) => {
    if (event.target === qs('[data-editor-overlay]', root)) close();
  });

  root.addEventListener('submit', (event) => {
    if (!event.target.matches('[data-editor-form]')) return;
    event.preventDefault();
    readRows();

    if (!model.length) return showError('Tambahkan minimal satu gerakan.');
    const invalid = model.findIndex((exercise) => !exercise.name.trim() || !exercise.reps.trim() || exercise.sets < 1);
    if (invalid >= 0) {
      showError('Nama, repetisi, dan jumlah set wajib diisi.');
      qs(`[data-editor-row][data-index="${invalid}"] [data-field="name"]`, root)?.focus();
      return;
    }

    const scope = qs('input[name="editor-scope"]:checked', root)?.value ?? 'today';
    store.saveDayTemplate(context.dayId, model, { scope, baseDate: context.dateKey });
    close();
    notify(`Gerakan disimpan untuk ${scope === 'all' ? 'semua minggu' : 'hari ini'}.`);
  });

  document.addEventListener('keydown', (event) => {
    if (!context) return;
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== 'Tab') return;
    const focusables = qsa(
      'button:not([disabled]), input:not([disabled]), textarea:not([disabled]), select:not([disabled]), summary, [href], [tabindex]:not([tabindex="-1"])',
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

  document.addEventListener('ritu:edit', (event) => open(event.detail ?? {}));

  return { open, close };
}
