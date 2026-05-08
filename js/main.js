// Lo-Fi Life Dashboard - Main Entry Point
// Module implementations and initialization will be added in subsequent tasks

// ============================================================
// PERFORMANCE OPTIMIZATIONS (Task 10.3)
// ============================================================
// 1. DocumentFragment batching: TodoList.render() and QuickLinks.render()
//    build the entire list in a DocumentFragment before a single DOM
//    insertion, eliminating repeated reflows from incremental appends.
//
// 2. Change-detection guards: GreetingWidget.updateDisplay() caches the
//    last rendered time, date, greeting, and name strings and skips DOM
//    writes when the value has not changed, reducing unnecessary repaints
//    on the 1-second clock tick.
//
// 3. Timer display deduplication: FocusTimer._render() caches the last
//    formatted time string and only writes to the DOM when it changes,
//    avoiding a DOM write every tick when the display is already correct.
//
// 4. GPU-accelerated CSS: transitions use only `transform` and `opacity`
//    (compositor-only properties). `will-change: transform` is applied to
//    frequently-animated elements (.theme-toggle, .todo-item, .link-item).
//    `contain: layout` is applied to .widget cards to isolate their layout
//    from the rest of the page.
//
// 5. Load-time: index.html uses <link rel="preconnect"> and
//    <link rel="dns-prefetch"> for all external origins (Google Fonts,
//    favicon service). The <script> tag uses `defer` so it never blocks
//    the initial render. Google Fonts URL includes `display=swap`.
// ============================================================

// ============================================================
// StorageManager
// Abstraksi atas Local Storage API dengan JSON serialization
// dan error handling ketika Local Storage tidak tersedia.
// ============================================================

class StorageManager {
  constructor() {
    this._available = false;

    // Deteksi ketersediaan Local Storage
    try {
      localStorage.setItem('__test__', '1');
      localStorage.removeItem('__test__');
      this._available = true;
    } catch (e) {
      this._available = false;
      this._showWarningBanner();
    }
  }

  /**
   * Cek apakah Local Storage tersedia.
   * @returns {boolean}
   */
  isAvailable() {
    return this._available;
  }

  /**
   * Simpan data ke Local Storage dengan JSON serialization.
   * @param {string} key
   * @param {*} value
   * @returns {boolean} true jika berhasil, false jika gagal
   */
  save(key, value) {
    if (!this._available) return false;
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      return false;
    }
  }

  /**
   * Muat data dari Local Storage dengan JSON deserialization.
   * Mengembalikan defaultValue jika key tidak ada atau data korup.
   * @param {string} key
   * @param {*} defaultValue
   * @returns {*}
   */
  load(key, defaultValue) {
    if (!this._available) return defaultValue;
    try {
      const raw = localStorage.getItem(key);
      if (raw === null) return defaultValue;
      return JSON.parse(raw);
    } catch (e) {
      // Data korup, gunakan default
      return defaultValue;
    }
  }

  /**
   * Hapus data dari Local Storage.
   * @param {string} key
   */
  remove(key) {
    if (!this._available) return;
    try {
      localStorage.removeItem(key);
    } catch (e) {
      // Abaikan error saat remove
    }
  }

  /**
   * Tampilkan warning banner di bagian atas halaman
   * ketika Local Storage tidak tersedia.
   * @private
   */
  _showWarningBanner() {
    // Tunggu DOM siap sebelum menyisipkan banner
    const insertBanner = () => {
      // Hindari duplikasi banner
      if (document.getElementById('storage-warning-banner')) return;

      const banner = document.createElement('div');
      banner.id = 'storage-warning-banner';
      banner.setAttribute('role', 'alert');
      banner.style.cssText = [
        'position: fixed',
        'top: 0',
        'left: 0',
        'right: 0',
        'z-index: 9999',
        'background: #b45309',
        'color: #fff',
        'text-align: center',
        'padding: 10px 16px',
        'font-family: sans-serif',
        'font-size: 14px',
        'line-height: 1.4',
      ].join(';');

      banner.textContent =
        '⚠️ Local Storage tidak tersedia. Data tidak akan disimpan. ' +
        'Coba nonaktifkan mode penyamaran atau periksa pengaturan browser Anda.';

      document.body.insertBefore(banner, document.body.firstChild);
    };

    if (document.body) {
      insertBanner();
    } else {
      document.addEventListener('DOMContentLoaded', insertBanner);
    }
  }
}

// Storage Keys
const STORAGE_KEYS = {
  CUSTOM_NAME: 'lofi_custom_name',
  POMODORO_DURATION: 'lofi_pomodoro_duration',
  TASKS: 'lofi_tasks',
  LINKS: 'lofi_links',
  THEME: 'lofi_theme',
  VOLUME: 'lofi_volume',
};

// ============================================================
// ThemeManager
// Mengelola tema light/dark dengan CSS custom properties.
// Menggunakan atribut data-theme pada <html> untuk switching.
// ============================================================

class ThemeManager {
  /**
   * @param {StorageManager} storageManager
   */
  constructor(storageManager) {
    this._storage = storageManager;
    this._current = 'dark'; // default sebelum init
  }

  /**
   * Muat tema dari storage; jika belum ada, fallback ke prefers-color-scheme.
   * Terapkan tema segera untuk mencegah FOUC (meskipun inline script di <head>
   * sudah menangani kasus paling awal).
   */
  init() {
    const saved = this._storage.load(STORAGE_KEYS.THEME, null);

    if (saved === 'light' || saved === 'dark') {
      this._current = saved;
    } else {
      // Fallback: deteksi preferensi sistem
      // Note: The inline script in <head> checks 'prefers-color-scheme: light'
      // while here we check 'prefers-color-scheme: dark'. Both are complementary
      // and correct — they are simply the inverse of each other. The inline script
      // runs first to prevent FOUC; this code runs after DOMContentLoaded to
      // initialise the ThemeManager state consistently.
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      this._current = prefersDark ? 'dark' : 'light';
    }

    this.apply(this._current);
    this.bindToggleButton();
  }

  /**
   * Terapkan tema ke DOM dengan set data-theme attribute pada <html>.
   * @param {'light'|'dark'} theme
   */
  apply(theme) {
    if (theme !== 'light' && theme !== 'dark') return;
    this._current = theme;
    document.documentElement.setAttribute('data-theme', theme);
  }

  /**
   * Toggle antara light dan dark, lalu simpan preferensi ke storage.
   */
  toggle() {
    const next = this._current === 'dark' ? 'light' : 'dark';
    this.apply(next);
    this._storage.save(STORAGE_KEYS.THEME, next);

    // Update aria-pressed and aria-label on the toggle button
    const btn = document.getElementById('theme-toggle');
    if (btn) {
      const isLight = next === 'light';
      btn.setAttribute('aria-pressed', String(isLight));
      btn.setAttribute('aria-label', isLight ? 'Aktifkan mode gelap' : 'Aktifkan mode terang');
    }
  }

  /**
   * Return tema aktif saat ini.
   * @returns {'light'|'dark'}
   */
  getCurrent() {
    return this._current;
  }

