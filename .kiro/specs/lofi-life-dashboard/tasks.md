# Tasks: Lo-Fi Life Dashboard

## Task List

### Phase 1: Struktur Proyek & Fondasi

- [x] 1.1 Buat struktur direktori proyek
  - Buat `index.html` di root
  - Buat folder `css/` dan file `css/style.css`
  - Buat folder `js/` dan file `js/main.js`
  - Buat folder `tests/unit/` dan `tests/property/`

- [x] 1.2 Implementasi `StorageManager`
  - Implementasi class `StorageManager` di `js/main.js` (atau file terpisah yang di-import)
  - Implementasi deteksi ketersediaan Local Storage dengan try/catch
  - Implementasi method `save(key, value)` dengan JSON serialization
  - Implementasi method `load(key, defaultValue)` dengan JSON deserialization dan error handling
  - Implementasi method `remove(key)`
  - Implementasi method `isAvailable()`
  - Tampilkan warning banner jika Local Storage tidak tersedia

- [x] 1.3 Setup HTML boilerplate dan CSS variables
  - Buat struktur HTML dasar dengan semantic elements
  - Definisikan CSS custom properties untuk tema light dan dark
  - Implementasi `data-theme` attribute pada `<html>` element
  - Setup CSS reset dan base styles dengan tipografi Lo-Fi

---

### Phase 2: ThemeManager

- [x] 2.1 Implementasi `ThemeManager`
  - Implementasi class `ThemeManager` dengan referensi ke `StorageManager`
  - Implementasi method `init()`: muat tema dari storage, fallback ke `prefers-color-scheme`
  - Implementasi method `apply(theme)`: set `data-theme` attribute pada `<html>`
  - Implementasi method `toggle()`: switch antara light dan dark, simpan ke storage
  - Implementasi method `getCurrent()`
  - Pastikan tema diterapkan sebelum konten ditampilkan (cegah FOUC)

- [x] 2.2 Buat tombol toggle tema di HTML
  - Tambahkan tombol toggle di header/navbar
  - Tambahkan ikon sun/moon yang berubah sesuai tema aktif
  - Tambahkan transisi CSS 200–400ms untuk perubahan tema

---

### Phase 3: GreetingWidget

- [x] 3.1 Implementasi `GreetingWidget`
  - Implementasi class `GreetingWidget` dengan referensi ke `StorageManager`
  - Implementasi method `getGreeting(hour)`: return salam berdasarkan rentang jam
  - Implementasi method `startClock()`: `setInterval` setiap 1000ms
  - Implementasi method `updateDisplay()`: render waktu HH:MM, tanggal, dan salam
  - Implementasi method `enableNameEdit()`: tampilkan input field untuk edit nama
  - Implementasi method `saveName(name)`: simpan nama ke storage
  - Muat `Custom_Name` dari storage saat `init()`

- [x] 3.2 Buat HTML dan CSS untuk GreetingWidget
  - Buat section widget dengan tampilan waktu besar
  - Buat area nama yang dapat diklik untuk edit
  - Tambahkan animasi transisi saat edit nama

---

### Phase 4: FocusTimer

- [x] 4.1 Implementasi `FocusTimer`
  - Implementasi class `FocusTimer` dengan referensi ke `StorageManager`
  - Implementasi method `formatTime(seconds)`: return string "MM:SS" dengan zero-padding
  - Implementasi method `setDuration(minutes)`: validasi rentang [1, 120], simpan ke storage
  - Implementasi method `start()`: mulai `setInterval` setiap 1000ms, nonaktifkan input konfigurasi
  - Implementasi method `stop()`: hentikan interval, pertahankan sisa waktu
  - Implementasi method `reset()`: kembalikan ke durasi aktif
  - Implementasi method `tick()`: kurangi sisa waktu, panggil `onComplete()` jika 00:00
  - Implementasi method `onComplete()`: tampilkan notifikasi visual, mainkan audio notifikasi
  - Gunakan `Date.now()` sebagai referensi waktu untuk akurasi
  - Muat `Pomodoro_Duration` dari storage saat `init()`

- [x] 4.2 Buat HTML dan CSS untuk FocusTimer
  - Buat tampilan timer besar dengan format MM:SS
  - Buat tombol Start, Stop, Reset
  - Buat input konfigurasi durasi dengan validasi inline
  - Tampilkan pesan error untuk input tidak valid
  - Nonaktifkan input konfigurasi saat timer berjalan

---

### Phase 5: TodoList

- [x] 5.1 Implementasi `TodoList`
  - Implementasi class `TodoList` dengan referensi ke `StorageManager`
  - Implementasi method `addTask(text)`: validasi kosong/whitespace, cek duplikat case-insensitive, buat Task object dengan ID dan timestamp
  - Implementasi method `toggleTask(id)`: toggle status `completed`
  - Implementasi method `editTask(id, newText)`: validasi teks baru tidak kosong, update task
  - Implementasi method `deleteTask(id)`: hapus task setelah konfirmasi
  - Implementasi method `sortTasks(mode)`: sort 'alpha', 'pending', 'newest'
  - Implementasi method `getPendingCount()`: hitung task dengan `completed = false`
  - Implementasi method `render()`: re-render seluruh daftar
  - Implementasi method `save()`: simpan seluruh daftar ke storage
  - Muat tasks dari storage saat `init()`

