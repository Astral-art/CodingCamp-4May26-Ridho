# Design Document: Lo-Fi Life Dashboard

## Overview

Lo-Fi Life Dashboard adalah aplikasi web single-page (SPA) berbasis HTML, CSS, dan Vanilla JavaScript murni yang menyediakan antarmuka produktivitas personal dengan estetika Lo-Fi Study Room. Aplikasi ini berjalan sepenuhnya di sisi klien tanpa server backend, menggunakan Local Storage API sebagai satu-satunya mekanisme persistensi data.

### Tujuan Desain

- **Kesederhanaan**: Satu file HTML, satu file CSS, satu file JavaScript — tidak ada build tools, tidak ada dependencies eksternal.
- **Keandalan**: Semua state dikelola secara lokal; tidak ada ketergantungan jaringan untuk fungsionalitas inti.
- **Keterbacaan Kode**: Arsitektur modular berbasis modul ES6 (atau IIFE pattern) agar mudah dipelihara.
- **Performa**: Waktu muat < 3 detik, respons interaksi < 100ms.

---

## Architecture

Aplikasi menggunakan arsitektur **Module Pattern** dengan pemisahan tanggung jawab yang jelas. Setiap widget adalah modul mandiri yang berkomunikasi melalui event system sederhana atau direct function calls.

```mermaid
graph TD
    A[index.html] --> B[main.js - App Entry Point]
    B --> C[StorageManager]
    B --> D[ThemeManager]
    B --> E[GreetingWidget]
    B --> F[FocusTimer]
    B --> G[TodoList]
    B --> H[QuickLinks]
    B --> I[MusicPlayer]

    C --> LS[(Local Storage)]
    D --> C
    E --> C
    F --> C
    G --> C
    H --> C
    I --> C

    D --> DOM[DOM / CSS Variables]
    E --> DOM
    F --> DOM
    G --> DOM
    H --> DOM
    I --> DOM
```

### Pola Komunikasi Antar Modul

Setiap modul menerima referensi ke `StorageManager` saat inisialisasi. Modul tidak saling berkomunikasi secara langsung — mereka hanya membaca/menulis ke storage dan memanipulasi DOM mereka sendiri.

```mermaid
sequenceDiagram
    participant App as main.js
    participant SM as StorageManager
    participant Widget as Widget Module
    participant LS as Local Storage

    App->>SM: new StorageManager()
    App->>Widget: init(storageManager)
    Widget->>SM: load(key)
    SM->>LS: getItem(key)
    LS-->>SM: raw JSON string
    SM-->>Widget: parsed data
    Widget->>DOM: render(data)
    
    Note over Widget: User interaction
    Widget->>SM: save(key, data)
    SM->>LS: setItem(key, JSON.stringify(data))
```

---

## Components and Interfaces

### StorageManager

Abstraksi atas Local Storage API. Menangani serialisasi/deserialisasi JSON dan error handling ketika Local Storage tidak tersedia.

```javascript
class StorageManager {
  constructor()                          // Deteksi ketersediaan Local Storage
  isAvailable(): boolean                 // Cek apakah Local Storage tersedia
  save(key: string, value: any): boolean // Simpan data (return false jika gagal)
  load(key: string, defaultValue: any): any // Muat data (return defaultValue jika tidak ada)
  remove(key: string): void              // Hapus data
}
```

**Storage Keys:**
| Key | Tipe | Deskripsi |
|-----|------|-----------|
| `lofi_custom_name` | `string` | Nama pengguna |
| `lofi_pomodoro_duration` | `number` | Durasi Pomodoro dalam menit |
| `lofi_tasks` | `Task[]` | Array semua task |
| `lofi_links` | `Link[]` | Array semua quick link |
| `lofi_theme` | `'light' \| 'dark'` | Preferensi tema |
| `lofi_volume` | `number` | Volume musik (0–1) |

---

### ThemeManager

Mengelola tema light/dark dengan CSS custom properties.

```javascript
class ThemeManager {
  constructor(storageManager)
  init(): void          // Muat tema dari storage atau deteksi sistem
  toggle(): void        // Toggle antara light dan dark
  apply(theme): void    // Terapkan tema ke DOM (set data-theme attribute)
  getCurrent(): string  // Return tema aktif saat ini
}
```

**Mekanisme Tema**: Menggunakan atribut `data-theme="dark"` pada elemen `<html>`. CSS mendefinisikan semua warna sebagai CSS custom properties yang berubah berdasarkan atribut ini.

---

### GreetingWidget

Menampilkan waktu, tanggal, dan salam personal.

