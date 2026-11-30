import { addDays, mondayOf, parseDateKey } from '../lib/format.js';

const MODES = [
  { name: 'Fondasi', note: 'Target rapi, RPE ringan' },
  { name: 'Reps +1', note: 'Tambah 1 repetisi' },
  { name: 'Tempo 3d', note: 'Turun 3 detik' },
  { name: 'Deload', note: 'Volume turun, pulih' },
];

const formatDay = (key) =>
  new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'short' }).format(parseDateKey(key));

/** Strip progresi 4 minggu per bulan: satu variabel per minggu, W4 deload. */
export function createProgression(root, store) {
  const anchorMonday = mondayOf(store.getAnchorDate());
  const current = store.getWeekInfo();
  const firstGlobalWeek = current.week - current.weekInMonth + 1;

  const weeks = MODES.map((mode, index) => {
    const globalWeek = firstGlobalWeek + index;
    const monday = addDays(anchorMonday, (globalWeek - 1) * 7);
    const sunday = addDays(monday, 6);
    const weekInMonth = ((globalWeek - 1) % 4) + 1;
    const month = Math.ceil(globalWeek / 4);
    const state = globalWeek === current.week ? 'current' : globalWeek < current.week ? 'past' : 'future';

    return { ...mode, globalWeek, weekInMonth, month, monday, sunday, state };
  });

  const nextMonth = addDays(anchorMonday, current.month * 28);

  root.innerHTML = `
    <div class="progression-strip" role="list" aria-label="Progresi empat minggu">
      ${weeks
        .map(
          (week) => `
            <article class="progression-week progression-week--${week.state}" role="listitem" data-week="${week.globalWeek}">
              <div class="progression-week__top">
                <span class="progression-week__code">M${week.month} · W${week.weekInMonth}</span>
                ${week.state === 'current' ? '<span class="status-chip status-chip--cyan">Berjalan</span>' : ''}
              </div>
              <h3>${week.name}</h3>
              <p>${week.note}</p>
              <span class="progression-week__date tabular">${formatDay(week.monday)} – ${formatDay(week.sunday)}</span>
            </article>`,
        )
        .join('')}
    </div>
    <p class="progression-note">
      Progresi naik satu variabel saja. Minggu ke-4 selalu deload. Bulan berikutnya mulai
      <strong>${formatDay(nextMonth)}</strong> dengan fondasi baru.
    </p>
  `;
}
