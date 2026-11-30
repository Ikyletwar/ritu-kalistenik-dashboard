import { parseRepRange } from '../lib/reps.js';

/**
 * Sumber kebenaran jadwal mingguan.
 * Setiap exercise wajib punya id unik, sets, rest (detik), dan posture.
 * Hari rest memakai recoveryTasks sebagai unit checklist.
 */
export const DAYS = [
  {
    id: 'senin',
    label: 'Senin',
    short: 'Sen',
    code: 'PU',
    tone: 'cyan',
    type: 'workout',
    focus: 'Dada Bidang & Triceps',
    tag: 'Push Focus',
    duration: 15,
    exercises: [
      {
        id: 'senin-wide-push',
        name: 'Wide-Grip Push-Ups',
        target: 'Dada Luar & Bidang',
        sets: 2,
        reps: '6–10 repetisi',
        rest: 60,
        posture:
          'Buka tangan lebih lebar dari bahu. Jaga tubuh membentuk satu garis lurus dari kepala hingga tumit, kencangkan perut agar pinggul tidak turun. Turunkan dada hingga hampir menyentuh lantai.',
      },
      {
        id: 'senin-standard-push',
        name: 'Standard Push-Ups Tempo Lambat',
        target: 'Dada Tengah & Kekuatan',
        sets: 2,
        reps: '6–8 repetisi',
        rest: 60,
        posture:
          'Tangan selebar bahu, siku ditekuk membentuk sudut sekitar 45 derajat ke belakang (jangan melebar 90 derajat). Turun selama 3 detik, dorong naik dengan cepat.',
      },
      {
        id: 'senin-diamond-push',
        name: 'Diamond Push-Ups / Kneeling Diamond Push-Ups',
        target: 'Triceps & Dada Dalam',
        sets: 2,
        reps: '5–8 repetisi',
        rest: 60,
        posture:
          'Rapatkan ibu jari dan telunjuk di bawah dada membentuk segitiga. Default Minggu 1 pakai versi lutut di atas handuk; full diamond baru dipakai setelah 2 sesi rapi.',
      },
      {
        id: 'senin-floor-tricep',
        name: 'Wall Tricep Press / Progresi Sphinx',
        target: 'Isolasi Triceps · Progresi ke Sphinx',
        sets: 2,
        reps: '8–12 repetisi',
        rest: 45,
        posture:
          'Berdiri menghadap dinding, tekuk siku 90 derajat, lalu tekan telapak ke dinding sambil mengencangkan triceps. Belum bisa Sphinx? Wajar. Pakai dinding dulu sampai 2 sesi terasa rapi.',
        progressions: {
          current: 'Wall Tricep Press 2×8–12',
          next: 'Kneeling Tricep Extension 2×5, turun 3 detik',
          advanced: 'Floor Extension 2×8, lalu Sphinx 1×3–5',
        },
      },
    ],
  },
  {
    id: 'selasa',
    label: 'Selasa',
    short: 'Sel',
    code: 'SH',
    tone: 'cyan',
    type: 'workout',
    focus: 'Bahu Berotot & Biceps',
    tag: 'Shoulders & Arms',
    duration: 17,
    exercises: [
      {
        id: 'selasa-pike-push',
        name: 'Pike Push-Ups',
        target: 'Otot Bahu Depan & Samping',
        sets: 3,
        reps: '6–10 repetisi',
        rest: 60,
        posture:
          'Bentuk tubuh seperti huruf "V" terbalik dengan pinggul diangkat tinggi ke atas. Tekuk siku mengarah ke belakang hingga puncak kepala mendekati lantai di depan tangan, lalu dorong kembali ke atas.',
      },
      {
        id: 'selasa-reverse-plank',
        name: 'Reverse Plank / Floor Bicep Curl Isometric',
        target: 'Biceps & Bahu Belakang',
        sets: 3,
        reps: '20–30 detik tahan',
        rest: 60,
        posture:
          'Duduk di lantai dengan kaki lurus ke depan, letakkan telapak tangan di lantai di samping pinggul dengan jari mengarah ke belakang. Angkat pinggul dari lantai dengan menekan tumit dan telapak tangan, kencangkan otot biceps sekuat mungkin untuk menahan beban tubuh.',
      },
      {
        id: 'selasa-bicep-leg-curl',
        name: 'Bodyweight Bicep Leg Curls',
        target: 'Isolasi Biceps Tanpa Alat',
        sets: 3,
        reps: '10–12 repetisi per lengan',
        rest: 45,
        posture:
          'Duduk tegak, lingkarkan kedua tangan di bawah satu paha (telapak tangan menghadap ke atas). Tarik paha ke arah dada menggunakan kekuatan murni biceps, sementara kaki memberikan tahanan ringan ke bawah.',
      },
      {
        id: 'selasa-plank-dog-tap',
        name: 'Plank to Downward Dog Tap',
        target: 'Stabilitas Bahu & Core',
        sets: 3,
        reps: '10–12 repetisi total',
        rest: 45,
        posture:
          'Dari posisi high plank, dorong pinggul ke atas membentuk huruf "V" dan sentuhkan tangan kanan ke pergelangan kaki kiri. Kembali ke plank, lalu ulangi sisi sebaliknya.',
      },
    ],
  },
  {
    id: 'rabu',
    label: 'Rabu',
    short: 'Rab',
    code: 'AB',
    tone: 'emerald',
    type: 'workout',
    focus: 'Perut Six-Pack & Koreksi Postur Duduk',
    tag: 'Abs & Mobility',
    duration: 15,
    exercises: [
      {
        id: 'rabu-hollow-hold',
        name: 'Hollow Body Hold',
        target: 'Otot Perut Dalam & Six-Pack',
        sets: 3,
        reps: '20–35 detik tahan',
        rest: 45,
        posture:
          'Berbaring telentang di atas handuk. Tekan punggung bawah hingga menempel rapat ke lantai (tanpa celah), angkat bahu dan kedua kaki lurus sekitar 15–20 cm dari lantai.',
      },
      {
        id: 'rabu-reverse-crunch',
        name: 'Reverse Crunches',
        target: 'Perut Bagian Bawah',
        sets: 3,
        reps: '12–15 repetisi',
        rest: 45,
        posture:
          'Berbaring telentang, tangan di samping tubuh. Tekuk lutut dan tarik paha ke arah dada sambil mengangkat sedikit tulang ekor dari lantai, turunkan kaki perlahan tanpa menyentuh lantai.',
      },
      {
        id: 'rabu-bicycle-crunch',
        name: 'Bicycle Crunches Pelan',
        target: 'Otot Perut Samping / Obliques',
        sets: 3,
        reps: '14–16 repetisi total',
        rest: 45,
        posture:
          'Berbaring telentang, tangan di belakang kepala tanpa menarik leher. Putar bahu kanan mendekati lutut kiri yang ditekuk secara terkontrol (tahan 1 detik di puncak), lalu ganti sisi.',
      },
      {
        id: 'rabu-glute-bridge',
        name: 'Glute Bridge Hold',
        target: 'Menyeimbangkan Pinggul Akibat Duduk Lama',
        sets: 3,
        reps: '30 detik tahan',
        rest: 45,
        posture:
          'Berbaring telentang dengan lutut ditekuk dan telapak kaki menapak lantai. Dorong pinggul ke atas hingga paha dan punggung sejajar lurus, kencangkan bokong dan perut.',
      },
    ],
  },
  {
    id: 'kamis',
    label: 'Kamis',
    short: 'Kam',
    code: 'RS',
    tone: 'neutral',
    type: 'rest',
    focus: 'Rest Day — Istirahat Total / Jalan Santai',
    tag: 'Recovery',
    duration: null,
    notes: [
      'Fokus: pemulihan sistem saraf dan perbaikan jaringan otot.',
      'Lakukan peregangan ringan di sela jam ngoding.',
    ],
    recoveryTasks: [
      { id: 'kamis-jalan', label: 'Jalan santai 10–15 menit' },
      { id: 'kamis-regang', label: 'Peregangan ringan di sela ngoding' },
    ],
  },
  {
    id: 'jumat',
    label: 'Jumat',
    short: 'Jum',
    code: 'UP',
    tone: 'amber',
    type: 'workout',
    focus: 'Upper Body Hypertrophy',
    tag: 'Dada, Bahu, Lengan',
    duration: 18,
    exercises: [
      {
        id: 'jumat-decline-push',
        name: 'Decline Push-Ups',
        target: 'Dada Atas & Bahu Depan',
        sets: 3,
        reps: '6–10 repetisi',
        rest: 60,
        posture:
          'Letakkan ujung kaki di atas pinggiran kasur atau kursi yang kokoh, tangan bertumpu di lantai. Jaga punggung lurus dan turunkan dada secara terkontrol.',
      },
      {
        id: 'jumat-pseudo-planche',
        name: 'Pseudo Planche Push-Ups Lean',
        target: 'Bahu Depan & Biceps',
        sets: 3,
        reps: '5–8 repetisi',
        rest: 60,
        posture:
          'Posisi push-up dengan jari tangan diputar sedikit ke samping/belakang. Condongkan bahu ke depan melewati pergelangan tangan sebelum menekuk siku untuk memberi beban ekstra pada bahu dan biceps.',
      },
      {
        id: 'jumat-bed-dips',
        name: 'Tricep Bench/Bed Dips',
        target: 'Triceps & Dada Bawah',
        sets: 3,
        reps: '10–12 repetisi',
        rest: 60,
        posture:
          'Gunakan tepi kasur padat atau kursi kokoh di belakangmu. Tumpukan telapak tangan di tepi kasur, luruskan kaki ke depan, dan turunkan pinggul lurus ke bawah hingga siku membentuk sudut 90 derajat.',
      },
      {
        id: 'jumat-wall-curl',
        name: 'Wall Bicep Push / Isometric Wall Curl',
        target: 'Biceps',
        sets: 3,
        reps: '20 detik kontraksi maksimal',
        rest: 45,
        posture:
          'Berdiri menghadap tembok. Tekuk siku 90 derajat dan tekan sisi bawah kepalan tangan atau telapak tangan yang menghadap ke atas sekuat tenaga ke permukaan tembok/kusen pintu yang menahan, tahan kontraksi otot biceps.',
      },
    ],
  },
  {
    id: 'sabtu',
    label: 'Sabtu',
    short: 'Sab',
    code: 'LG',
    tone: 'amber',
    type: 'workout',
    focus: 'Core Six-Pack & Kaki Dasar',
    tag: 'Metabolic Balance',
    duration: 16,
    exercises: [
      {
        id: 'sabtu-tempo-squat',
        name: 'Tempo Bodyweight Squats',
        target: 'Kaki & Hormon Pertumbuhan',
        sets: 3,
        reps: '15–20 repetisi',
        rest: 60,
        posture:
          'Buka kaki selebar bahu, jari kaki sedikit mengarah keluar. Turunkan pinggul seperti hendak duduk hingga paha sejajar lantai selama 3 detik, lalu dorong naik. Memicu pelepasan hormon pertumbuhan alami.',
      },
      {
        id: 'sabtu-jump-squat',
        name: 'Jump Squats',
        target: 'Kekuatan Eksplosif',
        sets: 2,
        reps: '10 repetisi',
        rest: 60,
        posture:
          'Lakukan squat lalu lompat ke atas secara eksplosif, mendarat dengan lutut sedikit menekuk untuk meredam benturan di keramik.',
      },
      {
        id: 'sabtu-plank-saw',
        name: 'Plank Saw / Body Saw',
        target: 'Core Intensitas Tinggi',
        sets: 3,
        reps: '8–12 repetisi',
        rest: 45,
        posture:
          'Posisi forearm plank dengan ujung kaki di atas handuk licin di lantai keramik. Dorong tubuh perlahan ke belakang dan tarik kembali ke depan menggunakan otot perut dan bahu.',
      },
      {
        id: 'sabtu-mountain-climber',
        name: 'Mountain Climbers Kontrol',
        target: 'Perut & Stamina',
        sets: 3,
        reps: '20 detik kerja',
        rest: 40,
        posture:
          'Posisi high plank, tarik lutut kanan ke arah dada secara bergantian tanpa mengangkat pinggul terlalu tinggi.',
      },
    ],
  },
  {
    id: 'minggu',
    label: 'Minggu',
    short: 'Min',
    code: 'RS',
    tone: 'neutral',
    type: 'rest',
    focus: 'Rest Day — Pemulihan Penuh',
    tag: 'Recovery',
    duration: null,
    notes: [
      'Fokus: tidur cukup (7,5–8 jam) dan pemenuhan nutrisi agar otot siap untuk siklus minggu berikutnya.',
      'Tidak ada sesi latihan. Prioritaskan kualitas tidur dan asupan protein.',
    ],
    recoveryTasks: [
      { id: 'minggu-tidur', label: 'Tidur 7,5–8 jam' },
      { id: 'minggu-nutrisi', label: 'Penuhi protein & karbohidrat hari ini' },
    ],
  },
];

/** Unit checklist dari daftar gerakan (dipakai template bawaan maupun edit). */
export function getUnitsFromExercises(exercises = []) {
  return exercises.flatMap((exercise) => {
    const range = parseRepRange(exercise.reps);
    return Array.from({ length: Math.max(1, Math.floor(exercise.sets)) }, (_, index) => ({
      id: `${exercise.id}::set-${index + 1}`,
      label: `Set ${index + 1}`,
      exerciseId: exercise.id,
      exerciseName: exercise.name,
      index,
      reps: exercise.reps,
      min: range?.min ?? null,
      max: range?.max ?? null,
    }));
  });
}

/** Unit checklist dari satu hari: set gerakan atau tugas recovery. */
export function getUnits(day) {
  if (!day) return [];
  if (day.type === 'rest') return day.recoveryTasks ?? [];
  return getUnitsFromExercises(day.exercises);
}

export function getDay(dayId) {
  return DAYS.find((day) => day.id === dayId) ?? DAYS[0];
}