```javascript
class GreetingWidget {
  constructor(storageManager)
  init(): void           // Muat nama, mulai interval clock
  startClock(): void     // setInterval setiap 1000ms untuk update waktu
  updateDisplay(): void  // Render waktu, tanggal, salam
  getGreeting(hour): string // Return string salam berdasarkan jam
  enableNameEdit(): void // Tampilkan input field untuk edit nama
  saveName(name): void   // Simpan nama ke storage
}
```

---

### FocusTimer

Timer Pomodoro dengan kontrol start/stop/reset dan konfigurasi durasi.

```javascript
class FocusTimer {
  constructor(storageManager)
  init(): void                    // Muat durasi dari storage
  start(): void                   // Mulai countdown
  stop(): void                    // Hentikan countdown
  reset(): void                   // Reset ke durasi aktif
  setDuration(minutes): boolean   // Validasi dan set durasi baru
  tick(): void                    // Dipanggil setiap detik oleh interval
  onComplete(): void              // Handler ketika timer mencapai 00:00
  formatTime(seconds): string     // Format detik ke "MM:SS"
}
```

---

### TodoList

Pengelola daftar tugas dengan CRUD lengkap dan sorting.

```javascript
class TodoList {
  constructor(storageManager)
  init(): void
  addTask(text): boolean          // Tambah task baru (return false jika duplikat/kosong)
  toggleTask(id): void            // Toggle status selesai
  editTask(id, newText): boolean  // Edit teks task
  deleteTask(id): void            // Hapus task
  sortTasks(mode): void           // Sort: 'alpha' | 'pending' | 'newest'
  render(): void                  // Re-render seluruh daftar
  updateCounter(): void           // Update tampilan jumlah task belum selesai
  save(): void                    // Simpan ke storage
}
```

---

### QuickLinks

Pengelola tautan cepat dengan validasi URL.

```javascript
class QuickLinks {
  constructor(storageManager)
  init(): void
  addLink(label, url): boolean    // Validasi dan tambah link
  deleteLink(id): void            // Hapus link
  normalizeUrl(url): string       // Tambah https:// jika tidak ada protokol
  validateUrl(url): boolean       // Validasi format URL
  render(): void                  // Re-render daftar link
  save(): void                    // Simpan ke storage
  getFaviconUrl(url): string      // Return URL favicon dari layanan publik
}
```

**Favicon Service**: Menggunakan `https://www.google.com/s2/favicons?domain={domain}&sz=32` sebagai layanan favicon publik.

---

### MusicPlayer

Pemutar musik lo-fi dengan playlist bawaan.

```javascript
class MusicPlayer {
  constructor(storageManager)
  init(): void
  play(): void
  pause(): void
  next(): void
  previous(): void
  setVolume(value): void          // value: 0.0 – 1.0
  selectPlaylist(index): void
  onTrackEnd(): void              // Handler auto-loop
  render(): void                  // Update tampilan judul dan kontrol
}
```

**Playlist Data**: Playlist lo-fi disimpan sebagai data statis dalam kode JavaScript (array of objects dengan `title` dan `src` yang mengarah ke stream URL atau file audio). Untuk implementasi awal, dapat menggunakan YouTube embed atau stream URL publik.

---

## Data Models

### Task

```typescript
interface Task {
  id: string;           // UUID atau timestamp-based ID
  text: string;         // Teks deskripsi tugas
  completed: boolean;   // Status selesai
  createdAt: number;    // Unix timestamp (Date.now())
}
```

### Link

```typescript
interface Link {
  id: string;           // UUID atau timestamp-based ID
  label: string;        // Nama tampilan link
  url: string;          // URL lengkap (sudah dinormalisasi dengan protokol)
}
```

### AppState (di Local Storage)

```typescript
interface AppState {
  customName: string;           // Default: ""
  pomodoroDuration: number;     // Default: 25 (menit)
  tasks: Task[];                // Default: []
  links: Link[];                // Default: []
  theme: 'light' | 'dark';     // Default: dari prefers-color-scheme
  volume: number;               // Default: 0.7
}
```

---

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system — essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Greeting selalu sesuai rentang jam

*For any* nilai jam integer dalam rentang [0, 23], fungsi `getGreeting(hour)` SHALL mengembalikan tepat satu dari tiga string salam yang valid ("Selamat Pagi", "Selamat Siang", "Selamat Malam"), dan salam yang dikembalikan harus konsisten dengan rentang jam yang didefinisikan: pagi untuk jam 5–11, siang untuk jam 12–17, dan malam untuk jam 18–23 serta 0–4.

**Validates: Requirements 1.3, 1.4, 1.5**

---

### Property 2: Format waktu timer selalu valid MM:SS

*For any* nilai detik non-negatif (0 hingga 7200), fungsi `formatTime(seconds)` SHALL mengembalikan string dalam format tepat "MM:SS" di mana MM dan SS masing-masing adalah tepat dua digit dengan zero-padding.

