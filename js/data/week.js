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
    focus: 'Bahu & Lengan Ringan',
    tag: 'Gentle Upper',
    duration: 15,
    exercises: [
      {
        id: 'selasa-wall-push',
        name: 'Wall Push-Ups',
        target: 'Dada & Bahu Ringan',
        sets: 2,
        reps: '8–10 repetisi',
        rest: 45,
        posture:
          'Berdiri sejauh satu langkah dari dinding, telapak tangan sejajar bahu. Tekuk siku perlahan sampai dada mendekati dinding, lalu dorong kembali. Ini versi paling ramah saat DOMS masih parah.',
      },
      {
        id: 'selasa-wall-slide',
        name: 'Scapular Wall Slides',
        target: 'Mobility Bahu & Postur Duduk',
        sets: 2,
        reps: '8–10 repetisi',
        rest: 45,
        posture:
          'Sandarkan punggung dan kedua lengan ke dinding seperti posisi "W". Geser lengan ke atas perlahan tanpa mengangkat punggung dari dinding, lalu turunkan kembali. Gerak kecil, fokus bahu tidak menggigil.',
      },
      {
        id: 'selasa-wall-curl',
        name: 'Isometric Wall Bicep Curl',
        target: 'Biceps Tanpa Beban Berat',
        sets: 2,
        reps: '15 detik tahan per sisi',
        rest: 45,
        posture:
          'Berdiri dekat dinding, tekuk satu siku 90 derajat, lalu tekan telapak tangan ke dinding sekuat 40% tenaga. Tahan 15 detik per sisi. Tidak perlu memaksa sampai pegal.',
      },
      {
        id: 'selasa-incline-plank',
        name: 'Incline Plank di Meja',
        target: 'Core & Stabilitas Bahu',
        sets: 2,
        reps: '15–20 detik tahan',
        rest: 45,
        posture:
          'Letakkan kedua telapak tangan di pinggir meja yang kokoh, kaki mundur sampai tubuh membentuk garis lurus. Kencangkan perut pelan dan tahan 15–20 detik tanpa menahan napas.',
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
    focus: 'Core Ringan & Postur Duduk',
    tag: 'Gentle Core',
    duration: 15,
    exercises: [
      {
        id: 'rabu-dead-bug',
        name: 'Dead Bug',
        target: 'Perut Dalam & Kontrol Punggung',
        sets: 2,
        reps: '6–8 repetisi per sisi',
        rest: 45,
        posture:
          'Berbaring telentang, angkat tangan dan lutut 90 derajat. Tekan punggung bawah ke lantai, lalu turunkan satu tangan dan kaki berlawanan secara perlahan. Kembali jika punggung mulai melengkung.',
      },
      {
        id: 'rabu-glute-bridge',
        name: 'Glute Bridge',
        target: 'Pinggul & Keseimbangan Duduk Lama',
        sets: 2,
        reps: '8–10 repetisi',
        rest: 45,
        posture:
          'Berbaring telentang dengan lutut ditekuk dan telapak kaki menapak lantai. Dorong pinggul ke atas sampai paha dan punggung sejajar, tahan sejenak, lalu turunkan perlahan.',
      },
      {
        id: 'rabu-bird-dog',
        name: 'Bird-Dog Hold',
        target: 'Stabilitas Core & Punggung',
        sets: 2,
        reps: '12–15 detik tahan per sisi',
        rest: 45,
        posture:
          'Berdiri dengan tangan dan lutut di lantai. Luruskan satu lengan dan kaki berlawanan sejajar lantai, tahan 12–15 detik, lalu ganti sisi. Jangan mengangkat pinggul terlalu tinggi.',
      },
      {
        id: 'rabu-wall-angel',
        name: 'Wall Angel',
        target: 'Postur Bahu & Punggung Atas',
        sets: 2,
        reps: '8 repetisi',
        rest: 45,
        posture:
          'Sandarkan punggung ke dinding, lengan dalam posisi "W". Geser kedua lengan ke atas membentuk huruf "Y" tanpa memisahkan punggung dari dinding, lalu kembali. Geraknya kecil dan pelan.',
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
      'DOMS parah atau jadwal laptop penuh? Aman berhenti di sini. Dua set versi ringan sudah cukup.',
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
    focus: 'Upper Body Ringan',
    tag: 'Gentle Upper',
    duration: 15,
    exercises: [
      {
        id: 'jumat-incline-wall-push',
        name: 'Incline Wall Push-Ups',
        target: 'Dada & Bahu Ringan',
        sets: 2,
        reps: '8–10 repetisi',
        rest: 45,
        posture:
          'Berdiri agak jauh dari dinding, telapak tangan sedikit lebih lebar dari bahu. Turunkan dada dengan siku membentuk sudut ringan, lalu dorong balik. Hentikan jika bahu mulai tajam.',
      },
      {
        id: 'jumat-wall-tricep',
        name: 'Wall Tricep Press',
        target: 'Triceps Ringan',
        sets: 2,
        reps: '8–10 repetisi',
        rest: 45,
        posture:
          'Berdiri menghadap dinding, tekuk siku 90 derajat, lalu tekan telapak ke dinding sambil mengencangkan triceps. Gerak pendek, tanpa beban, aman untuk hari dengan DOMS.',
      },
      {
        id: 'jumat-bicep-wall-curl',
        name: 'Isometric Wall Bicep Curl',
        target: 'Biceps',
        sets: 2,
        reps: '15 detik tahan per sisi',
        rest: 45,
        posture:
          'Tekuk satu siku 90 derajat dan tekan telapak tangan ke dinding dengan tenaga sedang. Tahan 15 detik per sisi, lalu ganti. Tidak perlu kontraksi maksimal saat tubuh masih pegal.',
      },
      {
        id: 'jumat-shoulder-squeeze',
        name: 'Seated Shoulder Blade Squeeze',
        target: 'Postur Bahu & Punggung Atas',
        sets: 2,
        reps: '10 repetisi',
        rest: 45,
        posture:
          'Duduk tegak di kursi, tangan di samping tubuh. Tarik kedua tulang bahu ke belakang dan ke bawah seolah menyatukan jika memungkinkan, tahan sejenak, lalu rileks. Cocok di sela kerja laptop.',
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
    focus: 'Kaki & Core Ringan',
    tag: 'Gentle Lower + Core',
    duration: 15,
    exercises: [
      {
        id: 'sabtu-chair-squat',
        name: 'Chair Squat',
        target: 'Kaki Dasar & Kontrol Gerak',
        sets: 2,
        reps: '8–10 repetisi',
        rest: 45,
        posture:
          'Duduk di kursi kokoh lalu berdiri perlahan tanpa memakai tangan jika memungkinkan. Turunkan pinggul kembali ke kursi dengan kontrol. Tidak ada lompatan supaya lutut tetap aman.',
      },
      {
        id: 'sabtu-glute-bridge',
        name: 'Glute Bridge',
        target: 'Pinggul & Bokong',
        sets: 2,
        reps: '8–10 repetisi',
        rest: 45,
        posture:
          'Berbaring telentang dengan lutut ditekuk. Dorong pinggul ke atas sampai paha dan punggung sejajar, tahan sejenak, lalu turunkan. Jangan memaksa tinggi jika punggung bawah pegal.',
      },
      {
        id: 'sabtu-dead-bug',
        name: 'Dead Bug',
        target: 'Core Tanpa Tekanan Punggung',
        sets: 2,
        reps: '6–8 repetisi per sisi',
        rest: 45,
        posture:
          'Berbaring telentang dengan tangan dan lutut di posisi 90 derajat. Turunkan satu tangan dan kaki berlawanan perlahan sambil menjaga punggung bawah tetap menempel ke lantai.',
      },
      {
        id: 'sabtu-wall-sit',
        name: 'Wall Sit',
        target: 'Kaki Statis & Daya Tahan Ringan',
        sets: 2,
        reps: '15–20 detik tahan',
        rest: 45,
        posture:
          'Sandarkan punggung ke dinding, kaki sejauh satu langkah, lalu turunkan pinggul sampai lutut membentuk sudut nyaman. Tahan 15–20 detik tanpa menahan napas; naik kembali jika mulai gemetar.',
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
      'Kalau minggu ini banyak yang terlewat, gapapa. Lanjutkan pola ringan 2 set tanpa mengejar set minggu lalu.',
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
