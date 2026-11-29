# RITU — Dashboard Workout Kalistenik

Single-page application tanpa dependency runtime untuk jadwal latihan bodyweight 5 hari + 2 hari recovery.
Fokus: dada, bahu, lengan, perut, postur duduk, dan progresi tanpa alat.

## Menjalankan

ES modules tidak bisa dibuka lewat `file://`, jadi pakai server statis kecil yang sudah disertakan:

```bash
cd ritu
npm start
# buka http://localhost:8080
```

Alternatif tanpa npm:

```bash
cd ritu
python3 -m http.server 8080
```

Validasi data jadwal:

```bash
npm run validate
```

## Fitur

- Deteksi hari otomatis dari tanggal perangkat + jam lokal real-time; hari akan reset otomatis saat tanggal berganti. Tab dan tabel menandai hari ini dengan badge `HARI INI`. Pilihan manual tetap diingat selama hari itu.
- Tabel ringkasan 7 hari dengan mini progress bar dan shortcut ke tab.
- Tab harian keyboard-friendly (Arrow Left/Right, Home, End).
- Checklist set per gerakan + progress bar harian, tersimpan di `localStorage` (`ritu.progress.v1`).
- Rest timer 40/45/60 detik + durasi bebas 1–3600 detik dengan beep lembut via Web Audio.
- Stopwatch dengan target 20/30 detik, target bebas 1–3600 detik, dan lap untuk gerakan tahanan.
- Panduan pemanasan, pendinginan, progresi, dan tips ectomorph/coder dalam accordion.
- Mobile-first: target sentuh minimal 44 px, topbar ringkas di layar sempit, tab aktif otomatis terpusat di scroll horizontal, jalur cepat kembali dari timer ke checklist, dan `prefers-reduced-motion` dihormati.

## Struktur

```text
ritu/
├── index.html                 Shell semantik + root untuk tiap modul
├── server.mjs                 Static server minimal (tanpa dependency)
├── package.json               Script start/validate
├── styles/
│   ├── tokens.css             Warna, spasi, tipografi, radius, motion
│   ├── base.css               Reset, aksesibilitas, reduced motion
│   ├── layout.css             Grid halaman, hero, section, breakpoint
│   ├── components.css         Komponen UI
│   └── responsive.css         Enhancement tablet/desktop + tabel
├── scripts/
│   └── validate-data.mjs      Cek konsistensi jadwal
└── js/
    ├── app.js                 Bootstrap + wiring antar modul
    ├── data/                  SUMBER KEBENARAN KONTEN
    │   ├── athlete.js
    │   ├── warmup.js
    │   ├── cooldown.js
    │   ├── progression.js
    │   └── week.js            7 hari, gerakan, set, istirahat, postur
    ├── lib/                   Utilitas murni
    │   ├── dom.js
    │   ├── format.js
    │   ├── storage.js
    │   ├── sound.js
    │   └── ui.js
    ├── state/
    │   └── store.js           Progress + hari aktif + pub/sub
    └── modules/               UI per fitur
        ├── profile.js
        ├── weekly.js
        ├── progress.js
        ├── day.js
        ├── rest-timer.js
        ├── stopwatch.js
        └── guides.js
```

## Cara mengubah konten

- Tambah/ubah gerakan: edit `js/data/week.js`. ID gerakan harus unik; `sets` menentukan jumlah checkbox otomatis.
- Ubah durasi pemanasan/pendinginan: edit `js/data/warmup.js` dan `js/data/cooldown.js`, lalu jalankan `npm run validate`.
- Ubah palet: edit variabel di `styles/tokens.css`; jangan hardcode warna di modul lain.

## Catatan implementasi

- Tidak ada Tailwind CDN: stylesheet lokal dipakai supaya aplikasi tetap bekerja offline dan tidak ada runtime dependency.
- Semua teks konten di-escape saat dirender ke DOM.
- `localStorage` dibungkus fallback memory agar private mode tidak menyebabkan error.
- Cobra stretch tetap mengikuti instruksi sebagai regangan statis 40 detik; gerakan tengkurap dinamis (Superman, Reverse Snow Angel) tidak dimasukkan.