**Validates: Requirements 2.1**

---

### Property 3: Validasi durasi Pomodoro benar untuk semua integer

*For any* nilai integer, `setDuration(minutes)` SHALL mengembalikan `true` jika dan hanya jika nilai tersebut berada dalam rentang [1, 120] inklusif, dan SHALL mengembalikan `false` untuk semua nilai di luar rentang tersebut (termasuk 0, negatif, dan > 120).

**Validates: Requirements 2.7, 2.8**

---

### Property 4: Task tidak boleh duplikat (case-insensitive)

*For any* daftar task yang ada dan teks task baru, `addTask(text)` SHALL menolak penambahan (return `false`) jika dan hanya jika terdapat task dalam daftar yang teksnya identik secara case-insensitive dengan teks baru. Setelah penolakan, panjang daftar task SHALL tidak berubah.

**Validates: Requirements 3.2**

---

### Property 5: Task kosong/whitespace selalu ditolak

*For any* string yang terdiri seluruhnya dari karakter whitespace (termasuk string kosong ""), `addTask(text)` SHALL menolak penambahan dan daftar task SHALL tetap tidak berubah.

**Validates: Requirements 3.3**

---

### Property 6: Toggle task adalah round-trip (idempoten ganda)

*For any* task dengan status `completed = X`, memanggil `toggleTask(id)` dua kali berturut-turut SHALL menghasilkan task dengan status `completed = X` (kembali ke state semula). Satu kali toggle SHALL menghasilkan `completed = !X`.

**Validates: Requirements 3.4, 3.5**

---

### Property 7: Sorting task menghasilkan urutan yang benar dan deterministik

*For any* daftar task dan mode sorting yang valid ('alpha', 'pending', 'newest'), memanggil `sortTasks(mode)` SHALL menghasilkan urutan yang benar sesuai mode (alfabetis untuk 'alpha', pending-first untuk 'pending', terbaru-first untuk 'newest'), dan memanggil `sortTasks(mode)` dua kali berturut-turut SHALL menghasilkan urutan yang identik (idempoten).

**Validates: Requirements 3.9, 3.10, 3.11**

---

### Property 8: Jumlah task pending selalu akurat

*For any* daftar task, nilai yang dikembalikan oleh `getPendingCount()` SHALL selalu sama dengan jumlah task yang memiliki `completed = false` dalam daftar tersebut.

**Validates: Requirements 3.14**

---

### Property 9: Normalisasi URL selalu menghasilkan URL dengan protokol

*For any* string URL yang tidak diawali dengan "http://" atau "https://", `normalizeUrl(url)` SHALL mengembalikan string yang diawali dengan "https://", dan bagian URL setelah protokol SHALL identik dengan string input asli.

**Validates: Requirements 4.3**

---

### Property 10: Validasi URL menolak string tanpa titik

*For any* string yang tidak mengandung karakter titik (.) dalam bagian domain-nya, `validateUrl(url)` SHALL mengembalikan `false`.

**Validates: Requirements 4.4**

---

### Property 11: Storage round-trip mempertahankan data secara utuh

*For any* nilai JavaScript yang dapat di-serialisasi ke JSON (object, array, string, number, boolean, null), memanggil `save(key, value)` diikuti `load(key)` SHALL mengembalikan nilai yang deep-equal dengan nilai aslinya. Ini berlaku untuk semua jenis data yang disimpan: tasks, links, nama pengguna, durasi Pomodoro, preferensi tema, dan volume.

**Validates: Requirements 1.9, 2.9, 3.12, 4.7, 5.5, 6.9, 7.4**

---

## Error Handling

### Local Storage Tidak Tersedia

Ketika `StorageManager` diinisialisasi, ia akan mencoba menulis dan membaca nilai test ke Local Storage. Jika gagal (misalnya karena mode private browsing atau storage penuh), `isAvailable()` akan mengembalikan `false` dan semua operasi `save()` akan menjadi no-op. Sebuah banner peringatan akan ditampilkan di bagian atas halaman.

```javascript
// Deteksi ketersediaan Local Storage
try {
  localStorage.setItem('__test__', '1');
  localStorage.removeItem('__test__');
  this._available = true;
} catch (e) {
  this._available = false;
  // Tampilkan warning banner
}
```

### Validasi Input

| Komponen | Input Tidak Valid | Respons |
|----------|-------------------|---------|
| FocusTimer | Durasi di luar 1–120 | Tampilkan pesan error inline, pertahankan nilai lama |
| TodoList | Teks kosong/whitespace | Tolak diam-diam (no-op) |
| TodoList | Teks duplikat | Tampilkan pesan peringatan inline |
| QuickLinks | URL tanpa titik | Tampilkan pesan error inline |
| QuickLinks | Label kosong | Tampilkan pesan error inline |