  /**
   * Temukan tombol #theme-toggle dan daftarkan event listener
   * sehingga klik pada tombol memanggil this.toggle().
   */
  bindToggleButton() {
    const btn = document.getElementById('theme-toggle');
    if (!btn) return;

    // Set initial aria-pressed and aria-label based on current theme
    const isLight = this._current === 'light';
    btn.setAttribute('aria-pressed', String(isLight));
    btn.setAttribute('aria-label', isLight ? 'Aktifkan mode gelap' : 'Aktifkan mode terang');

    btn.addEventListener('click', () => this.toggle());
  }
}

// ============================================================
// GreetingWidget
// Menampilkan waktu HH:MM, tanggal, dan salam personal.
// Mendukung edit nama pengguna yang disimpan ke Local Storage.
// ============================================================

class GreetingWidget {
  /**
   * @param {StorageManager} storageManager
   */
  constructor(storageManager) {
    this._storage = storageManager;
    this._name = '';
    this._intervalId = null;

    // Cache for change-detection in updateDisplay() — avoids unnecessary DOM writes
    this._lastTimeStr = null;
    this._lastDateStr = null;
    this._lastGreetingText = null;
    this._lastNameText = null;
  }

  /**
   * Muat nama dari storage, lalu mulai interval clock.
   */
  init() {
    // Req 1.10: Muat Custom_Name dari storage saat init
    this._name = this._storage.load(STORAGE_KEYS.CUSTOM_NAME, '');
    this.startClock();
    this._bindNameClick();
  }

  /**
   * Mulai setInterval setiap 1000ms untuk memperbarui tampilan waktu.
   * Panggil updateDisplay() segera agar tampilan tidak kosong saat pertama muat.
   */
  startClock() {
    // Render segera sebelum interval pertama
    this.updateDisplay();
    this._intervalId = setInterval(() => this.updateDisplay(), 1000);
  }

  /**
   * Render waktu HH:MM, tanggal, dan salam ke elemen DOM.
   * Semua elemen dijaga dengan null check agar aman sebelum DOM siap.
   */
  updateDisplay() {
    const now = new Date();
    const hour = now.getHours();
    const minutes = now.getMinutes();

    // Req 1.1: Format waktu HH:MM
    const timeStr =
      String(hour).padStart(2, '0') + ':' + String(minutes).padStart(2, '0');

    // Req 1.2: Format tanggal — hari, tanggal bulan tahun (Bahasa Indonesia)
    // Cross-browser: id-ID locale may not be available in all browsers;
    // fall back to the browser's default locale if it throws.
    let dateStr;
    try {
      dateStr = now.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    } catch (e) {
      dateStr = now.toLocaleDateString(undefined, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      });
    }

    // Req 1.3–1.5: Salam berdasarkan jam
    const greeting = this.getGreeting(hour);

    // Req 1.6–1.7: Salam dengan atau tanpa nama
    const greetingText = this._name
      ? `${greeting}, ${this._name}!`
      : `${greeting}!`;

    // Update DOM (dengan null check agar aman jika elemen belum ada)
    const timeEl = document.getElementById('greeting-time');
    if (timeEl && timeStr !== this._lastTimeStr) {
      timeEl.textContent = timeStr;
      this._lastTimeStr = timeStr;
    }

    const dateEl = document.getElementById('greeting-date');
    if (dateEl && dateStr !== this._lastDateStr) {
      dateEl.textContent = dateStr;
      this._lastDateStr = dateStr;
    }

    const textEl = document.getElementById('greeting-text');
    if (textEl && greetingText !== this._lastGreetingText) {
      textEl.textContent = greetingText;
      this._lastGreetingText = greetingText;
    }

    // Update nama yang ditampilkan (hanya jika input tidak sedang aktif)
    const nameEl = document.getElementById('greeting-name');
    const inputEl = document.getElementById('greeting-name-input');
    const isEditing = inputEl && !inputEl.classList.contains('hidden');
    const nameText = this._name || 'Klik untuk mengatur nama';
    if (nameEl && !isEditing && nameText !== this._lastNameText) {
      nameEl.textContent = nameText;
      this._lastNameText = nameText;
    }
  }

  /**
   * Return string salam berdasarkan jam.
   * - 05:00–11:59 → "Selamat Pagi"
   * - 12:00–17:59 → "Selamat Siang"
   * - 18:00–04:59 → "Selamat Malam"
   *
   * @param {number} hour - Jam dalam rentang [0, 23]
   * @returns {string}
   */
  getGreeting(hour) {
    if (hour >= 5 && hour <= 11) return 'Selamat Pagi';
    if (hour >= 12 && hour <= 17) return 'Selamat Siang';
    return 'Selamat Malam';
  }

  /**
   * Tampilkan input field untuk edit nama.
   * Sembunyikan elemen nama dan tampilkan input.
   */
  enableNameEdit() {
    const nameEl = document.getElementById('greeting-name');
    const inputEl = document.getElementById('greeting-name-input');
    if (!nameEl || !inputEl) return;

    // Isi input dengan nama saat ini
    inputEl.value = this._name;
    nameEl.classList.add('hidden');
    inputEl.classList.remove('hidden');
    inputEl.focus();
    inputEl.select();
  }

  /**
   * Simpan nama ke storage dan perbarui tampilan.
   * @param {string} name
   */
  saveName(name) {
    const trimmed = name.trim();
    this._name = trimmed;

    // Req 1.9: Simpan nama ke storage
    this._storage.save(STORAGE_KEYS.CUSTOM_NAME, trimmed);

    // Reset name cache so updateDisplay() re-renders the name element
    this._lastNameText = null;

    // Sembunyikan input, tampilkan kembali elemen nama
    const nameEl = document.getElementById('greeting-name');
    const inputEl = document.getElementById('greeting-name-input');
    if (nameEl) {
      nameEl.textContent = trimmed || 'Klik untuk mengatur nama';
      nameEl.classList.remove('hidden');
    }
    if (inputEl) inputEl.classList.add('hidden');

    // Perbarui teks salam
    this.updateDisplay();
  }

  /**
   * Daftarkan event listener pada elemen nama dan input field.
   * @private
   */
  _bindNameClick() {
    const nameEl = document.getElementById('greeting-name');
    const inputEl = document.getElementById('greeting-name-input');

    if (nameEl) {
      // Req 1.8: Klik area nama → tampilkan input field
      nameEl.addEventListener('click', () => this.enableNameEdit());

      // Keyboard accessibility: Enter or Space activates the name edit
      nameEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.enableNameEdit();
        }
      });
    }

    if (inputEl) {
      // Simpan saat tekan Enter
      inputEl.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          this.saveName(inputEl.value);
        }
        // Batalkan edit saat tekan Escape
        if (e.key === 'Escape') {
          const nEl = document.getElementById('greeting-name');
          if (nEl) nEl.classList.remove('hidden');
          inputEl.classList.add('hidden');
          // Return focus to the name element
          if (nEl) nEl.focus();
        }
      });

      // Simpan saat input kehilangan fokus
      inputEl.addEventListener('blur', () => {
        this.saveName(inputEl.value);
      });
    }
  }
}

// ============================================================
// FocusTimer
// Timer Pomodoro dengan kontrol start/stop/reset dan konfigurasi
// durasi. Menggunakan Date.now() untuk akurasi waktu.
// ============================================================

