import { delegate, qs, qsa } from '../lib/dom.js';
import { formatCountdown } from '../lib/format.js';
import { beep, unlockAudio } from '../lib/sound.js';
import { notify } from '../lib/ui.js';

/** Countdown istirahat dengan preset cepat 40/45/60 detik. */
export function createRestTimer(root) {
  root.innerHTML = `
    <article class="card tool-card" aria-labelledby="rest-title">
      <header class="tool-card__head">
        <div>
          <p class="eyebrow">Recovery</p>
          <h3 id="rest-title">Rest Timer</h3>
        </div>
        <span class="status-chip" data-status aria-live="polite">Siap</span>
      </header>

      <div class="timer-display">
        <span class="timer-display__time tabular" data-time aria-label="Sisa waktu">00:45</span>
        <div class="timer-track"><span data-bar></span></div>
      </div>

      <div class="preset-row" role="group" aria-label="Durasi istirahat cepat">
        <button type="button" data-preset="40" aria-pressed="false">40d</button>
        <button type="button" data-preset="45" aria-pressed="false">45d</button>
        <button type="button" data-preset="60" aria-pressed="false">60d</button>
      </div>

      <form class="custom-timer" data-custom-form aria-label="Durasi istirahat kustom" novalidate>
        <label class="sr-only" for="custom-rest">Durasi istirahat kustom dalam detik</label>
        <input
          id="custom-rest"
          data-custom-input
          type="number"
          min="1"
          max="3600"
          step="1"
          inputmode="numeric"
          placeholder="detik"
        />
        <button type="submit">Atur</button>
      </form>

      <div class="tool-actions">
        <button type="button" class="btn" data-action="toggle">Mulai</button>
        <button type="button" class="btn btn--ghost" data-action="reset">Reset</button>
      </div>
      <p class="tool-hint" data-hint>Pilih durasi untuk langsung memulai, atau tekan Mulai.</p>
      <a class="link-button link-button--back" href="#sesi">← Kembali ke checklist</a>
    </article>`;

  const timeEl = qs('[data-time]', root);
  const barEl = qs('[data-bar]', root);
  const statusEl = qs('[data-status]', root);
  const hintEl = qs('[data-hint]', root);
  const toggleEl = qs('[data-action="toggle"]', root);
  const customForm = qs('[data-custom-form]', root);
  const customInput = qs('[data-custom-input]', root);

  let duration = 45;
  let remaining = duration;
  let running = false;
  let completed = false;
  let endAt = 0;
  let interval = null;

  function stopInterval() {
    if (interval !== null) {
      window.clearInterval(interval);
      interval = null;
    }
  }

  function render() {
    timeEl.textContent = formatCountdown(remaining);
    barEl.style.width = `${(remaining / duration) * 100}%`;
    toggleEl.textContent = running ? 'Jeda' : remaining < duration && remaining > 0 ? 'Lanjut' : 'Mulai';

    qsa('[data-preset]', root).forEach((button) => {
      button.setAttribute('aria-pressed', String(Number(button.dataset.preset) === duration));
    });
    customForm.classList.toggle('is-active', ![40, 45, 60].includes(duration));

    let status = 'Siap';
    let hint = 'Pilih preset atau ketik durasi bebas 1–3600 detik, lalu Mulai.';
    let state = 'ready';

    if (running) {
      status = 'Berjalan';
      hint = 'Fokus istirahat. Timer akan berbunyi saat selesai.';
      state = 'running';
    } else if (completed) {
      status = 'Selesai';
      hint = 'Waktunya set berikutnya. Tarik napas, lalu lanjut.';
      state = 'done';
    } else if (remaining < duration) {
      status = 'Jeda';
      hint = 'Tekan Lanjut untuk menyambung timer.';
      state = 'paused';
    }

    statusEl.textContent = status;
    hintEl.textContent = hint;
    root.dataset.state = state;
  }

  function tick() {
    const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    if (left !== remaining) {
      remaining = left;
      render();
    }
    if (left === 0) {
      stopInterval();
      running = false;
      completed = true;
      render();
      beep();
      notify('Rest selesai — lanjut set berikutnya.');
    }
  }

  function start() {
    if (running) return;
    unlockAudio();
    if (remaining === 0) remaining = duration;
    running = true;
    completed = false;
    endAt = Date.now() + remaining * 1000;
    stopInterval();
    interval = window.setInterval(tick, 200);
    render();
  }

  function pause() {
    if (!running) return;
    remaining = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    running = false;
    stopInterval();
    render();
  }

  /** Dipakai preset, input bebas, dan tombol "Istirahat 60d" di kartu gerakan. */
  function setSeconds(seconds, autoStart = false) {
    const value = Number(seconds);
    duration = Math.min(3600, Math.max(1, Math.round(Number.isFinite(value) ? value : 1)));
    remaining = duration;
    customInput.value = String(duration);
    customInput.removeAttribute('aria-invalid');
    running = false;
    completed = false;
    stopInterval();
    render();
    if (autoStart) start();
  }

  delegate(root, 'click', '[data-preset]', (_event, button) => {
    setSeconds(Number(button.dataset.preset), true);
  });

  delegate(root, 'click', '[data-action="toggle"]', () => {
    if (running) pause();
    else start();
  });

  delegate(root, 'click', '[data-action="reset"]', () => setSeconds(duration));

  delegate(root, 'submit', '[data-custom-form]', (event) => {
    event.preventDefault();
    const value = Number(customInput.value);

    if (!Number.isFinite(value) || value < 1 || value > 3600) {
      customInput.setAttribute('aria-invalid', 'true');
      hintEl.textContent = 'Masukkan durasi antara 1–3600 detik.';
      customInput.focus();
      return;
    }

    const seconds = Math.round(value);
    setSeconds(seconds, true);
    notify(`Rest timer ${seconds} detik dimulai.`);
  });

  customInput.addEventListener('input', () => {
    if (customInput.hasAttribute('aria-invalid')) {
      customInput.removeAttribute('aria-invalid');
      render();
    }
  });

  customInput.value = String(duration);
  render();
  return { setSeconds };
}