### Data Korup di Local Storage

Jika data yang dimuat dari Local Storage tidak dapat di-parse (JSON tidak valid) atau tidak sesuai dengan schema yang diharapkan, modul akan menggunakan nilai default dan menimpa data yang korup.

```javascript
load(key, defaultValue) {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return defaultValue;
    return JSON.parse(raw);
  } catch (e) {
    return defaultValue; // Data korup, gunakan default
  }
}
```

### Timer Edge Cases

- Jika tab browser tidak aktif (Page Visibility API), timer tetap berjalan menggunakan `setInterval` standar. Untuk akurasi lebih tinggi, implementasi dapat menggunakan `Date.now()` sebagai referensi waktu daripada mengandalkan interval tick.
- Ketika timer mencapai 00:00, `clearInterval` dipanggil sebelum notifikasi ditampilkan untuk mencegah tick negatif.

---

## Testing Strategy

### Pendekatan Pengujian

Aplikasi ini menggunakan **dual testing approach**:

1. **Unit Tests (Example-Based)**: Untuk perilaku spesifik, edge cases, dan integrasi antar komponen.
2. **Property-Based Tests**: Untuk memverifikasi properti universal yang harus berlaku di seluruh input.

### Property-Based Testing

Library yang digunakan: **[fast-check](https://github.com/dubzzz/fast-check)** (JavaScript/TypeScript PBT library).

Setiap property test dikonfigurasi dengan minimum **100 iterasi** dan diberi tag referensi ke properti desain:

```javascript
// Tag format: Feature: lofi-life-dashboard, Property N: <property_text>
fc.assert(
  fc.property(fc.integer({ min: 0, max: 23 }), (hour) => {
    // Feature: lofi-life-dashboard, Property 1: Greeting sesuai jam
    const greeting = getGreeting(hour);
    return ['Selamat Pagi', 'Selamat Siang', 'Selamat Malam'].includes(greeting);
  }),
  { numRuns: 100 }
);
```

### Cakupan Property Tests

| Property | Fungsi yang Diuji | Generator Input |
|----------|-------------------|-----------------|
| P1: Greeting sesuai jam | `getGreeting(hour)` | `fc.integer({ min: 0, max: 23 })` |
| P2: Format waktu timer | `formatTime(seconds)` | `fc.integer({ min: 0, max: 7200 })` |
| P3: Validasi durasi Pomodoro | `setDuration(minutes)` | `fc.integer({ min: -1000, max: 1000 })` |
| P4: Task tidak duplikat | `addTask(text)` | `fc.string()` + existing tasks |
| P5: Task kosong ditolak | `addTask(text)` | `fc.string()` filtered to whitespace-only |
| P6: Toggle round-trip | `toggleTask(id)` | Random task list |
| P7: Sorting benar & deterministik | `sortTasks(mode)` | Random task list + `fc.constantFrom('alpha','pending','newest')` |
| P8: Pending count akurat | `getPendingCount()` | Random task list with mixed completed status |
| P9: Normalisasi URL | `normalizeUrl(url)` | `fc.string()` tanpa protokol prefix |
| P10: Validasi URL | `validateUrl(url)` | `fc.string()` |
| P11: Storage round-trip | `save()` + `load()` | `fc.jsonValue()` |

### Unit Tests (Example-Based)

Unit tests difokuskan pada:

- **Inisialisasi**: Setiap widget memuat data dari storage dengan benar saat `init()`.
- **Integrasi Storage**: Data tersimpan dan termuat dengan benar untuk setiap widget.
- **Edge Cases**: Timer mencapai 00:00, daftar task kosong, Local Storage tidak tersedia.
- **UI State**: Tombol timer dinonaktifkan saat berjalan, input konfigurasi dinonaktifkan saat timer aktif.

### Test File Structure

```
tests/
├── unit/
│   ├── storage-manager.test.js
│   ├── greeting-widget.test.js
│   ├── focus-timer.test.js
│   ├── todo-list.test.js
│   ├── quick-links.test.js
│   └── theme-manager.test.js
└── property/
    ├── greeting.property.test.js
    ├── timer.property.test.js
    ├── todo.property.test.js
    ├── quick-links.property.test.js
    └── storage.property.test.js
```

### Browser Compatibility Testing

Pengujian manual pada browser modern: Chrome, Firefox, Edge, dan Safari untuk memverifikasi:
- Rendering CSS (grid, flexbox, custom properties)
- Web Audio API (untuk notifikasi audio timer)
- Local Storage API
- `prefers-color-scheme` media query
