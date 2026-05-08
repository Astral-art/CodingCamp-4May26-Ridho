# Requirements Document

## Introduction

Lo-Fi Life Dashboard adalah aplikasi web mandiri berbasis HTML, CSS, dan Vanilla JavaScript yang menyediakan antarmuka produktivitas personal dengan nuansa Lo-Fi Study Room. Aplikasi ini menggabungkan sapaan personal, timer fokus (Pomodoro), daftar tugas, tautan cepat, dan playlist musik lo-fi dalam satu halaman yang bersih dan minimalis. Semua data disimpan di sisi klien menggunakan Local Storage API tanpa memerlukan server backend.

---

## Glossary

- **Dashboard**: Halaman utama aplikasi yang menampilkan semua widget secara terpadu.
- **Greeting_Widget**: Komponen yang menampilkan waktu, tanggal, dan salam personal kepada pengguna.
- **Focus_Timer**: Komponen timer berbasis Pomodoro yang dapat dikonfigurasi durasinya.
- **Todo_List**: Komponen pengelola daftar tugas dengan kemampuan tambah, edit, selesai, hapus, dan urutkan.
- **Quick_Links**: Komponen yang menyimpan dan menampilkan tautan situs web favorit pengguna.
- **Music_Player**: Komponen pemutar playlist musik lo-fi yang dapat diputar langsung di dalam aplikasi.
- **Theme_Manager**: Komponen yang mengelola mode tampilan terang (light) dan gelap (dark).
- **Storage_Manager**: Abstraksi atas Local Storage API yang menangani semua operasi baca/tulis data.
- **Task**: Satu entri dalam Todo_List yang memiliki teks, status selesai, dan timestamp pembuatan.
- **Link**: Satu entri dalam Quick_Links yang memiliki label dan URL.
- **Pomodoro_Duration**: Durasi sesi fokus dalam menit yang dapat dikonfigurasi oleh pengguna.
- **Custom_Name**: Nama pengguna yang ditampilkan pada Greeting_Widget.
- **Light_Mode**: Tema tampilan dengan latar belakang terang.
- **Dark_Mode**: Tema tampilan dengan latar belakang gelap bernuansa Lo-Fi.

---

## Requirements

### Requirement 1: Sapaan Personal (Greeting Widget)

**User Story:** Sebagai pengguna, saya ingin melihat waktu, tanggal, dan salam yang dipersonalisasi, sehingga saya merasa disambut dan selalu tahu konteks waktu saat ini.

#### Acceptance Criteria

1. THE Greeting_Widget SHALL menampilkan waktu saat ini dalam format HH:MM yang diperbarui setiap detik.
2. THE Greeting_Widget SHALL menampilkan tanggal saat ini dalam format hari, tanggal bulan tahun (contoh: Senin, 14 Juli 2025).
3. WHEN jam sistem berada di antara 05:00 dan 11:59, THE Greeting_Widget SHALL menampilkan salam "Selamat Pagi" (atau "Good Morning").
4. WHEN jam sistem berada di antara 12:00 dan 17:59, THE Greeting_Widget SHALL menampilkan salam "Selamat Siang" (atau "Good Afternoon").
5. WHEN jam sistem berada di antara 18:00 dan 04:59, THE Greeting_Widget SHALL menampilkan salam "Selamat Malam" (atau "Good Evening").
6. WHEN pengguna menyimpan Custom_Name, THE Greeting_Widget SHALL menampilkan salam dalam format "[Salam], [Custom_Name]!".
7. WHEN Custom_Name belum diatur, THE Greeting_Widget SHALL menampilkan salam tanpa nama (contoh: "Selamat Pagi!").
8. WHEN pengguna mengklik area nama pada Greeting_Widget, THE Greeting_Widget SHALL menampilkan input field untuk mengubah Custom_Name.
9. WHEN pengguna menyimpan Custom_Name baru, THE Storage_Manager SHALL menyimpan Custom_Name ke Local Storage.
10. WHEN Dashboard dimuat ulang, THE Greeting_Widget SHALL memuat Custom_Name dari Local Storage dan menampilkannya.

---

### Requirement 2: Timer Fokus (Focus Timer / Pomodoro)