- [x] 5.2 Buat HTML dan CSS untuk TodoList
  - Buat input field dan tombol tambah task
  - Buat daftar task dengan checkbox, teks, tombol edit, tombol hapus
  - Tampilkan teks dengan strikethrough untuk task selesai
  - Buat dropdown/button group untuk pilihan sorting
  - Tampilkan counter task belum selesai secara real-time
  - Tampilkan pesan peringatan duplikat inline

---

### Phase 6: QuickLinks

- [x] 6.1 Implementasi `QuickLinks`
  - Implementasi class `QuickLinks` dengan referensi ke `StorageManager`
  - Implementasi method `normalizeUrl(url)`: tambah "https://" jika tidak ada protokol
  - Implementasi method `validateUrl(url)`: cek keberadaan titik dalam domain
  - Implementasi method `addLink(label, url)`: validasi label dan URL, normalisasi URL, simpan
  - Implementasi method `deleteLink(id)`: hapus link
  - Implementasi method `getFaviconUrl(url)`: return URL favicon dari Google Favicon service
  - Implementasi method `render()`: re-render daftar link
  - Implementasi method `save()`: simpan ke storage
  - Muat links dari storage saat `init()`

- [x] 6.2 Buat HTML dan CSS untuk QuickLinks
  - Buat form input label dan URL
  - Buat grid/list tampilan link dengan favicon, label, dan tombol hapus
  - Pastikan setiap link membuka di tab baru (`target="_blank"`)
  - Tampilkan pesan error validasi inline

---

### Phase 7: MusicPlayer

- [x] 7.1 Definisikan data playlist lo-fi
  - Buat array playlist statis dengan judul dan URL stream/embed
  - Gunakan minimal 2–3 playlist dengan beberapa track per playlist
  - Pertimbangkan penggunaan YouTube IFrame API atau stream URL publik yang bebas digunakan

- [x] 7.2 Implementasi `MusicPlayer`
  - Implementasi class `MusicPlayer` dengan referensi ke `StorageManager`
  - Implementasi method `play()`: mulai pemutaran audio
  - Implementasi method `pause()`: hentikan pemutaran sementara
  - Implementasi method `next()`: pindah ke track berikutnya
  - Implementasi method `previous()`: pindah ke track sebelumnya
  - Implementasi method `setVolume(value)`: set volume (0.0–1.0), simpan ke storage
  - Implementasi method `selectPlaylist(index)`: pilih playlist
  - Implementasi method `onTrackEnd()`: auto-loop ke track pertama
  - Muat preferensi volume dari storage saat `init()`

- [x] 7.3 Buat HTML dan CSS untuk MusicPlayer
  - Buat dropdown/list pilihan playlist
  - Buat tombol Play/Pause, Next, Previous
  - Buat slider volume
  - Tampilkan judul lagu/playlist yang sedang diputar

---

### Phase 8: Layout & Visual Design

- [x] 8.1 Implementasi layout grid/flexbox responsif
  - Susun semua widget dalam grid layout yang terorganisir
  - Implementasi breakpoint 768px untuk tampilan satu kolom
  - Pastikan semua widget terlihat dalam satu viewport tanpa scroll berlebihan

- [x] 8.2 Implementasi estetika Lo-Fi
  - Definisikan palet warna Lo-Fi untuk dark mode (latar gelap, teks terang, aksen hangat)
  - Definisikan palet warna Lo-Fi untuk light mode (latar terang, minimalis)
  - Pilih dan implementasi tipografi yang mudah dibaca (Google Fonts atau system fonts)
  - Tambahkan animasi/transisi halus (200–400ms) untuk hover, toggle, tambah/hapus item

- [x] 8.3 Pastikan hierarki visual yang jelas
  - Setiap widget memiliki visual boundary yang jelas (card, border, atau shadow)
  - Ukuran font hierarkis: judul widget > konten > label kecil

---

### Phase 9: Testing

- [x] 9.1 Setup test environment
  - Install `fast-check` sebagai dev dependency (atau gunakan CDN untuk browser testing)
  - Setup test runner (misalnya Vitest atau Jest dengan jsdom)
  - Konfigurasi mock untuk `localStorage`

- [x] 9.2 Tulis property tests untuk `StorageManager`
  - [ ] Property test P11: Storage round-trip mempertahankan data
    - Generator: `fc.jsonValue()`
    - Verifikasi: `load(key)` setelah `save(key, value)` menghasilkan nilai deep-equal
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 11: Storage round-trip mempertahankan data secara utuh`

- [x] 9.3 Tulis property tests untuk `GreetingWidget`
  - [ ] Property test P1: Greeting selalu sesuai rentang jam
    - Generator: `fc.integer({ min: 0, max: 23 })`
    - Verifikasi: output adalah salah satu dari tiga salam valid dan sesuai rentang jam
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 1: Greeting selalu sesuai rentang jam`