class FocusTimer {
  /**
   * @param {StorageManager} storageManager
   */
  constructor(storageManager) {
    this._storage = storageManager;

    /** Durasi aktif dalam menit (default 25) */
    this._durationMinutes = 25;

    /** Sisa waktu dalam detik */
    this._remainingSeconds = 25 * 60;

    /** ID interval yang sedang berjalan, atau null */
    this._intervalId = null;

    /** Waktu (Date.now()) saat start() dipanggil */
    this._startTime = null;

    /** Sisa detik saat start() dipanggil */
    this._remainingAtStart = null;

    /** Cache: last time string written to the display element */
    this._lastDisplayedTime = null;
  }

  /**
   * Muat Pomodoro_Duration dari storage, lalu render tampilan awal.
   * Req 2.10: Muat Pomodoro_Duration dari storage saat init.
   * Req 2.2: Default 25:00 jika belum ada di storage.
   */
  init() {
    const saved = this._storage.load(STORAGE_KEYS.POMODORO_DURATION, 25);
    // Pastikan nilai yang dimuat valid; jika tidak, gunakan default 25
    const parsed = parseInt(saved, 10);
    this._durationMinutes = (Number.isInteger(parsed) && parsed >= 1 && parsed <= 120)
      ? parsed
      : 25;
    this._remainingSeconds = this._durationMinutes * 60;

    this._render();
    this._bindControls();
  }

  /**
   * Format detik ke string "MM:SS" dengan zero-padding.
   * Req 2.1: Tampilkan sisa waktu dalam format MM:SS.
   *
   * @param {number} seconds - Nilai detik non-negatif
   * @returns {string} Format "MM:SS"
   */
  formatTime(seconds) {
    const totalSeconds = Math.max(0, Math.floor(seconds));
    const mm = Math.floor(totalSeconds / 60);
    const ss = totalSeconds % 60;
    return String(mm).padStart(2, '0') + ':' + String(ss).padStart(2, '0');
  }

  /**
   * Validasi dan set durasi baru.
   * Req 2.7: Validasi bilangan bulat antara 1 dan 120 menit.
   * Req 2.8: Jika di luar rentang → tampilkan pesan error, pertahankan nilai lama.
   * Req 2.9: Simpan Pomodoro_Duration ke storage jika valid.
   *
   * @param {number} minutes
   * @returns {boolean} true jika valid dan berhasil di-set, false jika tidak valid
   */
  setDuration(minutes) {
    const parsed = parseInt(minutes, 10);
    const isValid = Number.isInteger(parsed) && parsed >= 1 && parsed <= 120;

    const errorEl = document.getElementById('timer-duration-error');

    if (!isValid) {
      // Tampilkan pesan error, pertahankan nilai lama
      if (errorEl) {
        errorEl.textContent = 'Durasi harus bilangan bulat antara 1 dan 120 menit.';
        errorEl.classList.remove('hidden');
      }
      return false;
    }

    // Sembunyikan pesan error jika ada
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.classList.add('hidden');
    }

    this._durationMinutes = parsed;
    this._remainingSeconds = parsed * 60;

    // Req 2.9: Simpan ke storage
    this._storage.save(STORAGE_KEYS.POMODORO_DURATION, parsed);

    this._render();
    return true;
  }

  /**
   * Mulai countdown.
   * Req 2.3: Tombol Start → mulai countdown setiap detik.
   * Req 2.11: Nonaktifkan input konfigurasi saat timer berjalan.
   */
  start() {
    // Jangan mulai jika sudah berjalan atau waktu sudah habis
    if (this._intervalId !== null) return;
    if (this._remainingSeconds <= 0) return;

    // Simpan referensi waktu untuk akurasi (Date.now() based)
    this._startTime = Date.now();
    this._remainingAtStart = this._remainingSeconds;

    this._intervalId = setInterval(() => this.tick(), 1000);

    // Req 2.11: Nonaktifkan input konfigurasi
    this._setConfigDisabled(true);
    this._render();
  }

  /**
   * Hentikan countdown, pertahankan sisa waktu.
   * Req 2.4: Tombol Stop → hentikan countdown, pertahankan sisa waktu.
   */
  stop() {
    if (this._intervalId === null) return;

    clearInterval(this._intervalId);
    this._intervalId = null;
    this._startTime = null;
    this._remainingAtStart = null;

    // Aktifkan kembali input konfigurasi
    this._setConfigDisabled(false);
    this._render();
  }

  /**
   * Reset ke durasi aktif.
   * Req 2.5: Tombol Reset → kembalikan ke Pomodoro_Duration aktif.
   */
  reset() {
    // Hentikan interval jika sedang berjalan
    if (this._intervalId !== null) {
      clearInterval(this._intervalId);
      this._intervalId = null;
    }

    this._startTime = null;
    this._remainingAtStart = null;
    this._remainingSeconds = this._durationMinutes * 60;

    // Aktifkan kembali input konfigurasi
    this._setConfigDisabled(false);

    // Sembunyikan notifikasi jika tampil
    const notifEl = document.getElementById('timer-notification');
    if (notifEl) notifEl.classList.add('hidden');

    this._render();
  }

  /**
   * Dipanggil setiap detik oleh interval.
   * Menggunakan Date.now() untuk menghitung elapsed time yang akurat.
   * Req 2.3: Kurangi sisa waktu setiap detik.
   */
  tick() {
    if (this._startTime === null) return;

    // Hitung elapsed time berdasarkan Date.now() untuk akurasi
    const elapsed = Math.floor((Date.now() - this._startTime) / 1000);
    const remaining = this._remainingAtStart - elapsed;

    if (remaining <= 0) {
      this._remainingSeconds = 0;
      this._render();
      // Hentikan interval sebelum memanggil onComplete
      clearInterval(this._intervalId);
      this._intervalId = null;
      this._startTime = null;
      this._remainingAtStart = null;
      this._setConfigDisabled(false);
      this.onComplete();
    } else {
      this._remainingSeconds = remaining;
      this._render();
    }
  }

  /**
   * Handler ketika timer mencapai 00:00.
   * Req 2.6: Tampilkan notifikasi visual dan/atau audio.
   */
  onComplete() {
    // Tampilkan notifikasi visual
    const notifEl = document.getElementById('timer-notification');
    if (notifEl) {
      notifEl.textContent = '🎉 Sesi fokus selesai! Istirahat sejenak.';
      notifEl.classList.remove('hidden');
    }

    // Mainkan audio notifikasi menggunakan Web Audio API
    this._playNotificationSound();
  }

  // -----------------------------------------------------------------------
  // Private helpers
  // -----------------------------------------------------------------------

  /**
   * Update tampilan timer di DOM.
   * Only writes to the display element when the formatted string actually
   * changes, avoiding unnecessary DOM mutations on every tick.
   * @private
   */
  _render() {
    const displayEl = document.getElementById('timer-display');
    if (displayEl) {
      const timeStr = this.formatTime(this._remainingSeconds);
      if (timeStr !== this._lastDisplayedTime) {
        displayEl.textContent = timeStr;
        this._lastDisplayedTime = timeStr;
      }
    }

    // Update nilai input durasi jika tidak sedang berjalan
    const inputEl = document.getElementById('timer-duration-input');
    if (inputEl && this._intervalId === null) {
      inputEl.value = this._durationMinutes;
    }
  }

  /**
   * Aktifkan atau nonaktifkan input konfigurasi durasi.
   * Req 2.11: Nonaktifkan input konfigurasi saat timer berjalan.
   * @param {boolean} disabled
   * @private
   */
  _setConfigDisabled(disabled) {
    const inputEl = document.getElementById('timer-duration-input');
    if (inputEl) inputEl.disabled = disabled;
  }

  /**
   * Mainkan suara notifikasi menggunakan Web Audio API.
   * @private
   */
  _playNotificationSound() {
    try {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (!AudioContext) return;

      const ctx = new AudioContext();

      // Buat oscillator sederhana sebagai notifikasi audio
      const oscillator = ctx.createOscillator();
      const gainNode = ctx.createGain();

      oscillator.connect(gainNode);
      gainNode.connect(ctx.destination);

      oscillator.type = 'sine';
      oscillator.frequency.setValueAtTime(880, ctx.currentTime);
      oscillator.frequency.setValueAtTime(660, ctx.currentTime + 0.2);

      gainNode.gain.setValueAtTime(0.3, ctx.currentTime);
      gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.8);

      oscillator.start(ctx.currentTime);
      oscillator.stop(ctx.currentTime + 0.8);
    } catch (e) {
      // Web Audio API tidak tersedia atau gagal — abaikan
    }
  }

  /**
   * Daftarkan event listener pada tombol-tombol kontrol timer.
   * @private
   */
  _bindControls() {
    const startBtn = document.getElementById('timer-start');
    const stopBtn = document.getElementById('timer-stop');
    const resetBtn = document.getElementById('timer-reset');
    const durationInput = document.getElementById('timer-duration-input');

    if (startBtn) startBtn.addEventListener('click', () => this.start());
    if (stopBtn) stopBtn.addEventListener('click', () => this.stop());
    if (resetBtn) resetBtn.addEventListener('click', () => this.reset());

    if (durationInput) {
      durationInput.addEventListener('change', () => {
        this.setDuration(durationInput.value);
      });
    }
  }
}