**User Story:** Sebagai pengguna, saya ingin menggunakan timer Pomodoro yang dapat dikonfigurasi, sehingga saya dapat mengelola sesi kerja fokus secara efektif.

#### Acceptance Criteria

1. THE Focus_Timer SHALL menampilkan sisa waktu dalam format MM:SS.
2. WHEN Focus_Timer pertama kali dimuat, THE Focus_Timer SHALL menampilkan durasi default 25:00.
3. WHEN pengguna menekan tombol Start, THE Focus_Timer SHALL mulai menghitung mundur setiap detik.
4. WHEN pengguna menekan tombol Stop, THE Focus_Timer SHALL menghentikan hitungan mundur dan mempertahankan sisa waktu.
5. WHEN pengguna menekan tombol Reset, THE Focus_Timer SHALL mengembalikan tampilan ke Pomodoro_Duration yang sedang aktif.
6. WHEN hitungan mundur mencapai 00:00, THE Focus_Timer SHALL menampilkan notifikasi visual dan/atau audio bahwa sesi telah selesai.
7. WHEN pengguna mengubah nilai Pomodoro_Duration melalui input konfigurasi, THE Focus_Timer SHALL memvalidasi bahwa nilai yang dimasukkan adalah bilangan bulat antara 1 dan 120 menit.
8. IF pengguna memasukkan nilai Pomodoro_Duration di luar rentang 1–120, THEN THE Focus_Timer SHALL menampilkan pesan kesalahan dan mempertahankan nilai Pomodoro_Duration sebelumnya.
9. WHEN pengguna menyimpan Pomodoro_Duration baru yang valid, THE Storage_Manager SHALL menyimpan nilai tersebut ke Local Storage.
10. WHEN Dashboard dimuat ulang, THE Focus_Timer SHALL memuat Pomodoro_Duration dari Local Storage dan menggunakannya sebagai nilai awal.
11. WHILE Focus_Timer sedang berjalan, THE Focus_Timer SHALL menonaktifkan input konfigurasi Pomodoro_Duration.

---

### Requirement 3: Daftar Tugas (To-Do List)

**User Story:** Sebagai pengguna, saya ingin mengelola daftar tugas harian saya, sehingga saya dapat melacak pekerjaan yang perlu diselesaikan dan yang sudah selesai.

#### Acceptance Criteria

1. WHEN pengguna memasukkan teks tugas dan menekan tombol tambah atau menekan Enter, THE Todo_List SHALL menambahkan Task baru ke daftar.
2. WHEN pengguna mencoba menambahkan Task dengan teks yang identik (case-insensitive) dengan Task yang sudah ada, THE Todo_List SHALL menolak penambahan dan menampilkan pesan peringatan duplikat.
3. IF teks input Task kosong atau hanya berisi spasi, THEN THE Todo_List SHALL menolak penambahan dan tidak menampilkan pesan kesalahan yang mengganggu.
4. WHEN pengguna mengklik checkbox pada sebuah Task, THE Todo_List SHALL mengubah status Task tersebut menjadi selesai dan menampilkan teks dengan strikethrough.
5. WHEN pengguna mengklik checkbox pada Task yang sudah selesai, THE Todo_List SHALL mengubah status Task tersebut kembali menjadi belum selesai.
6. WHEN pengguna mengklik tombol edit pada sebuah Task, THE Todo_List SHALL menampilkan input field yang berisi teks Task saat ini untuk diedit.
7. WHEN pengguna menyimpan hasil edit Task, THE Todo_List SHALL memperbarui teks Task dengan teks baru yang tidak kosong.
8. WHEN pengguna mengklik tombol hapus pada sebuah Task, THE Todo_List SHALL menghapus Task tersebut dari daftar setelah konfirmasi.
9. WHEN pengguna memilih opsi urutan "A-Z", THE Todo_List SHALL menampilkan Task dalam urutan alfabetis berdasarkan teks tugas.
10. WHEN pengguna memilih opsi urutan "Belum Selesai Dulu", THE Todo_List SHALL menampilkan Task yang belum selesai di atas Task yang sudah selesai.
11. WHEN pengguna memilih opsi urutan "Terbaru Dulu", THE Todo_List SHALL menampilkan Task berdasarkan timestamp pembuatan dari yang terbaru ke yang terlama.
12. WHEN daftar Task berubah (tambah, edit, hapus, ubah status), THE Storage_Manager SHALL menyimpan seluruh daftar Task ke Local Storage.
13. WHEN Dashboard dimuat ulang, THE Todo_List SHALL memuat semua Task dari Local Storage dan menampilkannya.
14. THE Todo_List SHALL menampilkan jumlah Task yang belum selesai secara real-time.

