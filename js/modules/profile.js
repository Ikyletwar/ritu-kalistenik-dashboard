import { athlete } from '../data/athlete.js';
import { escapeHTML } from '../lib/dom.js';

const list = (items) => items.map((item) => `<li>${escapeHTML(item)}</li>`).join('');

export function renderProfile(root) {
  root.innerHTML = `
    <article class="card profile-card" aria-labelledby="profile-title">
      <div class="profile-card__head">
        <div>
          <p class="eyebrow">Athlete Profile / Ringkasan Target</p>
          <h2 id="profile-title" class="profile-card__title">Fondasi kecil, progresi nyata.</h2>
        </div>
        <span class="status-chip status-chip--cyan">RETRAINING · W1</span>
      </div>

      <dl class="stat-grid">
        ${athlete.identity
          .map(
            (item) => `
              <div class="stat">
                <dt>${escapeHTML(item.label)}</dt>
                <dd>${escapeHTML(item.value)}</dd>
              </div>`,
          )
          .join('')}
      </dl>

      <div class="profile-columns">
        <div class="profile-column">
          <h3>Latar belakang</h3>
          <ul class="tick-list">${list(athlete.background)}</ul>
        </div>
        <div class="profile-column">
          <h3>Kebiasaan</h3>
          <ul class="tick-list">${list(athlete.lifestyle)}</ul>
        </div>
      </div>

      <div class="target-block">
        <h3>Target utama</h3>
        <div class="tag-row">
          ${athlete.targets.map((target) => `<span class="tag tag--accent">${escapeHTML(target)}</span>`).join('')}
        </div>
      </div>

      <div class="constraint-block">
        <h3>Aturan main</h3>
        <ul class="constraint-grid">${list(athlete.constraints)}</ul>
      </div>
    </article>
  `;
}
