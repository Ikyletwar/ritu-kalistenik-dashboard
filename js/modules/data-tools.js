import { escapeHTML, qs } from '../lib/dom.js';
import { writeJSON } from '../lib/storage.js';
import { notify } from '../lib/ui.js';

const BACKUP_KEY = 'ritu.backup.auto';
const formatDate = (key) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short', year: 'numeric' }).format(new Date(`${key}T00:00:00`));

/** Export/import 100% lokal: tidak ada fetch, upload, atau confirm bawaan. */
export function createDataTools(root, store) {
  let pending = null;

  root.innerHTML = `
    <div class="backup-grid">
      <article class="backup-card">
        <p class="eyebrow">Cadangan lokal</p>
        <h3>Ekspor data</h3>
        <p>Unduh seluruh progres, catatan, dan template gerakan sebagai satu file JSON.</p>
        <button type="button" class="btn btn--ghost" data-export>Unduh cadangan</button>
      </article>

      <article class="backup-card">
        <p class="eyebrow">Pulihkan data</p>
        <h3>Impor cadangan</h3>
        <p>Pilih file, lihat pratinjau, lalu pilih gabungkan atau timpa. Cadangan otomatis dibuat sebelum impor.</p>
        <label class="btn" data-import-label>
          Pilih file JSON
          <input type="file" accept=".json,application/json" data-import-input hidden />
        </label>
        <div class="import-preview" data-import-preview role="status" aria-live="polite" hidden></div>
      </article>
    </div>
  `;

  const input = qs('[data-import-input]', root);
  const preview = qs('[data-import-preview]', root);

  function showError(message) {
    preview.hidden = false;
    preview.dataset.state = 'error';
    preview.innerHTML = `
      <p class="import-error"><strong>${escapeHTML(message)}</strong></p>
      <p class="import-preview__hint">Periksa file lalu pilih yang benar. Data saat ini belum diubah.</p>
    `;
  }

  qs('[data-export]', root).addEventListener('click', () => {
    const blob = new Blob([store.serialize()], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `ritu-cadangan-${store.getTodayDate()}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 0);
    notify('Cadangan diunduh ke perangkat.');
  });

  input.addEventListener('change', async () => {
    const file = input.files?.[0];
    if (!file) return;
    pending = null;

    if (file.size > 2_000_000) {
      showError('File terlalu besar. Maksimal 2 MB.');
      return;
    }

    try {
      const text = await file.text();
      const parsed = JSON.parse(text);
      if (parsed?.app !== 'ritu' || Number(parsed?.version) !== 2) {
        throw new Error('File ini bukan cadangan RITU versi 2.');
      }

      const dates = Object.keys(parsed.sessions ?? {}).sort();
      if (!dates.length) throw new Error('Cadangan tidak berisi sesi sama sekali.');

      pending = text;
      preview.hidden = false;
      preview.dataset.state = 'ready';
      preview.innerHTML = `
        <p class="import-preview__file">${escapeHTML(file.name)}</p>
        <dl class="import-preview__stats">
          <div><dt>Versi</dt><dd>${escapeHTML(String(parsed.version))}</dd></div>
          <div><dt>Sesi</dt><dd>${dates.length}</dd></div>
          <div><dt>Rentang</dt><dd>${escapeHTML(formatDate(dates[0]))} – ${escapeHTML(formatDate(dates[dates.length - 1]))}</dd></div>
        </dl>
        <fieldset class="finish-field">
          <legend>Mode impor</legend>
          <label class="choice-chip choice-chip--small">
            <input type="radio" name="import-mode" value="merge" checked />
            <span>Gabungkan (disarankan)</span>
          </label>
          <label class="choice-chip choice-chip--small">
            <input type="radio" name="import-mode" value="replace" />
            <span>Timpa semua data</span>
          </label>
        </fieldset>
        <button type="button" class="btn" data-import-confirm>Terapkan impor</button>
        <p class="import-preview__hint">Data saat ini disimpan otomatis sebelum perubahan diterapkan.</p>
      `;
    } catch (error) {
      showError(error?.message ?? 'File tidak bisa dibaca.');
    }
  });

  preview.addEventListener('click', (event) => {
    const button = event.target instanceof Element ? event.target.closest('[data-import-confirm]') : null;
    if (!button || !pending) return;

    const mode = qs('input[name="import-mode"]:checked', preview)?.value ?? 'merge';
    let backup = null;
    try {
      backup = { at: new Date().toISOString(), payload: store.serialize() };
      writeJSON(BACKUP_KEY, backup);
      const result = store.hydrate(pending, { mode });
      preview.hidden = false;
      preview.dataset.state = 'done';
      preview.innerHTML = `
        <p class="import-preview__done"><strong>Impor selesai.</strong> ${result.sessions} sesi tersedia di perangkat ini.</p>
      `;
      pending = null;
      input.value = '';
      notify(`Impor ${mode === 'merge' ? 'digabungkan' : 'ditimpa'} berhasil.`);
    } catch (error) {
      if (backup) store.hydrate(backup.payload, { mode: 'replace' });
      showError(`Impor dibatalkan: ${error?.message ?? 'data tidak valid'}. Cadangan otomatis dipulihkan.`);
    }
  });

  return { export: () => qs('[data-export]', root)?.click() };
}
