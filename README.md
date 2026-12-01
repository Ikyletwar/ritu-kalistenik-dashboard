<a id="top"></a>

<p align="center">
  <img src="docs/assets/hero.gif" alt="Animasi wordmark RITU dengan tipografi editorial, scanline cyan, dan statistik 7 hari tanpa alat" width="960">
</p>

<h1 align="center">RITU — Dashboard Kalistenik 7 Hari</h1>

<p align="center">
  <a href="https://ikyletwar.github.io/ritu-kalistenik-dashboard/"><strong>LIVE DEMO · GitHub Pages</strong></a>
</p>

<p align="center">
  <img alt="GitHub Pages" src="https://img.shields.io/badge/GitHub%20Pages-live-34d399?style=for-the-badge&logo=github">
  <img alt="Vanilla JS" src="https://img.shields.io/badge/stack-vanilla%20ES%20modules-22d3ee?style=for-the-badge&logo=javascript">
  <img alt="No build step" src="https://img.shields.io/badge/build-none-a78bfa?style=for-the-badge&logo=eslint">
  <img alt="Mobile first" src="https://img.shields.io/badge/mobile--first-44px%20tap%20targets-fbbf24?style=for-the-badge&logo=android">
  <a href="https://github.com/Ikyletwar/ritu-kalistenik-dashboard/actions/workflows/validate.yml"><img alt="validate" src="https://github.com/Ikyletwar/ritu-kalistenik-dashboard/actions/workflows/validate.yml/badge.svg?style=for-the-badge"></a>
</p>

<p align="center">
  <em>Dashboard latihan bodyweight yang dibuat sebagai sistem adaptif, bukan sekadar daftar gerakan.<br>
  Sesi boleh ditutup parsial, gerakan bisa diedit, progresi 4 minggu berjalan otomatis, dan cadangan tetap lokal.</em>
</p>

---

**Nama repo:** `ritu-kalistenik-dashboard`  
**Deskripsi GitHub:** Dashboard kalistenik adaptif: sesi parsial, editor gerakan, progresi 4 minggu, export/import lokal, timer, dan stopwatch dalam SPA vanilla JS.<br>
**Homepage:** https://ikyletwar.github.io/ritu-kalistenik-dashboard/

---

<a id="nav"></a>

## 🧭 Navigasi Super-Interaktif

Klik untuk melompat:

