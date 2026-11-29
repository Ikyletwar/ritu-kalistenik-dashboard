import { delegate, qs, qsa } from '../lib/dom.js';
import { formatStopwatch } from '../lib/format.js';
import { beep, unlockAudio } from '../lib/sound.js';
import { notify } from '../lib/ui.js';

/** Stopwatch untuk gerakan tahanan (plank, hollow body hold, wall curl). */
export function createStopwatch(root) {
  root.innerHTML = `
    <article class="card tool-card" aria-labelledby="stopwatch-title">
      <header class="tool-card__head">
        <div>
          <p class="eyebrow">Hold Tracker</p>
          <h3 id="stopwatch-title">Stopwatch</h3>
        </div>
        <span class="status-chip" data-status aria-live="polite">Siap</span>
      </header>

      <div class="timer-display">
        <span class="timer-display__time tabular" data-time aria-label="Waktu berjalan">00:00.00</span>
        <div class="target-row" role="group" aria-label="Target tahanan">
          <button type="button" data-target="0" aria-pressed="true">Bebas</button>
          <button type="button" data-target="20" aria-pressed="false">20d</button>
          <button type="button" data-target="30" aria-pressed="false">30d</button>
        </div>

        <form class="custom-timer" data-custom-target-form aria-label="Target tahanan kustom" novalidate>
          <label class="sr-only" for="custom-target">Target tahanan kustom dalam detik</label>
          <input
            id="custom-target"
            data-custom-target-input
            type="number"
            min="1"
            max="3600"
            step="1"
            inputmode="numeric"
            placeholder="detik"
          />
          <button type="submit">Target</button>
        </form>
      </div>

      <div class="tool-actions">
        <button type="button" class="btn" data-action="toggle">Mulai</button>
        <button type="button" class="btn btn--ghost" data-action="lap">Lap</button>
        <button type="button" class="btn btn--ghost" data-action="reset">Reset</button>
      </div>

      <div class="lap-list" data-laps aria-label="Catatan lap"></div>
      <p class="tool-hint">Preset 20d/30d atau ketik target bebas 1–3600 detik untuk hollow hold, reverse plank, dan glute bridge.</p>
      <a class="link-button link-button--back" href="#sesi">← Kembali ke checklist</a>
    </article>`;

  const timeEl = qs('[data-time]', root);
  const statusEl = qs('[data-status]', root);
  const toggleEl = qs('[data-action="toggle"]', root);
  const lapsEl = qs('[data-laps]', root);
  const customForm = qs('[data-custom-target-form]', root);
  const customInput = qs('[data-custom-target-input]', root);
  const hintEl = qs('.tool-hint', root);

  let running = false;
  let startedAt = 0;
  let accumulated = 0;
  let frameId = null;
  let target = 0;
  let targetHit = false;
  let laps = [];

  function elapsed() {
    return accumulated + (running ? performance.now() - startedAt : 0);
  }

  function renderTime(value = elapsed()) {
    timeEl.textContent = formatStopwatch(value);
    root.dataset.hit = String(targetHit);
  }

  function renderControls() {
    toggleEl.textContent = running ? 'Jeda' : accumulated > 0 ? 'Lanjut' : 'Mulai';
    statusEl.textContent = running ? 'Berjalan' : accumulated > 0 ? 'Jeda' : 'Siap';
  }

  function renderLaps() {
    if (laps.length === 0) {
      lapsEl.innerHTML = '<p class="empty-state">Belum ada lap. Tekan Lap untuk menandai segmen.</p>';
      return;
    }
    lapsEl.innerHTML = `
      <ol>
        ${laps
          .map(
            (lap, index) => `
              <li>
                <span>Lap ${laps.length - index}</span>
                <span class="tabular">${formatStopwatch(lap.time)}</span>
                <span class="tabular lap-split">+${formatStopwatch(lap.split)}</span>
              </li>`,
          )
          .join('')}
      </ol>`;
  }

  function renderTargets() {
    qsa('[data-target]', root).forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.target) === target));
    });
    customForm.classList.toggle('is-active', target > 0 && ![20, 30].includes(target));
  }

  function render() {
    renderTime(accumulated);
    renderControls();
    renderLaps();
    renderTargets();
  }

  function frame() {
    if (!running) return;
    const value = elapsed();

    if (target > 0 && !targetHit && value >= target * 1000) {
      targetHit = true;
      beep();
      statusEl.textContent = `Target ${target}d tercapai`;
      notify(`Target ${target} detik tercapai — tahan form tetap rapi.`);
    }

    renderTime(value);
    frameId = window.requestAnimationFrame(frame);
  }

  function start() {
    if (running) return;
    unlockAudio();
    running = true;
    startedAt = performance.now();
    frameId = window.requestAnimationFrame(frame);
    renderControls();
  }

  function pause() {
    if (!running) return;
    accumulated = elapsed();
    running = false;
    window.cancelAnimationFrame(frameId);
    frameId = null;
    renderTime(accumulated);
    renderControls();
  }

  function reset() {
    running = false;
    if (frameId !== null) window.cancelAnimationFrame(frameId);
    frameId = null;
    accumulated = 0;
    targetHit = false;
    laps = [];
    render();
  }

  delegate(root, 'click', '[data-action="toggle"]', () => {
    if (running) pause();
    else start();
  });

  delegate(root, 'click', '[data-action="lap"]', () => {
    if (accumulated === 0 && !running) return;
    const value = elapsed();
    const previous = laps[0]?.time ?? 0;
    laps.unshift({ time: value, split: Math.max(0, value - previous) });
    renderLaps();
  });

  delegate(root, 'click', '[data-action="reset"]', reset);

  delegate(root, 'click', '[data-target]', (_event, button) => {
    target = Number(button.dataset.target);
    targetHit = target > 0 && accumulated >= target * 1000;
    customInput.removeAttribute('aria-invalid');
    renderTargets();
    renderTime(accumulated);
  });

  delegate(root, 'submit', '[data-custom-target-form]', (event) => {
    event.preventDefault();
    const value = Number(customInput.value);

    if (!Number.isFinite(value) || value < 1 || value > 3600) {
      customInput.setAttribute('aria-invalid', 'true');
      hintEl.textContent = 'Masukkan target antara 1–3600 detik.';
      customInput.focus();
      return;
    }

    target = Math.round(value);
    targetHit = accumulated >= target * 1000;
    customInput.removeAttribute('aria-invalid');
    hintEl.textContent = `Target ${target} detik aktif. Tekan Mulai untuk menghitung.`;
    renderTargets();
    renderTime(accumulated);
    notify(`Target stopwatch ${target} detik diset.`);
  });

  customInput.addEventListener('input', () => {
    if (customInput.hasAttribute('aria-invalid')) {
      customInput.removeAttribute('aria-invalid');
      hintEl.textContent = 'Preset 20d/30d atau ketik target bebas 1–3600 detik.';
    }
  });

  render();
  return { reset };
}
