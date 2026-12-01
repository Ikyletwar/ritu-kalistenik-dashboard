/** Uji migrasi v1→v2, penutupan sesi, editor template, dan round-trip cadangan. */
import assert from 'node:assert/strict';

class MemoryStorage {
  #data = new Map();
  getItem(key) {
    return this.#data.has(key) ? this.#data.get(key) : null;
  }
  setItem(key, value) {
    this.#data.set(key, String(value));
  }
  removeItem(key) {
    this.#data.delete(key);
  }
}

globalThis.window = { localStorage: new MemoryStorage() };

const { createStore } = await import('../js/state/store.js');

const ANCHOR = '2026-11-30';
const NEXT_MONDAY = '2026-12-07';

window.localStorage.setItem('ritu.active.v1', JSON.stringify({ dayId: 'senin', date: ANCHOR }));
window.localStorage.setItem(
  'ritu.progress.v1',
  JSON.stringify({
    senin: {
      'senin-wide-push::set-1': true,
      'senin-standard-push::set-1': true,
    },
  }),
);

const store = createStore();

// Migrasi: progres lama jadi sesi ber-tanggal, bukan RPE asli.
assert.equal(store.getMigrationReport()?.done, true, 'migrasi v1 tidak tercatat');
assert.equal(store.resolveDate('senin'), ANCHOR);
const migrated = store.getSession(ANCHOR);
assert.equal(migrated.migrated, true);
assert.equal(migrated.estimated, true);
assert.equal(store.getDayStats('senin').done, 2);

// Penutupan parsial Senin tetap menghasilkan saran untuk Senin depan.
const closed = store.finishSession('senin', {
  status: 'partial',
  reasons: ['Sphinx terlalu berat'],
  note: 'Sphinx dikunci dulu.',
  effort: 4,
  energy: 2,
});
assert.equal(closed.closed, true);
assert.equal(closed.status, 'fatigue');
assert.match(closed.suggestion, /7 Des/);
const reminder = store.getReminderFor('senin');
assert.equal(reminder?.forDate, NEXT_MONDAY);
assert.equal(reminder?.resolved, false);

// Selasa tidak menjadi make-up Senin; sesi kemarin hanya muncul jika belum ditutup.
store.reopenSession(ANCHOR);
const tuesdayState = JSON.parse(store.serialize());
tuesdayState.settings.viewDate = '2026-12-01';
tuesdayState.settings.lastViewedDayId = 'selasa';
store.hydrate(tuesdayState, { mode: 'replace' });
assert.equal(store.getPendingPreviousSession()?.dateKey ?? store.getPendingPreviousSession()?.date, ANCHOR);
assert.equal(store.resolveDate('selasa'), '2026-12-01');
assert.equal(store.resolveDate('senin'), ANCHOR);

// Editor: scope global berlaku minggu depan, scope hari ini tidak.
const exercise = (id, name) => ({
  id,
  name,
  target: 'Dada',
  sets: 2,
  reps: '8 repetisi',
  rest: 45,
  posture: 'Tubuh lurus, gerak terkendali.',
});
store.saveDayTemplate('senin', [exercise('senin-wide-push', 'Wide baru')], {
  scope: 'all',
  baseDate: ANCHOR,
});
assert.equal(store.getEffectiveExercises('senin', NEXT_MONDAY)[0].name, 'Wide baru');
store.saveDayTemplate('senin', [exercise('senin-wide-push', 'Wide hari ini')], {
  scope: 'today',
  baseDate: ANCHOR,
});
assert.equal(store.getTemplateSource('senin', ANCHOR), 'today');
assert.equal(store.getTemplateSource('senin', NEXT_MONDAY), 'all');
assert.equal(store.getEffectiveExercises('senin', ANCHOR)[0].name, 'Wide hari ini');
assert.equal(store.getEffectiveExercises('senin', NEXT_MONDAY)[0].name, 'Wide baru');

// Rep aktual: set selesai tetap jujur tercatat walau di bawah minimum target.
store.setActualRep('rabu', 'rabu-glute-bridge::set-1', 6);
store.setActualRep('rabu', 'rabu-glute-bridge::set-2', 7);
const repStats = store.getDayStats('rabu');
assert.equal(repStats.logged, 2);
assert.equal(repStats.below, 2);
assert.equal(repStats.best, 7);
const repClosed = store.finishSession('rabu', {
  status: 'partial',
  reasons: [],
  effort: 2,
  energy: 4,
  note: '',
});
assert.equal(repClosed.actual['rabu-glute-bridge::set-2'], 7);
assert.match(repClosed.suggestion, /Fase ditutup.*Terbaik 7 rep/);
assert.equal(store.getReminderFor('rabu')?.suggestion, repClosed.suggestion);

// Check-in kosong bukan fatigue: null tidak boleh terbaca sebagai energi 0.
const noCheckin = store.finishSession('kamis', { status: 'partial', reasons: [], note: '', effort: '', energy: '' });
assert.equal(noCheckin.status, 'partial');
assert.doesNotMatch(noCheckin.suggestion, /Fokus pulih/);

// Round-trip cadangan: jumlah sesi tetap sama setelah ekspor/impor.
const exported = store.serialize();
const before = Object.keys(JSON.parse(exported).sessions).length;
const imported = store.hydrate(exported, { mode: 'replace' });
assert.equal(imported.ok, true);
assert.equal(imported.sessions, before);
assert.throws(() => store.hydrate('{"app":"lain","version":2}'), /cadangan RITU/);

// Migrasi mode ringan: template lama Selasa–Sabtu dan unit basi dibersihkan sekali.
const beforeLightMode = JSON.parse(store.serialize());
beforeLightMode.migration = { done: true, from: { progressKey: 'ritu.progress.v1' } };
beforeLightMode.templates.global.rabu = [
  {
    id: 'rabu-pike-push',
    name: 'Gerakan lama Rabu',
    target: 'Bahu',
    sets: 3,
    reps: '6–10 repetisi',
    rest: 60,
    posture: 'Postur lama yang sudah tidak dipakai lagi.',
  },
];
beforeLightMode.sessions['2026-12-02'].units['rabu-pike-push::set-1'] = true;
store.hydrate(beforeLightMode, { mode: 'replace' });
assert.ok(store.getMigrationReport()?.lightMode2At, 'flag migrasi mode ringan tidak tercatat');
assert.equal(store.getTemplateSource('rabu', '2026-12-02'), 'default');
assert.equal(store.getEffectiveExercises('rabu', '2026-12-02')[0].id, 'rabu-dead-bug');
assert.equal('rabu-pike-push::set-1' in store.getSession('2026-12-02').units, false);

console.log('✓ State v2 valid');
console.log('  migrasi v1 · mode ringan · penutupan parsial · rep aktual · check-in · editor · export/import');