// ============================================================
// TodoList
// Pengelola daftar tugas dengan CRUD lengkap dan sorting.
// Mendukung tambah, toggle, edit, hapus, sort, dan counter.
// ============================================================

class TodoList {
  /**
   * @param {StorageManager} storageManager
   */
  constructor(storageManager) {
    this._storage = storageManager;

    /** @type {Array<{id: string, text: string, completed: boolean, createdAt: number}>} */
    this._tasks = [];
  }

  /**
   * Muat tasks dari storage, render daftar, dan bind event listeners.
   * Req 3.13: Muat dari storage saat init.
   */
  init() {
    this._tasks = this._storage.load(STORAGE_KEYS.TASKS, []);
    this.render();
    this._bindControls();
  }

  /**
   * Tambah task baru ke daftar.
   * Req 3.1: Tambah task baru.
   * Req 3.2: Tolak duplikat case-insensitive, tampilkan peringatan.
   * Req 3.3: Tolak teks kosong/whitespace (diam-diam).
   *
   * @param {string} text
   * @returns {boolean} true jika berhasil ditambahkan, false jika ditolak
   */
  addTask(text) {
    const trimmed = (text || '').trim();

    // Req 3.3: Tolak teks kosong/whitespace
    if (!trimmed) {
      return false;
    }

    // Req 3.2: Cek duplikat case-insensitive
    const lowerTrimmed = trimmed.toLowerCase();
    const isDuplicate = this._tasks.some(
      (t) => t.text.toLowerCase() === lowerTrimmed
    );

    if (isDuplicate) {
      this._showDuplicateWarning();
      return false;
    }

    // Sembunyikan peringatan duplikat jika ada
    this._hideDuplicateWarning();

    // Buat task baru dengan ID berbasis timestamp
    const task = {
      id: `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      text: trimmed,
      completed: false,
      createdAt: Date.now(),
    };

    this._tasks.push(task);
    this.save();
    this.render();
    return true;
  }

  /**
   * Toggle status completed pada task.
   * Req 3.4–3.5: Toggle status selesai.
   *
   * @param {string} id
   */
  toggleTask(id) {
    const task = this._tasks.find((t) => t.id === id);
    if (!task) return;
    task.completed = !task.completed;
    this.save();
    this.render();
  }

  /**
   * Edit teks task.
   * Req 3.6–3.7: Edit teks task.
   *
   * @param {string} id
   * @param {string} newText
   * @returns {boolean} true jika berhasil, false jika teks baru kosong
   */
  editTask(id, newText) {
    const trimmed = (newText || '').trim();
    if (!trimmed) return false;

    const task = this._tasks.find((t) => t.id === id);
    if (!task) return false;

    task.text = trimmed;
    this.save();
    this.render();
    return true;
  }

  /**
   * Hapus task setelah konfirmasi.
   * Req 3.8: Hapus task setelah konfirmasi.
   *
   * @param {string} id
   */
  deleteTask(id) {
    if (!window.confirm('Hapus task ini?')) return;
    this._tasks = this._tasks.filter((t) => t.id !== id);
    this.save();
    this.render();
  }

  /**
   * Sort daftar task berdasarkan mode.
   * Req 3.9: 'alpha' → alfabetis.
   * Req 3.10: 'pending' → belum selesai dulu.
   * Req 3.11: 'newest' → terbaru dulu (berdasarkan createdAt).
   *
   * @param {'alpha'|'pending'|'newest'} mode
   */
  sortTasks(mode) {
    if (mode === 'alpha') {
      this._tasks.sort((a, b) =>
        a.text.toLowerCase().localeCompare(b.text.toLowerCase())
      );
    } else if (mode === 'pending') {
      this._tasks.sort((a, b) => {
        if (a.completed === b.completed) return 0;
        return a.completed ? 1 : -1; // pending (false) dulu
      });
    } else if (mode === 'newest') {
      this._tasks.sort((a, b) => b.createdAt - a.createdAt);
    }
    this.render();
  }

  /**
   * Hitung jumlah task yang belum selesai.
   * Req 3.14: Tampilkan jumlah task belum selesai secara real-time.
   *
   * @returns {number}
   */
  getPendingCount() {
    return this._tasks.filter((t) => !t.completed).length;
  }

  /**
   * Update tampilan counter task belum selesai.
   * Req 3.14: Update tampilan jumlah task belum selesai.
   */
  updateCounter() {
    const counterEl = document.getElementById('todo-pending-count');
    if (counterEl) {
      counterEl.textContent = this.getPendingCount();
    }
  }

  /**
   * Re-render seluruh daftar task ke DOM.
   * Menggunakan DocumentFragment untuk batch semua DOM insertions
   * sebelum satu kali append ke container, menghindari reflow berulang.
   * Req 3.4: Tampilkan teks dengan strikethrough untuk task selesai.
   */
  render() {
    const container = document.getElementById('todo-list-container');
    if (!container) return;

    // Build all items in a DocumentFragment first (no reflow during construction)
    const fragment = document.createDocumentFragment();

    this._tasks.forEach((task) => {
      const li = document.createElement('li');
      li.dataset.id = task.id;
      li.className = 'todo-item' + (task.completed ? ' todo-item--completed' : '');

      // Checkbox
      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.checked = task.completed;
      checkbox.className = 'todo-checkbox';
      checkbox.setAttribute('aria-label', `Tandai selesai: ${task.text}`);
      checkbox.addEventListener('change', () => this.toggleTask(task.id));

      // Teks task
      const textSpan = document.createElement('span');
      textSpan.className = 'todo-text' + (task.completed ? ' todo-text--done' : '');
      textSpan.textContent = task.text;

      // Tombol edit
      const editBtn = document.createElement('button');
      editBtn.type = 'button';
      editBtn.className = 'todo-edit-btn';
      editBtn.textContent = 'Edit';
      editBtn.setAttribute('aria-label', `Edit task: ${task.text}`);
      editBtn.addEventListener('click', () => this._enterEditMode(li, task));

      // Tombol hapus
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'todo-delete-btn';
      deleteBtn.textContent = 'Hapus';
      deleteBtn.setAttribute('aria-label', `Hapus task: ${task.text}`);
      deleteBtn.addEventListener('click', () => this.deleteTask(task.id));

      li.appendChild(checkbox);
      li.appendChild(textSpan);
      li.appendChild(editBtn);
      li.appendChild(deleteBtn);

      fragment.appendChild(li);
    });

    // Single DOM mutation: clear + insert all items at once
    container.innerHTML = '';
    container.appendChild(fragment);

    this.updateCounter();
  }

  /**
   * Simpan seluruh daftar task ke storage.
   * Req 3.12: Simpan ke storage saat daftar berubah.
   */
  save() {
    this._storage.save(STORAGE_KEYS.TASKS, this._tasks);
  }

  // -----------------------------------------------------------------------
  // Private helpers
  // -----------------------------------------------------------------------

  /**
   * Masuk ke mode edit untuk sebuah task item.
   * Req 3.6: Tampilkan input field untuk edit.
   *
   * @param {HTMLLIElement} li
   * @param {{id: string, text: string, completed: boolean, createdAt: number}} task
   * @private
   */
  _enterEditMode(li, task) {
    // Sembunyikan elemen normal
    const textSpan = li.querySelector('.todo-text');
    const editBtn = li.querySelector('.todo-edit-btn');
    const deleteBtn = li.querySelector('.todo-delete-btn');
    const checkbox = li.querySelector('.todo-checkbox');

    if (textSpan) textSpan.classList.add('hidden');
    if (editBtn) editBtn.classList.add('hidden');
    if (deleteBtn) deleteBtn.classList.add('hidden');
    if (checkbox) checkbox.classList.add('hidden');

    // Input edit
    const editInput = document.createElement('input');
    editInput.type = 'text';
    editInput.value = task.text;
    editInput.className = 'todo-edit-input';
    editInput.setAttribute('aria-label', 'Edit teks task');

    // Tombol simpan
    const saveBtn = document.createElement('button');
    saveBtn.type = 'button';
    saveBtn.className = 'todo-save-btn';
    saveBtn.textContent = 'Simpan';
    saveBtn.addEventListener('click', () => {
      this.editTask(task.id, editInput.value);
    });

    // Tombol batal
    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'todo-cancel-btn';
    cancelBtn.textContent = 'Batal';
    cancelBtn.addEventListener('click', () => this.render());

    // Simpan saat tekan Enter, batal saat Escape
    editInput.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') this.editTask(task.id, editInput.value);
      if (e.key === 'Escape') this.render();
    });

    li.appendChild(editInput);
    li.appendChild(saveBtn);
    li.appendChild(cancelBtn);

    editInput.focus();
    editInput.select();
  }

  /**
   * Tampilkan pesan peringatan duplikat.
   * Req 3.2: Tampilkan pesan peringatan duplikat.
   * @private
   */
  _showDuplicateWarning() {
    const warningEl = document.getElementById('todo-duplicate-warning');
    if (warningEl) {
      warningEl.classList.remove('hidden');
    }
  }

  /**
   * Sembunyikan pesan peringatan duplikat.
   * @private
   */
  _hideDuplicateWarning() {
    const warningEl = document.getElementById('todo-duplicate-warning');
    if (warningEl) {
      warningEl.classList.add('hidden');
    }
  }

  /**
   * Daftarkan event listener pada kontrol input dan tombol sort.
   * Req 3.1: Tambah task saat tekan Enter atau tombol tambah.
   * @private
   */
  _bindControls() {
    const input = document.getElementById('todo-input');
    const addBtn = document.getElementById('todo-add-btn');
    const sortAlpha = document.getElementById('todo-sort-alpha');
    const sortPending = document.getElementById('todo-sort-pending');
    const sortNewest = document.getElementById('todo-sort-newest');

    if (input) {
      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          this.addTask(input.value);
          input.value = '';
        }
        // Sembunyikan peringatan saat pengguna mulai mengetik
        if (e.key !== 'Enter') {
          this._hideDuplicateWarning();
        }
      });
    }

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        if (input) {
          this.addTask(input.value);
          input.value = '';
        }
      });
    }

    if (sortAlpha) {
      sortAlpha.addEventListener('click', () => this.sortTasks('alpha'));
    }

    if (sortPending) {
      sortPending.addEventListener('click', () => this.sortTasks('pending'));
    }

    if (sortNewest) {
      sortNewest.addEventListener('click', () => this.sortTasks('newest'));
    }
  }
}

// ============================================================
// QuickLinks
// Pengelola tautan cepat dengan validasi URL, normalisasi,
// dan tampilan favicon menggunakan layanan publik Google.
// ============================================================

class QuickLinks {
  /**
   * @param {StorageManager} storageManager
   */
  constructor(storageManager) {
    this._storage = storageManager;

    /** @type {Array<{id: string, label: string, url: string}>} */
    this._links = [];
  }

  /**
   * Muat links dari storage, render daftar, dan bind event listeners.
   * Req 4.8: Muat dari storage saat init.
   */
  init() {
    this._links = this._storage.load(STORAGE_KEYS.LINKS, []);
    this.render();
    this._bindControls();
  }

  /**
   * Normalisasi URL: tambah "https://" jika tidak ada protokol.
   * Req 4.3: Tambah "https://" jika tidak ada protokol.
   *
   * @param {string} url
   * @returns {string}
   */
  normalizeUrl(url) {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      return url;
    }
    return 'https://' + url;
  }

  /**
   * Validasi URL: cek keberadaan titik dalam bagian domain.
   * Req 4.4: Tolak URL yang tidak mengandung titik (.).
   *
   * @param {string} url
   * @returns {boolean} true jika valid, false jika tidak valid
   */
  validateUrl(url) {
    // Normalisasi terlebih dahulu untuk mendapatkan URL lengkap
    const normalized = this.normalizeUrl(url);

    // Hapus protokol untuk mendapatkan bagian domain
    const withoutProtocol = normalized.replace(/^https?:\/\//, '');

    // Ambil bagian sebelum path pertama (domain saja)
    const domain = withoutProtocol.split('/')[0];

    // Domain harus mengandung setidaknya satu titik
    return domain.includes('.');
  }

  /**
   * Tambah link baru ke daftar.
   * Req 4.1: Tambah link baru dengan label dan URL valid.
   * Req 4.3: Normalisasi URL sebelum menyimpan.
   * Req 4.4: Validasi URL — tolak jika tidak mengandung titik.
   * Req 4.5: Tolak label kosong/whitespace.
   *
   * @param {string} label
   * @param {string} url
   * @returns {boolean} true jika berhasil ditambahkan, false jika ditolak
   */
  addLink(label, url) {
    const trimmedLabel = (label || '').trim();
    const trimmedUrl = (url || '').trim();

    const labelErrorEl = document.getElementById('links-label-error');
    const urlErrorEl = document.getElementById('links-url-error');

    // Sembunyikan error sebelumnya
    if (labelErrorEl) labelErrorEl.classList.add('hidden');
    if (urlErrorEl) urlErrorEl.classList.add('hidden');

    let isValid = true;

    // Req 4.5: Tolak label kosong/whitespace
    if (!trimmedLabel) {
      if (labelErrorEl) {
        labelErrorEl.textContent = 'Label tidak boleh kosong.';
        labelErrorEl.classList.remove('hidden');
      }
      isValid = false;
    }

    // Req 4.4: Validasi URL
    if (!trimmedUrl || !this.validateUrl(trimmedUrl)) {
      if (urlErrorEl) {
        urlErrorEl.textContent = 'URL tidak valid. Pastikan URL mengandung titik (contoh: google.com).';
        urlErrorEl.classList.remove('hidden');
      }
      isValid = false;
    }

    if (!isValid) return false;

    // Req 4.3: Normalisasi URL
    const normalizedUrl = this.normalizeUrl(trimmedUrl);

    // Buat link baru dengan ID berbasis timestamp
    const link = {
      id: `link_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`,
      label: trimmedLabel,
      url: normalizedUrl,
    };

    this._links.push(link);
    this.save();
    this.render();
    return true;
  }

  /**
   * Hapus link dari daftar.
   * Req 4.6: Hapus link.
   *
   * @param {string} id
   */
  deleteLink(id) {
    this._links = this._links.filter((l) => l.id !== id);
    this.save();
    this.render();
  }

  /**
   * Return URL favicon dari Google Favicon service.
   * Req 4.9: Tampilkan favicon menggunakan layanan publik.
   *
   * @param {string} url - URL lengkap (sudah dinormalisasi)
   * @returns {string} URL favicon
   */
  getFaviconUrl(url) {
    try {
      const normalized = this.normalizeUrl(url);
      const urlObj = new URL(normalized);
      const domain = urlObj.hostname;
      return `https://www.google.com/s2/favicons?domain=${domain}&sz=32`;
    } catch (e) {
      // Fallback: gunakan URL langsung sebagai domain
      const withoutProtocol = url.replace(/^https?:\/\//, '').split('/')[0];
      return `https://www.google.com/s2/favicons?domain=${withoutProtocol}&sz=32`;
    }
  }

  /**
   * Re-render daftar link ke DOM.
   * Menggunakan DocumentFragment untuk batch semua DOM insertions
   * sebelum satu kali append ke container, menghindari reflow berulang.
   * Req 4.2: Buka URL di tab baru (target="_blank").
   * Req 4.9: Tampilkan favicon untuk setiap link.
   */
  render() {
    const container = document.getElementById('links-container');
    if (!container) return;

    // Build all items in a DocumentFragment first (no reflow during construction)
    const fragment = document.createDocumentFragment();

    this._links.forEach((link) => {
      const li = document.createElement('li');
      li.className = 'link-item';
      li.dataset.id = link.id;

      // Favicon image
      const favicon = document.createElement('img');
      favicon.src = this.getFaviconUrl(link.url);
      favicon.alt = '';
      favicon.className = 'link-favicon';
      favicon.width = 16;
      favicon.height = 16;
      // Fallback jika favicon gagal dimuat
      favicon.addEventListener('error', () => {
        favicon.style.display = 'none';
      });

      // Label sebagai clickable link
      const anchor = document.createElement('a');
      anchor.href = link.url;
      anchor.textContent = link.label;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.className = 'link-anchor';

      // Tombol hapus
      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.className = 'link-delete-btn';
      deleteBtn.textContent = 'Hapus';
      deleteBtn.setAttribute('aria-label', `Hapus link: ${link.label}`);
      deleteBtn.addEventListener('click', () => this.deleteLink(link.id));

      li.appendChild(favicon);
      li.appendChild(anchor);
      li.appendChild(deleteBtn);

      fragment.appendChild(li);
    });

    // Single DOM mutation: clear + insert all items at once
    container.innerHTML = '';
    container.appendChild(fragment);
  }

  /**
   * Simpan seluruh daftar link ke storage.
   * Req 4.7: Simpan ke storage saat daftar berubah.
   */
  save() {
    this._storage.save(STORAGE_KEYS.LINKS, this._links);
  }

  // -----------------------------------------------------------------------
  // Private helpers
  // -----------------------------------------------------------------------

  /**
   * Daftarkan event listener pada kontrol input dan tombol tambah.
   * @private
   */
  _bindControls() {
    const labelInput = document.getElementById('links-label-input');
    const urlInput = document.getElementById('links-url-input');
    const addBtn = document.getElementById('links-add-btn');

    if (addBtn) {
      addBtn.addEventListener('click', () => {
        const label = labelInput ? labelInput.value : '';
        const url = urlInput ? urlInput.value : '';
        const added = this.addLink(label, url);
        if (added) {
          if (labelInput) labelInput.value = '';
          if (urlInput) urlInput.value = '';
        }
      });
    }

    // Tambah link saat tekan Enter di input URL
    if (urlInput) {
      urlInput.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          const label = labelInput ? labelInput.value : '';
          const added = this.addLink(label, urlInput.value);
          if (added) {
            if (labelInput) labelInput.value = '';
            urlInput.value = '';
          }
        }
      });
    }
  }
}