- [x] 9.4 Tulis property tests untuk `FocusTimer`
  - [x] Property test P2: Format waktu timer selalu valid MM:SS
    - Generator: `fc.integer({ min: 0, max: 7200 })`
    - Verifikasi: output match regex `/^\d{2}:\d{2}$/`
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 2: Format waktu timer selalu valid MM:SS`
  - [x] Property test P3: Validasi durasi Pomodoro benar untuk semua integer
    - Generator: `fc.integer({ min: -1000, max: 1000 })`
    - Verifikasi: return `true` iff value in [1, 120]
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 3: Validasi durasi Pomodoro benar untuk semua integer`

- [x] 9.5 Tulis property tests untuk `TodoList`
  - [x] Property test P4: Task tidak boleh duplikat (case-insensitive)
    - Generator: `fc.string()` untuk teks task, generate existing task list
    - Verifikasi: `addTask` menolak jika ada task dengan teks case-insensitively identical
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 4: Task tidak boleh duplikat (case-insensitive)`
  - [x] Property test P5: Task kosong/whitespace selalu ditolak
    - Generator: `fc.string()` filtered to whitespace-only strings
    - Verifikasi: `addTask` return false, list tidak berubah
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 5: Task kosong/whitespace selalu ditolak`
  - [x] Property test P6: Toggle task adalah round-trip
    - Generator: Random task list
    - Verifikasi: `toggleTask(id)` dua kali menghasilkan status semula
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 6: Toggle task adalah round-trip (idempoten ganda)`
  - [x] Property test P7: Sorting task menghasilkan urutan yang benar dan deterministik
    - Generator: Random task list + `fc.constantFrom('alpha', 'pending', 'newest')`
    - Verifikasi: urutan benar sesuai mode, idempoten
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 7: Sorting task menghasilkan urutan yang benar dan deterministik`
  - [x] Property test P8: Jumlah task pending selalu akurat
    - Generator: Random task list dengan mixed completed status
    - Verifikasi: `getPendingCount()` === jumlah task dengan `completed = false`
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 8: Jumlah task pending selalu akurat`

- [x] 9.6 Tulis property tests untuk `QuickLinks`
  - [x] Property test P9: Normalisasi URL selalu menghasilkan URL dengan protokol
    - Generator: `fc.string()` tanpa http/https prefix
    - Verifikasi: output diawali "https://"
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 9: Normalisasi URL selalu menghasilkan URL dengan protokol`
  - [x] Property test P10: Validasi URL menolak string tanpa titik
    - Generator: `fc.string()` yang tidak mengandung titik
    - Verifikasi: `validateUrl` return false
    - Minimum 100 iterasi
    - Tag: `Feature: lofi-life-dashboard, Property 10: Validasi URL menolak string tanpa titik`

- [x] 9.7 Tulis unit tests (example-based)
  - Unit test: `StorageManager` menampilkan warning ketika Local Storage tidak tersedia
  - Unit test: `FocusTimer` menampilkan "25:00" sebagai default
  - Unit test: `FocusTimer` menonaktifkan input konfigurasi saat berjalan
  - Unit test: `FocusTimer` memanggil `onComplete` ketika mencapai 00:00
  - Unit test: `TodoList` menampilkan pesan peringatan duplikat
  - Unit test: `QuickLinks` membuka link di tab baru
  - Unit test: `ThemeManager` menggunakan `prefers-color-scheme` sebagai fallback
  - Unit test: `ThemeManager` menerapkan tema sebelum konten ditampilkan

---

### Phase 10: Integrasi & Finalisasi

- [x] 10.1 Integrasikan semua modul di `main.js`
  - Inisialisasi `StorageManager` pertama kali
  - Inisialisasi `ThemeManager` sebelum render konten lain
  - Inisialisasi semua widget dengan referensi ke `StorageManager`
  - Pastikan urutan inisialisasi yang benar

- [x] 10.2 Verifikasi cross-browser compatibility
  - Test di Chrome, Firefox, Edge, dan Safari
  - Verifikasi CSS custom properties berfungsi
  - Verifikasi Local Storage API berfungsi
  - Verifikasi `prefers-color-scheme` media query berfungsi

- [x] 10.3 Optimasi performa
  - Verifikasi waktu muat awal < 3 detik pada koneksi broadband
  - Verifikasi respons interaksi < 100ms
  - Minimalkan reflow/repaint yang tidak perlu

- [x] 10.4 Accessibility check
  - Pastikan semua elemen interaktif memiliki label yang tepat
  - Pastikan kontras warna memenuhi WCAG AA minimum
  - Pastikan navigasi keyboard berfungsi untuk semua widget
