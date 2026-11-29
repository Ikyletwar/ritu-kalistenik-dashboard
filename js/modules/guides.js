import { cooldown } from '../data/cooldown.js';
import { progression } from '../data/progression.js';
import { warmup } from '../data/warmup.js';
import { escapeHTML } from '../lib/dom.js';
import { prefersReducedMotion } from '../lib/format.js';

const guide = (id, index, title, duration, body, open = false) => `
  <details class="guide-card" id="guide-${id}" ${open ? 'open' : ''}>
    <summary>
      <span class="guide-card__index">${index}</span>
      <span class="guide-card__title">
        <strong>${escapeHTML(title)}</strong>
        <small>${escapeHTML(duration)}</small>
      </span>
      <span class="guide-card__chevron" aria-hidden="true">⌄</span>
    </summary>
    <div class="guide-card__body">${body}</div>
  </details>`;

const stretchList = (items) => `
  <ol class="stretch-list">
    ${items
      .map(
        (item) => `
          <li>
            <div class="stretch-list__head">
              <strong>${escapeHTML(item.name)}</strong>
              <span class="time-pill">${item.seconds}d</span>
            </div>
            <p>${escapeHTML(item.cue)}</p>
          </li>`,
      )
      .join('')}
  </ol>`;

const tickList = (items) => `<ul class="tick-list">${items.map((item) => `<li>${escapeHTML(item)}</li>`).join('')}</ul>`;

export function renderGuides(root) {
  root.innerHTML = `
    ${guide(
      'warmup',
      '01',
      warmup.title,
      warmup.durationLabel,
      stretchList(warmup.items),
      true,
    )}
    ${guide(
      'cooldown',
      '02',
      cooldown.title,
      cooldown.durationLabel,
      `${stretchList(cooldown.items)}
       <div class="callout callout--amber"><strong>Catatan gerakan.</strong><p>${escapeHTML(cooldown.note)}</p></div>`,
    )}
    ${guide(
      'progression',
      '03',
      progression.title,
      `Metode: ${progression.method}`,
      `
        <ol class="number-list">
          ${progression.steps
            .map(
              (step) => `
                <li>
                  <strong>${escapeHTML(step.name)}</strong>
                  <p>${escapeHTML(step.detail)}</p>
                </li>`,
            )
            .join('')}
        </ol>
        <div class="callout">
          <strong>${escapeHTML(progression.caution)}</strong>
          <p>${escapeHTML(progression.cautionMeaning)}</p>
        </div>`,
    )}
    ${guide(
      'tips',
      '04',
      'Tips Ectomorph & Coder',
      'Nutrisi, tidur, dan kebiasaan duduk',
      `
        <h4>Nutrisi</h4>
        ${tickList(progression.nutrition)}
        <h4>Tidur & pemulihan</h4>
        ${tickList(progression.sleep)}
        <div class="callout callout--cyan">
          <strong>Kompensasi duduk lama.</strong>
          <p>Sisipkan peregangan ringan di sela ngoding. Rabu dan hari rest sudah menyediakan gerakan koreksi postur.</p>
        </div>`,
    )}
  `;
}

export function openGuide(id) {
  const details = document.getElementById(`guide-${id}`);
  if (!details) return;
  details.open = true;
  details.scrollIntoView({
    behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    block: 'center',
  });
}