// ============================================================
// PLAYLISTS
// Data playlist lo-fi statis dengan judul dan URL YouTube embed.
// Digunakan oleh MusicPlayer untuk menampilkan daftar playlist
// dan track yang dapat diputar.
// ============================================================

const PLAYLISTS = [
  {
    title: 'Lo-Fi Hip Hop',
    tracks: [
      { title: 'Chill Beats Mix 1', src: 'https://www.youtube.com/embed/jfKfPfyJRdk' },
      { title: 'Chill Beats Mix 2', src: 'https://www.youtube.com/embed/d2VdpHxmbPE' },
      { title: 'Chill Beats Mix 3', src: 'https://www.youtube.com/embed/lTRiuFIWV54' },
    ],
  },
  {
    title: 'Lo-Fi Study',
    tracks: [
      { title: 'Study Session 1', src: 'https://www.youtube.com/embed/amfWIRasxtI' },
      { title: 'Study Session 2', src: 'https://www.youtube.com/embed/n61ULEU7CO0' },
      { title: 'Study Session 3', src: 'https://www.youtube.com/embed/7NOSDKb0HlU' },
    ],
  },
  {
    title: 'Lo-Fi Jazz',
    tracks: [
      { title: 'Jazz Vibes 1', src: 'https://www.youtube.com/embed/Dx5qFachd3A' },
      { title: 'Jazz Vibes 2', src: 'https://www.youtube.com/embed/CBSlu_VMS9U' },
    ],
  },
];