| | | |
|---|---|---|
| [✨ Fitur](#fitur) | [🎬 Galeri GIF](#galeri) | [🚀 Quickstart](#quickstart) |
| [🧠 Arsitektur](#arsitektur) | [🔄 State Machine](#state) | [⏱ Timer Lab](#timer) |
| [📱 Mobile Audit](#mobile) | [♿ Accessibility](#a11y) | [⚡ Performance](#perf) |
| [🗂 Struktur](#struktur) | [🧪 Testing](#testing) | [🛠 Troubleshooting](#troubleshooting) |
| [❓ FAQ](#faq) | [🗺 Roadmap](#roadmap) | [🤝 Contributing](#contributing) |

> README ini sengaja memakai `<details>`, anchor, tabel, diagram Mermaid, dan GIF lokal. GitHub memblokir JavaScript di Markdown, jadi semua “interaktivitas” di sini memakai fitur native GitHub — tanpa `<script>` yang disaring.

---

<a id="fitur"></a>

<details open>
<summary><h2>✨ Fitur Utama — klik untuk lipat/buka</h2></summary>

| Fitur | Detail | Status |
|---|---|---|
| **Auto-detect hari** | Hari aktif diambil dari tanggal perangkat via `dayIdFromDate()`, bukan hardcode. | ✅ |
| **Jam real-time** | Clock diperbarui tiap detik; tanggal berganti otomatis memindahkan hari aktif. | ✅ |
| **7 tab harian** | Senin–Minggu, badge `HARI INI`, tab aktif otomatis ter-center di scroll horizontal. | ✅ |
| **Mode ringan 2 set** | Mulai Selasa: gerakan lebih simpel, 2 set per gerakan, tanpa lompatan/pige push-up. Aman saat DOMS dan sibuk laptop. | ✅ |
| **Checklist per set** | Setiap unit latihan punya checkbox; progres tersimpan di `localStorage`. | ✅ |
| **Rep aktual per set** | Set selesai tetap jujur: catat 6/7/8 rep via chip cepat atau input bebas. Ringkasan, saran minggu depan, dan cadangan ikut data ini. | ✅ |
| **Progress bar + reset** | Ringkasan harian langsung terisi; reset per hari tanpa menghapus hari lain. | ✅ |
| **Rest timer bebas** | Preset 40/45/60 detik **atau** input bebas 1–3600 detik. | ✅ |
| **Beep finish** | Web Audio dibuka setelah gesture user, lalu berbunyi saat hitungan habis. | ✅ |
| **Stopwatch + lap** | Untuk hollow hold, reverse plank, glute bridge; target bebas 1–3600 detik. | ✅ |
| **Tabel mingguan** | Ringkasan 7 hari dengan jump ke sesi dan badge hari ini. | ✅ |
| **Accordion panduan** | Pemanasan, pendinginan, progresi, tips ectomorph & coder. | ✅ |
| **Tanpa Superman / Reverse Snow Angel** | Sesuai constraint profile dan keamanan punggung. | ✅ |
| **Mobile-first 44px** | Semua target sentuh memenuhi minimal 44px pada 320–430px. | ✅ |
| **Reduced motion** | Animasi CSS mengikuti `prefers-reduced-motion`. | ✅ |
| **Tutup sesi parsial** | Sesi boleh ditutup walau checklist belum penuh; status `Target penuh`, `Adaptasi`, `Fatigue`, atau `Skip`. | ✅ |
| **Sesi kemarin** | Banner muncul jika sesi workout sebelumnya belum ditutup — tanpa memaksa make-up di hari ini. | ✅ |
| **Catatan minggu depan** | Catatan di-key per tanggal hari yang sama minggu berikutnya. Senin 30 Nov → Senin 7 Des, bukan Selasa. | ✅ |
| **Editor gerakan** | Ubah nama, set, reps, target, istirahat, postur; tambah/hapus/urut; scope `Hari ini saja` atau `Semua minggu`. | ✅ |
| **Progresi adaptif** | Strip W1–W4: fondasi → reps → tempo → deload, lalu bulan baru. Satu variabel per minggu. | ✅ |
| **Export/import lokal** | Blob JSON + pratinjau wajib, mode gabung/timpa, backup otomatis, validasi atomik. Tanpa upload. | ✅ |
| **State v2** | Sesi berbasis `YYYY-MM-DD`; data v1 dimigrasikan dan ditandai `estimated: true`. | ✅ |

</details>

---

<a id="galeri"></a>

<details open>
<summary><h2>🎬 Galeri Demo Animasi — GIF asli, bukan screenshot statis</h2></summary>

| Demo | Apa yang diperlihatkan | Asset |
|---|---|---|
| <img src="docs/assets/hero.gif" alt="Animasi hero RITU" width="420"> | Wordmark editorial, scanline, underline sweep, stat vital. | `docs/assets/hero.gif` |
| <img src="docs/assets/timer.gif" alt="Animasi rest timer 45 dan 75 detik" width="420"> | Preset 40/45/60, input bebas `75`, hitung mundur, pulse beep. | `docs/assets/timer.gif` |
| <img src="docs/assets/mobile.gif" alt="Animasi tabs mobile dan checklist" width="240"> | Topbar ringkas, auto-center tab, checklist tercentang, progress naik. | `docs/assets/mobile.gif` |

Semua GIF dihasilkan oleh [`scripts/generate-assets.py`](scripts/generate-assets.py) memakai PIL — bisa diregenerasi kapan saja, tidak bergantung API eksternal.

</details>

---

<a id="quickstart"></a>

<details open>
<summary><h2>🚀 Quickstart — 30 detik sampai jalan</h2></summary>

```bash
# 1. Clone
git clone https://github.com/Ikyletwar/ritu-kalistenik-dashboard.git
cd ritu-kalistenik-dashboard

# 2. Jalankan static server
npm start

# 3. Buka
# http://localhost:8080
```

Tidak ada `npm install`. Tidak ada bundler. Tidak ada Tailwind CDN. ES modules perlu HTTP, jadi jangan membuka `index.html` lewat `file://`.

### Perintah yang tersedia

| Perintah | Fungsi |
|---|---|
| `npm start` | Menjalankan `server.mjs` di `http://localhost:8080` |
| `npm test` | Memvalidasi 7 hari, 5 aktif, 2 rest, dan jumlah set |
| `python3 scripts/generate-assets.py` | Regenerate 3 GIF demo (butuh Pillow) |

### Akses cepat dari UI

- Klik **Buka Timer** di topbar → lompat ke `#kontrol`.
- Klik tombol **Istirahat 40d / 45d / 60d** pada latihan → timer langsung start.
- Klik **← Kembali ke checklist** di kartu timer → balik ke `#sesi`.
- Klik baris di **Ringkasan Mingguan** → membuka tab hari terkait.

</details>

---

<a id="arsitektur"></a>

<details>
<summary><h2>🧠 Arsitektur — data adalah sumber kebenaran</h2></summary>

```mermaid
graph TD
    A[index.html] --> B[js/app.js]
    B --> C[js/state/store.js v2]
    B --> D[js/modules/day.js]
    B --> E[js/modules/weekly.js]
    B --> F[js/modules/rest-timer.js]
    B --> G[js/modules/stopwatch.js]
    B --> H[js/modules/guides.js]
    B --> P[js/modules/session-finish.js]
    B --> Q[js/modules/exercise-editor.js]
    B --> R[js/modules/progression.js]
    B --> T[js/modules/data-tools.js]
    C --> I[js/data/week.js]
    C --> J[js/lib/storage.js]
    C --> K[js/lib/format.js]
    D --> L[styles/components.css]
    E --> L
    F --> L
    G --> L
    H --> L
    P --> L
    Q --> L
    R --> L
    T --> L
    L --> M[styles/tokens.css]
    L --> N[styles/layout.css]
    L --> O[styles/responsive.css]
```

**Prinsip yang dipakai:**

1. `js/data/` berisi konten. UI hanya merender.
2. `js/state/store.js` satu-satunya pemilik state v2 + pub/sub; sesi di-key per tanggal.
3. Modul UI tidak saling memanggil langsung; mereka berlangganan store.
4. CSS memakai token; tidak ada warna hardcode berulang di komponen.
5. Tidak ada framework, tidak ada build step, tidak ada dependency runtime.

### Modul dan tanggung jawab

| File | Peran |
|---|---|
| `js/app.js` | Bootstrap, clock loop, wiring modul, notifikasi pergantian tanggal. |
| `js/state/store.js` | State v2: sesi per tanggal, template, catatan, migrasi v1, `syncToday()`, pub/sub. |
| `js/lib/format.js` | `dateKey()`, helper minggu/anchor, `nextWeekDateForDay()`, `weekInfoFromDate()`. |
| `js/lib/reps.js` | Parser target rep, opsi chip cepat, ringkasan rep aktual, saran adaptif. |
| `js/lib/storage.js` | `readJSON()` / `writeJSON()` dengan fallback memory. |
| `js/data/week.js` | Jadwal 7 hari, unit, durasi, tips, `getUnitsFromExercises()`. |
| `js/modules/day.js` | Tab harian, checklist, CTA tutup/edit, reminder, auto-center tab aktif. |
| `js/modules/weekly.js` | Tabel ringkasan + badge hari ini + status sesi. |
| `js/modules/session-finish.js` | Bottom sheet 4 status, alasan, check-in, saran adaptif, focus trap. |
| `js/modules/exercise-editor.js` | Drawer editor gerakan dengan scope hari ini / semua minggu. |
| `js/modules/progression.js` | Strip 4 minggu + mode deload + tanggal bulan berikutnya. |
| `js/modules/data-tools.js` | Export/import JSON, pratinjau, backup otomatis, validasi atomik. |
| `js/modules/rest-timer.js` | Preset + input durasi bebas + beep. |
| `js/modules/stopwatch.js` | Stopwatch, lap, target bebas, beep. |
| `js/modules/guides.js` | Accordion pemanasan/pendinginan/progresi/tips. |

</details>

---

<a id="state"></a>

<details>
<summary><h2>🔄 State Machine & Siklus Hari — diagram interaktif Mermaid</h2></summary>

```mermaid
sequenceDiagram
    participant C as Clock
    participant S as Store v2
    participant D as Day UI
    participant F as Finish Sheet

    C->>C: tick tiap 1000 ms
    C->>S: syncToday()
    alt tanggal berubah
        S->>S: viewDate + activeDay = hari ini
        S-->>D: emit("day", reason=date-change)
        D->>D: render tab + badge HARI INI
    else tanggal sama
        S-->>C: false
    end

    participant U as User
    U->>D: centang set / buka editor
    D->>S: toggleUnit / saveDayTemplate
    S->>S: writeJSON(ritu.state.v2)
    S-->>D: emit("unit" | "template")
    U->>F: tutup sesi parsial
    F->>S: finishSession(date, status, catatan)
    S->>S: status + saran + note untuk minggu depan
    S-->>D: emit("session")
```

```mermaid
flowchart LR
    A[Muat halaman] --> B{ritu.state.v2 valid?}
    B -- Ya --> C[Normalisasi state]
    B -- Tidak --> D[Migrasi v1 → sesi per tanggal]
    C --> E[Render tab + panel]
    D --> E
    E --> F{Clock tick dateKey berubah?}
    F -- Ya --> G[viewDate = hari ini]
    G --> E
    F -- Tidak --> F
```

Kunci `localStorage`:

| Key | Isi |
|---|---|
| `ritu.state.v2` | `{ settings, sessions, templates, notes, progression, migration }` |
| `ritu.progress.v1` | Legacy, dibaca sekali saat migrasi lalu dibiarkan untuk rollback. |
| `ritu.active.v1` | Legacy anchor tanggal + dayId saat migrasi. |
| `ritu.backup.auto` | Cadangan otomatis tepat sebelum impor dijalankan. |

Sesi v2 di-key `YYYY-MM-DD`. Progres legacy ditandai `estimated: true` agar tidak dianggap RPE/check-in asli.

Jika `localStorage` tidak tersedia, store otomatis memakai memory fallback — UI tetap berfungsi selama sesi.

</details>

---

<a id="timer"></a>

<details>
<summary><h2>⏱ Timer Lab — logika, batas, dan perilaku</h2></summary>

### Rest timer

| Input | Perilaku |
|---|---|
| Klik `40d`, `45d`, `60d` | Langsung start hitung mundur. |
| Ketik `1`–`3600` lalu Enter / klik Mulai | Start sesuai durasi user; ditampilkan `MM:SS`. |
| Ketik `0`, negative, atau >3600 | Error states: pesan jelas + fokus tetap di input. |
| Hitungan habis | Beep sekali via Web Audio + status selesai. |
| Klik Ulangi | Reset ke durasi terakhir. |

Format: `MM:SS`. Contoh `75` → `01:15`. Batas atas `3600` → `60:00`.

### Stopwatch

| Input | Perilaku |
|---|---|
| Start / Pause / Reset | Kontrol utama dengan state aktif jelas. |
| Lap | Menyimpan split tanpa menghentikan stopwatch. |
| Target bebas `1`–`3600` | Beep saat elapsed mencapai target. |
| Preset `20d` / `30d` | Dipakai untuk hollow hold, reverse plank, glute bridge. |

### Audio

Web Audio tidak boleh diputar sebelum gesture pengguna. Implementasinya menunda pembukaan `AudioContext` sampai klik pertama, lalu memakai oscillator pendek dengan envelope untuk beep yang tidak menusuk telinga.

> Tidak ada suara yang diputar otomatis saat halaman dibuka. Ini disengaja untuk kenyamanan dan kepatuhan browser.

</details>

---

<a id="mobile"></a>

<details open>
<summary><h2>📱 Mobile-First Audit — angka nyata, bukan klaim</h2></summary>

Diukur lewat geometri DOM pada iframe viewport 320, 360, 390, 430, 768, dan 1024 px:

| Width | Horizontal overflow | Target <44px | Tool action rows | Tab aktif terlihat |
|---:|:---:|---:|:---:|:---:|
| 320 | ❌ tidak ada | 0 | 1 | ✅ |
| 360 | ❌ tidak ada | 0 | 1 | ✅ |
| 390 | ❌ tidak ada | 0 | 1 | ✅ |
| 430 | ❌ tidak ada | 0 | 1 | ✅ |
| 768 | ❌ tidak ada | 0 | 1 | ✅ |
| 1024 | ❌ tidak ada | 0 | 1 | ✅ |

### Keputusan mobile yang diambil

- Topbar memakai label **Timer** pada `<640px`, badge hari disembunyikan, live dot disembunyikan hanya pada `<360px`.
- Brand dibuat `flex: 0 0 auto` agar tidak diluberi meta clock.
- Gap topbar diperketat pada `<360px` untuk menghilangkan 2px overflow terakhir.
- Tool action buttons memakai `flex: 1 1 68px` supaya 3 tombol tetap satu baris.
- Tab aktif di-scroll **di dalam container tabs saja** — tidak menggeser halaman.
- Setiap elemen interaktif minimal 44px tinggi, termasuk `summary`, preset, input, dan link aksi.

</details>

---

<a id="a11y"></a>

<details>
<summary><h2>♿ Accessibility — diperiksa, bukan ditambahkan di akhir</h2></summary>

| Aspek | Implementasi |
|---|---|
| Semantic HTML | `main`, `nav`, `section`, `button`, `a`, `dl/dt/dd`. |
| Tab harian | `role="tablist"` + `role="tab"` + `aria-selected`. |
| Panel harian | `role="tabpanel"` dengan label terkait. |
| Form input | `label` eksplisit, `inputmode="numeric"`, pesan error tekstual. |
| Focus state | Outline cyan kontras, tidak hilang di hover/active. |
| Warna | Aksen bukan satu-satunya penanda; teks status tetap tersedia. |
| Alt text | GIF dan dekorasi punya deskripsi, bukan `alt=""`. |
| Reduced motion | CSS keyframes/transitions mengikuti preferensi sistem. |
| Target klik | Minimum 44px di semua breakpoint. |

Hasil Lighthouse terakhir: **Accessibility 100 · Best Practices 100 · SEO 100**, tanpa failure.

</details>

---

<a id="perf"></a>

<details>
<summary><h2>⚡ Performance — budget disengaja sejak awal</h2></summary>

| Metrik | Keputusan |
|---|---|
| Bundle JS | 0 dependency runtime, ES modules native. |
| CSS | 5 file lokal, token terpusat, tanpa CDN. |
| Font | System font + Georgia; tidak ada webfont download. |
| Render | Konten statis langsung dari data; tanpa hydration. |
| Animasi | `transform` / `opacity` / `background-position`, bukan layout property. |
| Clock | Satu interval 1000 ms, bukan satu timer per elemen. |
| State write | Hanya saat user benar-benar mengubah checklist/hari. |
| GIF README | 3 aset lokal, diregenerasi offline; tidak memakai GIF remote. |

Mantra: **jangan animasikan `width`, `height`, `top`, atau `margin` dalam loop.**

</details>

---

<a id="struktur"></a>

<details>
<summary><h2>🗂 Struktur Folder — mudah dikembangkan</h2></summary>

```text
ritu-kalistenik-dashboard/
├── .github/workflows/validate.yml   # CI: validasi data + syntax
├── .nojekyll                        # Pages serve aset tanpa Jekyll
├── docs/assets/
│   ├── hero.gif                     # Demo wordmark editorial
│   ├── timer.gif                    # Demo rest timer bebas
│   └── mobile.gif                   # Demo tabs + checklist mobile
├── js/
│   ├── app.js                       # Bootstrap + clock
│   ├── data/week.js                 # Sumber kebenaran jadwal
│   ├── lib/
│   │   ├── dom.js
│   │   ├── format.js
│   │   └── storage.js
│   ├── modules/
│   │   ├── day.js
│   │   ├── weekly.js
│   │   ├── rest-timer.js
│   │   ├── stopwatch.js
│   │   └── guides.js
│   └── state/store.js               # State + pub/sub
├── scripts/
│   ├── generate-assets.py           # Generator GIF demo
│   └── validate-data.mjs            # Validator jadwal
├── styles/
│   ├── tokens.css                   # Warna, typography, spacing, radius
│   ├── base.css
│   ├── layout.css
│   ├── components.css
│   └── responsive.css
├── index.html
├── package.json
├── server.mjs
└── README.md
```

### Design token yang paling berpengaruh

```css
:root {
  --font-display: Georgia, 'Iowan Old Style', 'Times New Roman', serif;
  --font-sans: system-ui, -apple-system, 'Segoe UI', Roboto, sans-serif;
  --font-mono: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  --fs-2xl: clamp(3rem, 7.5vw, 5.6rem);
  --shadow-card: 0 1px 0 rgba(255,255,255,.03), 0 16px 40px rgba(2,6,23,.24);
}
```

Mengubah token tidak boleh merusak halaman lain: semua komponen memakai variabel, bukan nilai hardcode.

</details>

---

<a id="testing"></a>

<details>
<summary><h2>🧪 Testing & Validasi — apa yang dijalankan CI</h2></summary>

### Lokal

```bash
npm test
for f in $(find js scripts -name '*.js' -o -name '*.mjs' | sort); do node --check "$f"; done
```

### CI

Workflow `.github/workflows/validate.yml` menjalankan:

1. `npm test` (validasi data + uji state v2)
2. `node --check` untuk seluruh JS/MJS
3. Keberadaan `index.html`, `styles/tokens.css`, `js/app.js`, dan `docs/assets/hero.gif`

### Terakhir dijalankan

| Pemeriksaan | Hasil |
|---|---|
| `npm test` | ✅ 7 hari · 5 aktif · 2 rest · 40 set (2 set/gerakan) · migrasi v1→v2 · finish · rep aktual · editor · export/import |
| `node --check` | ✅ semua file |
| Browser console | ✅ 0 error |
| Lighthouse | ✅ 100 / 100 / 100 |
| Overflow 320–1280px | ✅ 0 px pada 320/360/390/430/768/1280 |
| Target sentuh | ✅ 0 elemen interaktif di bawah 44px |
| Sheet & drawer | ✅ fokus masuk dialog, Escape/overlay menutup, lebar mengikuti viewport |

</details>

---

<a id="troubleshooting"></a>

<details>
<summary><h2>🛠 Troubleshooting — error punya jalan keluar</h2></summary>

### Halaman blank / modul tidak jalan

**Penyebab:** membuka `index.html` lewat `file://`. ES modules diblokir oleh browser.  
**Solusi:** jalankan `npm start` dan buka `http://localhost:8080`.

### Port 8080 sudah dipakai

**Solusi:** hentikan proses lama atau ubah port di `server.mjs`, lalu restart.

### Timer tidak berbunyi

**Penyebab:** browser menolak audio sebelum gesture.  
**Solusi:** klik tombol mulai/preset dulu; Web Audio akan dibuka pada klik tersebut.

### Checklist kembali kosong

**Penyebab:** browser/incognito menghapus `localStorage`, atau Anda menekan reset hari.  
**Solusi:** normal — reset memang disengaja. Data tidak sinkron lintas perangkat.

### Tab aktif terlihat tapi tidak ter-center

**Penyebab:** lebar container tabs lebih besar dari viewport.  
**Solusi:** perilaku auto-center hanya aktif saat tab benar-benar di luar area tampak. Ini disengaja agar tidak menggeser halaman.

### GIF tidak animasi di GitHub

**Penyebab:** sebagian viewer only menampilkan frame pertama.  
**Solusi:** buka GIF langsung di https://github.com/Ikyletwar/ritu-kalistenik-dashboard/raw/main/docs/assets/hero.gif atau di tab baru.

</details>

---

<a id="faq"></a>

<details>
<summary><h2>❓ FAQ — pertanyaan yang paling sering muncul</h2></summary>

**Kenapa tidak pakai React / Tailwind?**  
Karena aplikasi ini satu halaman, state sederhana, dan tidak butuh build step. Dependency hanya menambah berat dan permukaan gagal.

**Kenapa 5 hari aktif + 2 rest?**  
Sesuai constraint: 16 tahun, 171 cm, 51 kg, ectomorph, retraining, target hypertrophy/strength dengan pemulihan yang jelas.

**Kenapa tidak ada pull-up?**  
Belum bisa pull-up. Program memakai progresi bodyweight yang bisa ditangani dulu: push-up, squat, hinge, plank, dan variasi scapula.

**Kenapa tidak ada Superman / Reverse Snow Angel?**  
Dikeluarkan sesuai constraint keamanan dan fokus pada gerak yang lebih mudah distandardisasi.

**Kalau Senin tidak selesai, apakah harus dikejar Selasa?**<br>
Tidak. Sesi ditutup apa adanya, Selasa tetap program Selasa, dan catatan dijadwalkan untuk Senin depan (7 Des 2026 pada siklus pertama).

**Apakah datanya bisa diubah?**  
Ya. Bisa lewat drawer **Edit gerakan**, atau edit `js/data/week.js` lalu jalankan `npm test`. UI otomatis mengikuti tanpa ubah komponen.

**Apakah progress bisa sinkron antar perangkat?**  
Belum. Ini sengaja lokal-only via `localStorage`. Backend bukan bagian dari scope.

**Apakah ada build untuk deploy?**  
Tidak. GitHub Pages langsung menyerveikan root repo.

</details>

---

<a id="roadmap"></a>

<details>
<summary><h2>🗺 Roadmap — rencana, bukan janji halusinasi</h2></summary>

- [x] Jadwal 7 hari + tabel mingguan
- [x] Auto-detect hari + jam real-time
- [x] Checklist persisten + reset harian
- [x] Rest timer preset + durasi bebas + beep
- [x] Stopwatch + lap + target bebas
- [x] Panduan accordion + progresi double progression
- [x] Editorial premium redesign
- [x] Mobile-first audit 320–1024px
- [x] GitHub Pages + CI + GIF demo
- [x] Tutup sesi parsial + status + catatan minggu depan
- [x] Editor gerakan dengan scope hari ini / semua minggu
- [x] Progresi 4 minggu + deload otomatis
- [x] Export progress ke JSON
- [x] Import progress dari JSON + pratinjau + backup
- [x] Test state v2 (migrasi, finish, editor, round-trip)
- [x] Rep aktual per set + saran berbasis catatan rep
- [ ] Mode latihan “hari ini saja” (focus mode)
- [ ] Sound profile: beep / click / silent
- [ ] PWA install prompt + offline cache
- [ ] Test interaksi otomatis dengan Playwright

</details>

---

<a id="contributing"></a>

<details>
<summary><h2>🤝 Contributing — kecil, rapi, bisa diverifikasi</h2></summary>

1. Fork repo ini.
2. Buat branch: `git checkout -b fitur/nama-fitur`.
3. Ubah **satu unit logika** per commit.
4. Jalankan:

   ```bash
   npm test
   for f in $(find js scripts -name '*.js' -o -name '*.mjs' | sort); do node --check "$f"; done
   ```

5. Cek tampilan di 320px, 390px, dan desktop.
6. Buka PR dengan deskripsi: apa yang berubah, mengapa, dan bukti verifikasinya.

### Aturan kontribusi

- Ikuti token CSS yang sudah ada.
- Jangan menambah dependency tanpa alasan eksplisit.
- Jangan menganimasikan layout property.
- Perubahan data jadwal wajib lolos `npm test`.
- Perubahan UI wajib menyertakan state hover, focus, disabled/empty/error bila relevan.

</details>

---

<a id="changelog"></a>

<details>
<summary><h2>📜 Changelog ringkas</h2></summary>

| Versi | Perubahan |
|---|---|
| `1.0.0` | Dashboard awal: jadwal, checklist, timer, stopwatch, panduan. |
| `1.1.0` | Auto-detect hari, jam real-time, input durasi bebas. |
| `1.2.0` | Editorial redesign: serif display, hairline, kartu tenang. |
| `1.3.0` | Mobile-first hardening: 44px targets, topbar compact, auto-center tab, back-link timer. |
| `1.4.0` | Repo GitHub, deskripsi, CI, GIF demo, GitHub Pages. |
| `1.5.0` | Sesi adaptif, editor gerakan, progresi W1–W4, export/import lokal. |
| `1.6.0` | Rep aktual per set, ringkasan jujur, saran minggu depan berbasis rep. |
| `1.7.0` | Mode ringan mulai Selasa: gerakan simpel, 2 set per gerakan, total 40 set. |

</details>

---

<a id="credit"></a>

## 🧩 Catatan Penutup

Repo ini dibuat untuk satu tujuan yang jelas: **latihan yang bisa dijalankan hari ini juga, tidak perlu alat, tidak perlu akun, tidak perlu build.** Semua kompleksitas ada di balik layar supaya yang terlihat tetap tenang.

<p align="center">
  <a href="#top">↑ Kembali ke atas</a>
  ·
  <a href="https://ikyletwar.github.io/ritu-kalistenik-dashboard/">Buka Live Demo</a>
  ·
  <a href="https://github.com/Ikyletwar/ritu-kalistenik-dashboard">Star di GitHub</a>
</p>
