/** Pemeriksaan cepat terhadap konsistensi data jadwal. */
import assert from 'node:assert/strict';
import { cooldown } from '../js/data/cooldown.js';
import { progression } from '../js/data/progression.js';
import { warmup } from '../js/data/warmup.js';
import { DAYS, getUnits } from '../js/data/week.js';

const expectedOrder = ['senin', 'selasa', 'rabu', 'kamis', 'jumat', 'sabtu', 'minggu'];
const forbidden = /superman|reverse snow angel/i;
const seenIds = new Set();

assert.equal(DAYS.length, 7, 'Jadwal harus 7 hari');
assert.deepEqual(
  DAYS.map((day) => day.id),
  expectedOrder,
  'Urutan hari salah',
);

DAYS.forEach((day) => {
  const units = getUnits(day);
  assert.ok(units.length >= 2, `${day.label}: unit checklist kurang dari 2`);
  assert.ok(day.focus && day.tag, `${day.label}: focus/tag wajib diisi`);

  if (day.type === 'rest') {
    assert.equal(day.recoveryTasks?.length, 2, `${day.label}: 2 tugas recovery wajib`);
    assert.equal(day.duration, null, `${day.label}: rest day tidak punya durasi`);
  } else {
    assert.equal(day.exercises.length, 4, `${day.label}: 4 gerakan wajib`);
    assert.ok(day.duration >= 15 && day.duration <= 20, `${day.label}: durasi di luar 15–20 menit`);

    assert.ok(
      day.exercises.every((exercise) => exercise.sets === 2),
      `${day.label}: semua gerakan memakai 2 set`,
    );

    day.exercises.forEach((exercise) => {
      assert.ok(!seenIds.has(exercise.id), `ID gerakan duplikat: ${exercise.id}`);
      seenIds.add(exercise.id);
      assert.ok(exercise.sets === 2, `${exercise.id}: wajib tepat 2 set`);
      assert.ok([40, 45, 60].includes(exercise.rest), `${exercise.id}: istirahat di luar preset`);
      assert.ok(exercise.posture.length > 40, `${exercise.id}: panduan postur terlalu singkat`);
      assert.ok(!forbidden.test(`${exercise.name} ${exercise.posture}`), `${exercise.id}: gerakan terlarang`);
    });
  }
});

assert.equal(warmup.items.length, 4, 'Pemanasan harus 4 item');
assert.equal(
  warmup.items.reduce((total, item) => total + item.seconds, 0),
  180,
  'Pemanasan harus 180 detik',
);

assert.equal(cooldown.items.length, 3, 'Pendinginan harus 3 item');
assert.equal(
  cooldown.items.reduce((total, item) => total + item.seconds, 0),
  120,
  'Pendinginan harus 120 detik',
);
assert.equal(progression.steps.length, 4, 'Progresi harus 4 langkah');

const totalSets = DAYS.filter((day) => day.type === 'workout').reduce(
  (total, day) => total + getUnits(day).length,
  0,
);

assert.equal(totalSets, 40, 'Total set harus 40 setelah mode ringan 2 set');
assert.match(
  DAYS.find((day) => day.id === 'senin').exercises[3].name,
  /Wall Tricep Press/i,
  'Slot 04 Senin harus default wall press, bukan Sphinx',
);
assert.ok(
  DAYS.filter((day) => day.type === 'workout').every((day) => getUnits(day).length === 8),
  'Setiap hari workout harus 8 set (4 gerakan × 2 set)',
);

console.log('✓ Data jadwal valid');
console.log(`  7 hari · ${DAYS.filter((day) => day.type === 'workout').length} aktif · 2 rest`);
console.log(`  ${totalSets} set terlacak · pemanasan 180d · pendinginan 120d`);