// ============================================================
// MusicPlayer
// Pemutar musik lo-fi dengan playlist bawaan menggunakan
// YouTube IFrame embed. Mendukung play, pause, next, previous,
// volume control, dan auto-loop.
// ============================================================

class MusicPlayer {
  /**
   * @param {StorageManager} storageManager
   */
  constructor(storageManager) {
    this._storage = storageManager;

    /** Indeks playlist yang aktif */
    this._playlistIndex = 0;

    /** Indeks track yang aktif dalam playlist */
    this._trackIndex = 0;

    /** Apakah sedang memutar */
    this._isPlaying = false;

    /** Volume saat ini (0.0 – 1.0) */
    this._volume = 0.7;
  }

  /**
   * Muat preferensi volume dari storage, render tampilan awal,
   * dan bind event listeners.
   * Req 6.10: Muat preferensi volume dari storage saat init.
   */
  init() {
    const savedVolume = this._storage.load(STORAGE_KEYS.VOLUME, 0.7);
    // Pastikan nilai volume valid (0.0 – 1.0)
    const parsed = parseFloat(savedVolume);
    this._volume = (!isNaN(parsed) && parsed >= 0 && parsed <= 1) ? parsed : 0.7;

    this.render();
    this._bindControls();
  }

  /**
   * Mulai pemutaran audio dengan mengatur src iframe ke track aktif.
   * Req 6.2: Tombol Play → mulai pemutaran.
   */
  play() {
    this._isPlaying = true;

    const iframe = document.getElementById('player-iframe');
    if (iframe) {
      const track = this._getCurrentTrack();
      if (track) {
        // Tambahkan parameter autoplay=1 dan enablejsapi=1
        iframe.src = `${track.src}?autoplay=1&enablejsapi=1`;
      }
    }

    this.render();
  }