---

### Requirement 4: Tautan Cepat (Quick Links)

**User Story:** Sebagai pengguna, saya ingin menyimpan dan mengakses tautan situs web favorit saya dengan cepat, sehingga saya tidak perlu mengetik URL berulang kali.

#### Acceptance Criteria

1. WHEN pengguna memasukkan label dan URL yang valid lalu menekan tombol simpan, THE Quick_Links SHALL menambahkan Link baru ke daftar.
2. WHEN pengguna mengklik sebuah Link, THE Quick_Links SHALL membuka URL tersebut di tab baru browser.
3. WHEN pengguna memasukkan URL tanpa awalan protokol (http:// atau https://), THE Quick_Links SHALL secara otomatis menambahkan awalan "https://" sebelum menyimpan.
4. IF URL yang dimasukkan tidak mengandung karakter titik (.) atau memiliki format yang tidak valid, THEN THE Quick_Links SHALL menampilkan pesan kesalahan dan menolak penyimpanan.
5. IF label yang dimasukkan kosong atau hanya berisi spasi, THEN THE Quick_Links SHALL menolak penyimpanan dan menampilkan pesan kesalahan.
6. WHEN pengguna mengklik tombol hapus pada sebuah Link, THE Quick_Links SHALL menghapus Link tersebut dari daftar.
7. WHEN daftar Link berubah (tambah atau hapus), THE Storage_Manager SHALL menyimpan seluruh daftar Link ke Local Storage.
8. WHEN Dashboard dimuat ulang, THE Quick_Links SHALL memuat semua Link dari Local Storage dan menampilkannya.
9. THE Quick_Links SHALL menampilkan ikon favicon situs web untuk setiap Link menggunakan layanan favicon publik.

---

### Requirement 5: Mode Terang / Gelap (Light / Dark Mode)

**User Story:** Sebagai pengguna, saya ingin dapat beralih antara mode terang dan gelap, sehingga saya dapat menyesuaikan tampilan dengan preferensi dan kondisi pencahayaan saya.

#### Acceptance Criteria

1. THE Theme_Manager SHALL menyediakan tombol toggle untuk beralih antara Light_Mode dan Dark_Mode.
2. WHEN pengguna mengklik tombol toggle tema, THE Theme_Manager SHALL menerapkan tema yang dipilih ke seluruh Dashboard secara instan tanpa reload halaman.
3. WHEN pengguna mengaktifkan Dark_Mode, THE Theme_Manager SHALL menerapkan palet warna gelap bernuansa Lo-Fi (latar belakang gelap, teks terang, aksen warna hangat).
4. WHEN pengguna mengaktifkan Light_Mode, THE Theme_Manager SHALL menerapkan palet warna terang yang bersih dan minimalis.
5. WHEN pengguna mengubah tema, THE Storage_Manager SHALL menyimpan preferensi tema ke Local Storage.
6. WHEN Dashboard dimuat ulang, THE Theme_Manager SHALL memuat preferensi tema dari Local Storage dan menerapkannya sebelum konten ditampilkan untuk mencegah flash of unstyled content.
7. WHEN preferensi tema belum tersimpan di Local Storage, THE Theme_Manager SHALL mendeteksi preferensi sistem operasi pengguna melalui media query `prefers-color-scheme` dan menerapkannya sebagai default.

---

### Requirement 6: Playlist Musik Lo-Fi

**User Story:** Sebagai pengguna, saya ingin mendengarkan musik lo-fi langsung dari dashboard, sehingga saya dapat menciptakan suasana belajar yang nyaman tanpa berpindah aplikasi.

#### Acceptance Criteria

1. THE Music_Player SHALL menampilkan daftar playlist lo-fi yang dapat dipilih pengguna.
2. WHEN pengguna memilih sebuah playlist dan menekan tombol Play, THE Music_Player SHALL mulai memutar musik dari playlist tersebut.
3. WHEN pengguna menekan tombol Pause, THE Music_Player SHALL menghentikan pemutaran sementara.
4. WHEN pengguna menekan tombol Next, THE Music_Player SHALL beralih ke lagu berikutnya dalam playlist.
5. WHEN pengguna menekan tombol Previous, THE Music_Player SHALL beralih ke lagu sebelumnya dalam playlist.
6. THE Music_Player SHALL menampilkan judul lagu atau nama playlist yang sedang diputar.
7. THE Music_Player SHALL menyediakan kontrol volume yang dapat disesuaikan oleh pengguna.
8. WHEN lagu terakhir dalam playlist selesai diputar, THE Music_Player SHALL secara otomatis memutar lagu pertama dalam playlist (loop).
9. WHEN pengguna mengubah nilai volume, THE Storage_Manager SHALL menyimpan preferensi volume ke Local Storage.
10. WHEN Dashboard dimuat ulang, THE Music_Player SHALL memuat preferensi volume dari Local Storage dan menerapkannya.

---

### Requirement 7: Struktur File dan Kode

**User Story:** Sebagai developer, saya ingin kode aplikasi terorganisir dengan baik dalam struktur file yang jelas, sehingga mudah dipelihara dan dikembangkan lebih lanjut.

#### Acceptance Criteria

1. THE Dashboard SHALL diimplementasikan menggunakan tepat satu file HTML, tepat satu file CSS di dalam folder `css/`, dan tepat satu file JavaScript di dalam folder `js/`.
2. THE Dashboard SHALL berjalan sepenuhnya di sisi klien tanpa memerlukan server backend atau proses build.
3. THE Dashboard SHALL berfungsi dengan benar pada browser modern terkini: Chrome, Firefox, Edge, dan Safari.
4. THE Storage_Manager SHALL menggunakan Local Storage API sebagai satu-satunya mekanisme penyimpanan data persisten.
5. IF Local Storage tidak tersedia atau dinonaktifkan oleh browser, THEN THE Storage_Manager SHALL menampilkan pesan peringatan kepada pengguna bahwa data tidak akan tersimpan.
6. THE Dashboard SHALL memiliki waktu muat awal (initial load time) di bawah 3 detik pada koneksi broadband standar.
7. THE Dashboard SHALL merespons setiap interaksi pengguna (klik, input) dalam waktu kurang dari 100ms.

---

### Requirement 8: Desain Visual Lo-Fi

**User Story:** Sebagai pengguna, saya ingin antarmuka yang memiliki estetika Lo-Fi Study Room yang konsisten, sehingga pengalaman menggunakan dashboard terasa nyaman dan menyenangkan.

#### Acceptance Criteria

1. THE Dashboard SHALL menggunakan tipografi yang mudah dibaca dengan hierarki ukuran font yang jelas antara judul, subjudul, dan konten.
2. THE Dashboard SHALL menerapkan palet warna yang konsisten dengan tema Lo-Fi (warna-warna hangat, earthy, atau pastel yang menenangkan) di seluruh komponen.
3. THE Dashboard SHALL menampilkan semua widget utama (Greeting_Widget, Focus_Timer, Todo_List, Quick_Links, Music_Player) dalam satu tampilan yang terorganisir dengan tata letak grid atau flexbox yang responsif.
4. THE Dashboard SHALL menampilkan animasi atau transisi halus (durasi 200–400ms) pada interaksi seperti hover, toggle tema, dan penambahan/penghapusan item.
5. THE Dashboard SHALL memiliki hierarki visual yang jelas sehingga pengguna dapat mengidentifikasi setiap widget tanpa label tambahan.
6. WHERE layar memiliki lebar kurang dari 768px, THE Dashboard SHALL menyesuaikan tata letak menjadi tampilan satu kolom yang tetap dapat digunakan dengan nyaman.