  /**
   * Hentikan pemutaran sementara dengan mengirim pesan pause ke iframe.
   * Req 6.3: Tombol Pause → hentikan pemutaran sementara.
   */
  pause() {
    this._isPlaying = false;

    const iframe = document.getElementById('player-iframe');
    if (iframe && iframe.contentWindow) {
      // Kirim perintah pause ke YouTube IFrame API via postMessage
      try {
        iframe.contentWindow.postMessage(
          JSON.stringify({ event: 'command', func: 'pauseVideo', args: [] }),
          '*'
        );
      } catch (e) {
        // Fallback: hapus src untuk menghentikan pemutaran
        iframe.src = '';
      }
    }

    this.render();
  }

  /**
   * Pindah ke track berikutnya dalam playlist.
   * Jika sudah di track terakhir, kembali ke track pertama (wrap around).
   * Req 6.4: Tombol Next → track berikutnya.
   */
  next() {
    const playlist = this._getCurrentPlaylist();
    if (!playlist) return;

    this._trackIndex = (this._trackIndex + 1) % playlist.tracks.length;

    if (this._isPlaying) {
      this.play();
    } else {
      this.render();
    }
  }

  /**
   * Pindah ke track sebelumnya dalam playlist.
   * Jika sudah di track pertama, kembali ke track terakhir (wrap around).
   * Req 6.5: Tombol Previous → track sebelumnya.
   */
  previous() {
    const playlist = this._getCurrentPlaylist();
    if (!playlist) return;

    this._trackIndex =
      (this._trackIndex - 1 + playlist.tracks.length) % playlist.tracks.length;

    if (this._isPlaying) {
      this.play();
    } else {
      this.render();
    }
  }

  /**
   * Set volume (0.0 – 1.0) dan simpan ke storage.
   * Req 6.7: Kontrol volume yang dapat disesuaikan.
   * Req 6.9: Simpan preferensi volume ke storage.
   *
   * @param {number} value - Volume antara 0.0 dan 1.0
   */
  setVolume(value) {
    const parsed = parseFloat(value);
    if (isNaN(parsed)) return;

    // Clamp ke rentang [0.0, 1.0]
    this._volume = Math.min(1, Math.max(0, parsed));

    // Req 6.9: Simpan ke storage
    this._storage.save(STORAGE_KEYS.VOLUME, this._volume);

    // Kirim perintah volume ke YouTube IFrame API
    const iframe = document.getElementById('player-iframe');
    if (iframe && iframe.contentWindow) {
      try {
        iframe.contentWindow.postMessage(
          JSON.stringify({
            event: 'command',
            func: 'setVolume',
            args: [Math.round(this._volume * 100)],
          }),
          '*'
        );
      } catch (e) {
        // Abaikan jika postMessage gagal
      }
    }

    this.render();
  }

  /**
   * Pilih playlist berdasarkan indeks.
   * Reset track ke 0 dan hentikan pemutaran.
   * Req 6.1: Tampilkan daftar playlist yang dapat dipilih.
   *
   * @param {number} index - Indeks playlist dalam array PLAYLISTS
   */
  selectPlaylist(index) {
    const parsed = parseInt(index, 10);
    if (isNaN(parsed) || parsed < 0 || parsed >= PLAYLISTS.length) return;

    this._playlistIndex = parsed;
    this._trackIndex = 0;

    // Hentikan pemutaran saat ganti playlist
    if (this._isPlaying) {
      this._isPlaying = false;
      const iframe = document.getElementById('player-iframe');
      if (iframe) iframe.src = '';
    }

    this.render();
  }

  /**
   * Handler auto-loop: saat track terakhir selesai, maju ke track berikutnya.
   * Jika sudah di track terakhir, kembali ke track pertama.
   * Req 6.8: Auto-loop ke track pertama saat lagu terakhir selesai.
   */
  onTrackEnd() {
    const playlist = this._getCurrentPlaylist();
    if (!playlist) return;

    // Maju ke track berikutnya (wrap around ke 0 jika di akhir)
    this._trackIndex = (this._trackIndex + 1) % playlist.tracks.length;

    // Selalu putar track berikutnya (auto-loop)
    this._isPlaying = true;
    this.play();
  }

  /**
   * Update tampilan judul track, judul playlist, dan kontrol di DOM.
   * Req 6.6: Tampilkan judul lagu/playlist yang sedang diputar.
   */
  render() {
    const playlist = this._getCurrentPlaylist();
    const track = this._getCurrentTrack();

    // Update judul playlist
    const playlistTitleEl = document.getElementById('player-playlist-title');
    if (playlistTitleEl) {
      playlistTitleEl.textContent = playlist ? playlist.title : '—';
    }

    // Update judul track
    const trackTitleEl = document.getElementById('player-track-title');
    if (trackTitleEl) {
      trackTitleEl.textContent = track ? track.title : '—';
    }

    // Update tombol Play/Pause
    const playBtn = document.getElementById('player-play-btn');
    if (playBtn) {
      playBtn.textContent = this._isPlaying ? '⏸ Pause' : '▶ Play';
      playBtn.setAttribute('aria-label', this._isPlaying ? 'Pause' : 'Play');
    }

    // Update slider volume (range input 0–100)
    const volumeSlider = document.getElementById('player-volume');
    if (volumeSlider) {
      const volumePercent = Math.round(this._volume * 100);
      volumeSlider.value = volumePercent;
      volumeSlider.setAttribute('aria-valuenow', String(volumePercent));
    }

    // Update volume percentage display
    const volumeValueEl = document.querySelector('.player-volume-value');
    if (volumeValueEl) {
      volumeValueEl.textContent = `${Math.round(this._volume * 100)}%`;
    }

    // Update dropdown pilihan playlist
    const playlistSelect = document.getElementById('player-playlist-select');
    if (playlistSelect && playlistSelect.value !== String(this._playlistIndex)) {
      playlistSelect.value = String(this._playlistIndex);
    }
  }

  // -----------------------------------------------------------------------
  // Private helpers
  // -----------------------------------------------------------------------

  /**
   * Return playlist yang sedang aktif.
   * @returns {{title: string, tracks: Array<{title: string, src: string}>}|null}
   * @private
   */
  _getCurrentPlaylist() {
    return PLAYLISTS[this._playlistIndex] || null;
  }

  /**
   * Return track yang sedang aktif dalam playlist.
   * @returns {{title: string, src: string}|null}
   * @private
   */
  _getCurrentTrack() {
    const playlist = this._getCurrentPlaylist();
    if (!playlist) return null;
    return playlist.tracks[this._trackIndex] || null;
  }

  /**
   * Daftarkan event listener pada semua kontrol player.
   * @private
   */
  _bindControls() {
    const playBtn = document.getElementById('player-play-btn');
    const nextBtn = document.getElementById('player-next-btn');
    const prevBtn = document.getElementById('player-prev-btn');
    const volumeSlider = document.getElementById('player-volume');
    const playlistSelect = document.getElementById('player-playlist-select');

    if (playBtn) {
      playBtn.addEventListener('click', () => {
        if (this._isPlaying) {
          this.pause();
        } else {
          this.play();
        }
      });
    }

    if (nextBtn) {
      nextBtn.addEventListener('click', () => this.next());
    }

    if (prevBtn) {
      prevBtn.addEventListener('click', () => this.previous());
    }

    if (volumeSlider) {
      // Range input menggunakan 0–100; konversi ke 0.0–1.0
      volumeSlider.addEventListener('input', () => {
        this.setVolume(parseInt(volumeSlider.value, 10) / 100);
      });
    }

    if (playlistSelect) {
      playlistSelect.addEventListener('change', () => {
        this.selectPlaylist(playlistSelect.value);
      });
    }

    // Dengarkan pesan dari YouTube IFrame API untuk deteksi track selesai
    window.addEventListener('message', (event) => {
      try {
        const data = JSON.parse(event.data);
        // YouTube IFrame API mengirim event state: 0 = ended
        if (data.event === 'onStateChange' && data.info === 0) {
          this.onTrackEnd();
        }
      } catch (e) {
        // Abaikan pesan yang bukan JSON atau bukan dari YouTube
      }
    });
  }
}

// ============================================================
// Exports (untuk testing)
// ============================================================
export { StorageManager, ThemeManager, GreetingWidget, FocusTimer, TodoList, QuickLinks, MusicPlayer, STORAGE_KEYS, PLAYLISTS };

// ============================================================
// checkBrowserCompatibility
// Memeriksa ketersediaan fitur-fitur browser yang dibutuhkan
// oleh dashboard. Mencatat hasil ke console dan menampilkan
// banner peringatan jika fitur kritis tidak tersedia.
// ============================================================

/**
 * Periksa kompatibilitas browser terhadap fitur-fitur yang digunakan dashboard.
 * Dipanggil di awal DOMContentLoaded sebelum inisialisasi widget lain.
 */
function checkBrowserCompatibility() {
  const results = {};

  // 1. localStorage
  try {
    localStorage.setItem('__compat_test__', '1');
    localStorage.removeItem('__compat_test__');
    results.localStorage = true;
  } catch (e) {
    results.localStorage = false;
  }

  // 2. window.matchMedia (prefers-color-scheme, media queries)
  results.matchMedia = typeof window.matchMedia === 'function';

  // 3. CSS Custom Properties
  results.cssCustomProperties =
    typeof CSS !== 'undefined' &&
    typeof CSS.supports === 'function' &&
    CSS.supports('--test', '0');

  // 4. ES Modules — if this code is executing, ES modules are supported
  results.esModules = true;

  // Log results to console
  console.group('[Lo-Fi Dashboard] Browser Compatibility Check');
  console.log('localStorage       :', results.localStorage ? '✅ OK' : '❌ Not available');
  console.log('window.matchMedia  :', results.matchMedia ? '✅ OK' : '❌ Not available');
  console.log('CSS Custom Props   :', results.cssCustomProperties ? '✅ OK' : '❌ Not available');
  console.log('ES Modules         :', results.esModules ? '✅ OK' : '❌ Not available');
  console.groupEnd();

  // Show a warning banner if any critical feature is missing
  const criticalMissing = !results.matchMedia || !results.cssCustomProperties;
  if (criticalMissing) {
    const existing = document.getElementById('compat-warning-banner');
    if (!existing) {
      const banner = document.createElement('div');
      banner.id = 'compat-warning-banner';
      banner.setAttribute('role', 'alert');
      banner.style.cssText = [
        'position: fixed',
        'top: 0',
        'left: 0',
        'right: 0',
        'z-index: 10000',
        'background: #7c3aed',
        'color: #fff',
        'text-align: center',
        'padding: 10px 16px',
        'font-family: sans-serif',
        'font-size: 14px',
        'line-height: 1.4',
      ].join(';');

      const missing = Object.entries(results)
        .filter(([, ok]) => !ok)
        .map(([name]) => name)
        .join(', ');

      banner.textContent =
        `⚠️ Browser Anda mungkin tidak mendukung beberapa fitur yang dibutuhkan dashboard ini (${missing}). ` +
        'Gunakan Chrome 93+, Firefox 92+, Safari 15.4+, atau Edge 93+ untuk pengalaman terbaik.';

      if (document.body) {
        document.body.insertBefore(banner, document.body.firstChild);
      }
    }
  }

  return results;
}

// ============================================================
// App Initialization
// Urutan inisialisasi:
//   1. checkBrowserCompatibility — periksa fitur browser
//   2. StorageManager  — semua modul bergantung padanya
//   3. ThemeManager    — harus berjalan sebelum konten lain
//                        dirender untuk mencegah FOUC
//   4. GreetingWidget
//   5. FocusTimer
//   6. TodoList
//   7. QuickLinks
//   8. MusicPlayer
// ============================================================
if (typeof document !== 'undefined') {
  document.addEventListener('DOMContentLoaded', () => {
    // 1. Browser compatibility check — sebelum inisialisasi lain
    checkBrowserCompatibility();

    // 2. StorageManager — inisialisasi pertama
    const storage = new StorageManager();

    // 3. ThemeManager — sebelum widget lain dirender
    const themeManager = new ThemeManager(storage);
    themeManager.init();

    // 4. GreetingWidget
    const greetingWidget = new GreetingWidget(storage);
    greetingWidget.init();

    // 5. FocusTimer
    const focusTimer = new FocusTimer(storage);
    focusTimer.init();

    // 6. TodoList
    const todoList = new TodoList(storage);
    todoList.init();

    // 7. QuickLinks
    const quickLinks = new QuickLinks(storage);
    quickLinks.init();

    // 8. MusicPlayer
    const musicPlayer = new MusicPlayer(storage);
    musicPlayer.init();
  });
}
