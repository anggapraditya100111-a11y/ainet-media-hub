# Changelog

## 0.20.11 — 2026-12-22

- File utama pada Upload Hasil Jadi, hasil penugasan, dan revisi dapat ditambah berulang, dihapus dari antrean sebelum dikirim, dan diunggah bersama dalam satu konten (maks. 20 file, total sesuai batas upload yang berlaku).
- Semua file utama versi terbaru tersedia untuk review/approval dan pilihan Petugas Upload. Cover tetap satu dan opsional.
- Media Library menyimpan setiap file final yang dipilih sebagai aset tersendiri, tetap terhubung ke konten asal; cover terpasang pada aset pertama. Kompatibel dengan upload lama satu file.

## 0.20.10 — 2026-12-21

- Login desktop: visual studio diperbesar, transisi tepi transparan menyatu ke latar; tidak lagi seperti kotak gambar terpisah.
- Login desktop/mobile: artwork bergerak perlahan, pantulan cahaya biru/oranye, dan logo AXINDO melayang dengan sapuan kilau. Tidak menambah aset atau dependency.
- Mobile memakai proporsi asli artwork dan tinggi hero adaptif agar emblem lebih utuh. Reduced motion tetap dihormati; alur login, area kerja New dan Classic tidak berubah.

## 0.20.9 — 2026-12-21

- Login bersama: studio media sinematik responsif, aset WebP lokal desktop/mobile, logo perusahaan dari pengaturan, dan cahaya biru/oranye bergerak pada tepi panel. AXINDO ID, Classic/New dan Login Personal tetap memakai handler sebelumnya.
- New: Optimized Liquid Glass light/dark, kartu kerja dengan ikon Soft 3D sesuai format, sidebar kaca, dan floating dock mobile dengan garis cahaya keliling serta aksesibilitas reduced-motion.
- Tidak ada WebGL, Three.js, video latar atau dependency runtime baru. Data, peran, workflow, pengaturan warna kalender, upload, dan tampilan operasional Classic dipertahankan.

## 0.20.8 — 2026-12-20

- New: polish UI berdasarkan Unslop (Damir Sokolovsky, CC BY 4.0), dengan ruang kerja studio media yang lebih tenang dan konsisten.
- Sidebar solid, header ringkas, grid dan tabel yang lebih rapi, tombol dengan hierarki jelas, kontras dark mode, dan dock mobile sesuai jumlah menu yang tersedia.
- Seluruh 58 ikon Soft 3D Gradient (116 aset terang/gelap), warna brand AINET/IMAS, warna kalender, aksi, role, API dan database dipertahankan.
- CSS terpisah khusus New; Classic dan alur bisnis tidak berubah.

## 0.20.7 — 2026-12-19

- New: memperbaiki path URL ikon SVG yang sebelumnya salah ketika variabel CSS dipakai dari stylesheet berbeda. Mode terang dan gelap menggunakan URL absolut dari root aplikasi.
- Cache-bust stylesheet aset, uji HTTP seluruh 116 SVG beserta MIME, dan pemeriksaan aset saat deploy.
- Classic, database, API dan alur pekerjaan tidak berubah.

## 0.20.6 — 2026-12-19

- New: 58 ikon SVG orisinal Soft 3D Gradient, warna AINET/IMAS, mode terang/gelap, termasuk menu, aksi, file, status, review, kalender, dan notifikasi.
- Ikon mengikuti CSP menggunakan aset SVG dan CSS eksternal; tidak mengubah handler, role, alur upload, database, API, maupun tampilan Classic.
- Katalog dan sumber ikon di `public/new/icons/`; aset terang/gelap dapat dibangun ulang dari sumber.

## 0.20.5 — 2026-12-09

- New: tambah beberapa foto/video Raw Footage secara bertahap dengan daftar file, hapus sebelum upload, jumlah dan ukuran total.
- Metadata bersama, tiap file menjadi aset Raw Footage terpisah melalui API lama; upload berurutan dengan status masing-masing file.
- File yang sudah berhasil tidak diunggah ulang saat melanjutkan antrean; kegagalan jaringan yang tidak pasti memerlukan pemeriksaan galeri.
- Classic, database, hak akses dan storage tetap sama.

## 0.20.4 — 2026-12-04

- New: memperbaiki nama Brand yang tidak terlihat pada tabel Konten, kartu Pekerjaan dan daftar mobile.
- Gunakan CSS eksternal dan label dengan fallback nama/kode master brand; tidak mengubah kebijakan CSP, database atau Classic.
- Mencakup fitur Waktu Tayang Bersama dari 0.20.3.

## 0.20.3 — 2026-12-04

- New: form waktu tayang bersama pada pembuatan jadwal dan tambah channel, satu tanggal/jam dapat diterapkan ke seluruh platform yang tersedia.
- Jadwal per platform tetap dapat diubah secara individual; pemilihan channel, petugas upload dan jadwal tersimpan tidak diubah.
- Menggunakan handler dan API penjadwalan yang sudah ada tanpa migrasi database.

## 0.20.2 — 2026-12-04

- New: pilihan keputusan review berupa tiga kartu seragam dengan ikon, teks rata kiri, dan radio kecil di kanan.
- New: memperbaiki ukuran checkbox/radio, pembungkusan nama file, dan tombol modal pada layar mobile.
- Mempertahankan input, nilai keputusan, validasi dan handler review Classic; tidak mengubah database atau workflow.

## 0.20.1 — 2026-12-04

- New: tab Pekerjaan berdasarkan role dengan jumlah penuh dari backend dan pagination.
- New: daftar Konten berbentuk tabel Classic di desktop, baris ringkas di mobile, tab status, filter brand/channel/cari dan pengurutan.
- Tab tetap terlihat di bawah header, filter dipertahankan selama sesi halaman; daftar diperbarui ketika modal ditutup.
- Tidak mengubah workflow, data, hak akses atau frontend Classic.

## 0.20.0 — 2026-12-04

- Menambahkan pilihan Classic dan New saat login AXINDO ID; akun lokal tetap Classic.
- New menyediakan navigasi mobile-first, pekerjaan per role, kartu konten, filter, dan tab detail.
- Menggunakan backend, session, database dan penyimpanan media yang sama. Tidak menambah migrasi database.
- Menambahkan script rollout dengan prebuild, backup database, health check, dan rollback image.

## 0.19.0 — 2026-11-30

- Memisahkan kolom dan filter Brand/Channel serta mendukung pencarian dan pengurutan berdasarkan brand.
- Mengganti Dashboard dengan halaman kerja awal sesuai role.
- Koordinator dapat menugaskan produksi kepada Vendor atau Asisten Koordinator, dengan review tetap pada Koordinator.
- Petugas Upload mengonfirmasi waktu tayang per channel tanpa mengunggah bukti; riwayat lama tetap tersedia.
- Koordinator dan Super Admin dapat mengatur warna kalender bersama untuk masing-masing status.

## 0.18.0 — 2026-11-25

- Membatasi Media Library dan Raw Footage menjadi 24 kartu per halaman tanpa mengubah filter atau alur pemilihan referensi.
- Mengganti pemutar video di kartu dengan thumbnail WebP kecil yang dibuat satu per satu saat dibutuhkan. Video asli tetap bisa diputar dari preview.
- Menggunakan ikon jika thumbnail belum siap atau format file tidak didukung, tanpa harus mengunggah ulang file lama.

## 0.17.0 — 2026-10-16

- Menambahkan thumbnail visual pada setiap kartu Media Library.
- Memprioritaskan Cover Media Sosial sebagai thumbnail, lalu foto utama atau cuplikan video.
- Mempertahankan ikon jenis file sebagai fallback untuk dokumen atau media yang tidak dapat dimuat.
- Membuka preview gambar, video, audio, atau PDF langsung ketika thumbnail diklik.
- Menampilkan gambar vertikal secara utuh dan tetap responsif pada tampilan desktop maupun seluler.

## 0.16.0 — 2026-10-10

- Menambahkan relay event penting Media Hub ke Pusat Notifikasi AXINDO Access untuk akun internal yang memiliki subject OIDC.
- Meneruskan hasil Vendor siap direview, pengiriman revisi, tugas/perubahan jadwal upload, dan konten siap tayang.
- Menambahkan outbox SQLite idempoten dengan retry bertahap agar event tidak hilang ketika Access Manager atau jaringan internal sementara tidak tersedia.
- Mempertahankan inbox Media Hub sebagai sumber utama dan melewati akun Vendor Login Personal yang tidak memiliki subject AXINDO ID.
- Menambahkan environment token server-to-server serta health flag `accessNotifications`.
- Membuat proses build Docker lebih tahan gangguan DNS npm melalui cache BuildKit, `prefer-offline`, retry, dan jaringan host saat build.
- Memperbarui dependency proxy, upload, dan jaringan ke versi tanpa advisory audit.

## 0.15.0 — 2026-10-10

- Koordinator dapat memperbarui Caption, Hashtag, dan Note (Catatan) pada tahap review konten sederhana.
- Koordinator dapat menambahkan lampiran review tanpa mengganti file hasil produksi utama.
- Koordinator memilih file final melalui checklist sebelum menyetujui atau meneruskan konten kepada Direksi.
- Direksi dan Petugas Upload hanya menerima file yang dipilih sebagai final.
- Pilihan file final dikosongkan ketika revisi baru dikirim dan file lama dibatasi dari Petugas Upload.

## 0.14.0 — 2026-10-09

- Menambahkan satu tombol **Tindak Lanjut Review** pada akun Koordinator untuk hasil produksi konten sederhana.
- Menampilkan pilihan Setujui sebagai Final, Teruskan ke Direksi, atau Minta Revisi di dalam satu dialog.
- Mengizinkan keputusan dari akun yang sudah terautentikasi tanpa memasukkan PIN; link approval dan PIN tetap tersedia sebagai alternatif.
- Menonaktifkan link review Koordinator secara otomatis setelah keputusan dibuat dari akun.
- Mewajibkan catatan untuk permintaan revisi serta tetap mencatat pelaku, waktu, keputusan, dan tujuan Direksi pada audit log.
- Mendukung Asisten Koordinator yang memiliki delegasi review Vendor untuk menggunakan alur keputusan yang sama pada hasil Vendor.

## 0.13.0 — 2026-10-08

- Menambahkan Cover Media Sosial opsional (JPG/PNG/WebP, maksimal 5 MB) sebagai file pendamping terpisah untuk konten final.
- Menampilkan cover pada link approval Koordinator/Direksi, detail konten, tugas Petugas Upload, dan Media Library, lengkap dengan tombol unduh terpisah.
- Memungkinkan pengelola Media Library menambah atau mengganti cover tanpa mengganti file utama.
- Menambahkan Edit Tugas untuk Koordinator penanggung jawab dan Super Admin, dengan pembatasan kolom sebelum dan setelah hasil produksi dikirim.
- Mengirim notifikasi perubahan tugas kepada Vendor atau pembuat internal serta mencatat perubahan di Audit Log.
- Memberikan warna status yang berbeda pada Kalender Konten dan menambahkan legenda status, termasuk tampilan titik status pada perangkat seluler.

## 0.12.3 — 2026-10-08

- Menambahkan tombol Hapus Permanen pada detail aset Media Library khusus Super Admin.
- Menghapus seluruh versi file dan kaitan aset ketika aset Media Library dihapus.
- Mempertahankan konten sumber serta riwayat produksinya agar tidak ikut terhapus.
- Mencatat penghapusan permanen aset pada Audit Log.

## 0.12.2 — 2026-10-08

- Menampilkan link approval Koordinator kepada Vendor setelah Vendor mengunggah hasil final dari tugas yang diberikan Koordinator.
- Menambahkan tombol Salin Link Approval pada detail tugas Vendor agar link dapat langsung diteruskan kepada Koordinator.
- Tetap membatasi pembatalan dan penerbitan ulang link kepada pemilik tugas, Koordinator terkait, atau Super Admin.

## 0.12.1 — 2026-10-08

- Menambahkan tombol Buat Tugas Vendor pada menu Konten untuk Koordinator dan Super Admin.
- Menyederhanakan form tugas menjadi judul, brand, Vendor, instruksi singkat, deadline opsional, serta link atau file referensi.
- Memungkinkan Vendor langsung mengunggah hasil final berupa video, foto, desain, atau dokumen tanpa tahapan produksi lama.
- Membuat link review Koordinator secara otomatis setelah hasil Vendor dikirim, lengkap dengan preview file, keterangannya, dan keputusan menggunakan PIN.
- Memungkinkan Vendor mengirim versi revisi dan otomatis memasukkan hasil yang disetujui ke Media Library.

## 0.12.0 — 2026-10-08

- Menyatukan produksi internal dan Vendor ke alur sederhana: Upload Konten → Review Koordinator → Revisi atau Disetujui → Media Library.
- Mengganti menu Video Instan dengan satu menu Konten untuk upload, pencarian, filter status, review, dan riwayat.
- Memungkinkan Asisten Koordinator, Koordinator, Super Admin, dan Vendor mengunggah hasil jadi berupa video, foto, desain, atau dokumen.
- Mengurangi kolom wajib menjadi judul, brand, jenis konten, Koordinator, dan file final; channel, caption, hashtag, CTA, jadwal, serta Petugas Upload dapat dilengkapi bila diperlukan.
- Menampilkan sumber Produksi Internal atau Produksi Vendor pada detail dan halaman review Koordinator.
- Mempertahankan review melalui link dan PIN Koordinator, termasuk pilihan minta revisi, setujui, atau teruskan ke Direksi.
- Membuat aset Media Library otomatis saat konten sederhana disetujui oleh Koordinator atau Direksi, tanpa tombol tambahan.
- Menjaga seluruh data dan endpoint workflow lama agar riwayat sebelumnya tetap dapat dibuka.

## 0.11.1 — 2026-10-01

- Menampilkan video Video Instan langsung saat link approval Koordinator dibuka, lengkap dengan kontrol putar dan layar penuh.
- Menampilkan nomor konten, brand, channel, rencana tayang, pengunggah, tanggal kirim, versi file, caption, hashtag, dan CTA pada halaman approval.
- Memindahkan input PIN Koordinator ke formulir keputusan sehingga PIN berfungsi sebagai pengesahan Setujui, Minta Revisi, atau Teruskan ke Direksi.
- Tetap membatasi keputusan maksimal lima kegagalan PIN serta menutup link setelah keputusan, pembatalan, atau penerbitan ulang.

## 0.11.0 — 2026-10-01

- Memberikan izin kepada Asisten Koordinator untuk mengunggah foto dan video Raw Footage serta mengubah metadata unggahannya sendiri.
- Tetap membatasi arsip, aktivasi ulang, perubahan footage pengguna lain, dan penghapusan sesuai kewenangan Koordinator atau Super Admin.
- Membuat link approval Koordinator secara otomatis untuk setiap Video Instan dan revisinya.
- Memungkinkan Koordinator membuka link tanpa menavigasi aplikasi, melakukan preview video termasuk layar penuh, lalu memasukkan PIN pribadi 8 digit.
- Menambahkan keputusan Setujui, Minta Revisi dengan catatan wajib, atau Teruskan ke Direksi dari halaman link approval.
- Mengunci link setelah lima kegagalan PIN, keputusan, pembatalan, penggantian file, atau penerbitan link baru serta mencatat seluruh aktivitas pada Audit Log.
- Memungkinkan Asisten, Koordinator terkait, dan Super Admin menyalin, membatalkan, atau menerbitkan ulang link sesuai konteks Video Instan.

## 0.10.0 — 2026-09-30

- Menambahkan role Asisten Koordinator dan pemetaan grup AXINDO ID terkait.
- Menambahkan menu Video Instan untuk mengunggah video internal langsung ke review Koordinator tanpa tahap permintaan, brief, atau produksi.
- Menyimpan setiap revisi Video Instan sebagai versi baru dan melarang Asisten menyetujui unggahannya sendiri.
- Memungkinkan Koordinator menyetujui langsung, meminta revisi, atau meneruskan Video Instan kepada Direksi sebelum penjadwalan.
- Memungkinkan Asisten Koordinator dipilih sebagai Petugas Upload per platform.
- Menambahkan delegasi granular dan dapat dicabut untuk pembuatan permintaan konten serta review proses Vendor, lengkap dengan Audit Log.
- Menambahkan migrasi aman untuk memperluas role SQLite lama tanpa kehilangan akun maupun relasi data.

## 0.9.0 — 2026-09-30

- Menambahkan menu Raw Footage yang terpisah dari Media Library untuk menyimpan foto dan video mentah.
- Menambahkan kategori, brand, tanggal pengambilan, lokasi, tag, deskripsi, pencarian, filter, galeri thumbnail, dan preview layar penuh.
- Memungkinkan Super Admin dan Koordinator mengunggah, mengedit, mengarsipkan, dan memilih Raw Footage untuk Brief Produksi.
- Membatasi Vendor agar hanya dapat melihat dan mengunduh footage yang ditautkan ke tugasnya.
- Memberikan akses lihat kepada Direksi serta membatasi penghapusan permanen hanya untuk Super Admin.
- Memperjelas Media Library sebagai penyimpanan aset final dan materi resmi siap digunakan.

## 0.8.2 — 2026-09-29

- Memperbaiki urutan migrasi database lama agar kolom Sampah dibuat sebelum indeksnya sehingga container dapat berjalan setelah pembaruan.

## 0.8.1 — 2026-09-29

- Menambahkan tindakan hapus pada Ringkasan Progres untuk Super Admin dan Direksi dengan alasan wajib.
- Memindahkan data yang dihapus ke Sampah sehingga tidak tampil pada daftar aktif, kalender, tautan publik, dan laporan.
- Memungkinkan Super Admin dan Direksi memulihkan data beserta seluruh riwayat dan lampirannya.
- Membatasi penghapusan permanen untuk Super Admin setelah masa retensi 30 hari.
- Mencatat pemindahan, pemulihan, dan penghapusan permanen pada Audit Log.

## 0.8.0 — 2026-09-25

- Mengubah Kalender Konten menjadi kalender bulanan dengan navigasi bulan, indikator hari ini, dan agenda tanggal terpilih.
- Menyederhanakan kalender pada layar mobile menjadi indikator jadwal per tanggal serta daftar agenda yang mudah dibaca.
- Menambahkan preview gambar dan PDF langsung di dalam aplikasi.
- Menambahkan player video dan audio tanpa berpindah tab, termasuk kontrol layar penuh untuk video.
- Mempertahankan tombol unduh sebagai tindakan tambahan dan dukungan streaming video agar durasi dapat digeser.

## 0.7.1 — 2026-09-24

- Memperjelas setiap judul materi dengan header, garis aksen, dan jarak yang konsisten.
- Memperkecil tipografi isi agar judul dan materi lebih mudah dibedakan.
- Menampilkan usulan Vendor yang masih menunggu sebagai kartu review khusus.
- Merapikan usulan yang sudah diterima atau ditolak ke dalam bagian Riwayat Usulan yang dapat dibuka saat diperlukan.
- Menyederhanakan label atribusi menjadi Diedit oleh [nama vendor].

## 0.7.0 — 2026-09-24

- Menyederhanakan alur menjadi lima tahap utama: Brief & Diskusi, Produksi, Review Hasil, Approval Direksi opsional, serta Jadwal & Tayang.
- Menghapus tombol Brief Siap dan Pra-Produksi dari alur pengguna; Koordinator kini memakai satu tombol Setujui Brief & Mulai Produksi.
- Mengganti checklist izin edit per kolom dengan satu pilihan Izinkan Vendor membantu menyusun brief.
- Menempatkan kolom Usulan Vendor langsung di bawah Brief, Deskripsi, Caption, Hashtag, dan Call to Action.
- Menempatkan keputusan Terima/Tolak Koordinator pada materi yang sama, lengkap dengan status dan riwayat usulan.
- Menambahkan upload lampiran Brief langsung pada detail konten untuk Vendor yang diizinkan.
- Mengunci materi setelah Produksi dimulai; perubahan berikutnya hanya dibuka pada tahap Revisi.
- Mempertahankan status lama sebagai kompatibilitas database, tetapi menampilkannya sebagai Brief & Diskusi.

## 0.6.0 — 2026-09-24

- Menambahkan alur usulan konten yang seluruh ide dan brief awalnya dibuat oleh Vendor.
- Vendor dapat menyimpan draft, memilih Koordinator reviewer, mengisi materi lengkap, serta mengunggah gambar, video, dan PDF referensi.
- Koordinator dapat menyetujui brief, meminta revisi dengan catatan wajib, atau menolak usulan tanpa mengubah materi milik Vendor.
- Mengunci brief Vendor selama menunggu review dan memulai produksi Vendor secara otomatis setelah brief disetujui.
- Menyimpan snapshot setiap versi brief beserta lampiran, pengirim, keputusan, reviewer, catatan, dan waktu review.
- Menambahkan status khusus Draft Usulan, Menunggu Review Brief, Revisi Brief, dan Usulan Ditolak pada daftar serta detail konten.
- Mempertahankan alur permintaan oleh Koordinator dan pilihan Produksi Internal sebagai alur terpisah.

## 0.5.0 — 2026-09-18

- Menambahkan pilihan metode **Produksi Vendor** atau **Produksi Internal oleh Koordinator** pada permintaan konten.
- Produksi Internal melewati Pra-Produksi Vendor dan langsung masuk dari Brief Siap ke Produksi Internal.
- Koordinator dapat mengunggah hasil final, menyelesaikan produksi internal, lalu menyetujui langsung atau mengirimkannya ke Direksi.
- Menyembunyikan penugasan serta akses edit Vendor untuk konten Internal dan mencegah konten tersebut terlihat oleh akun Vendor.
- Mengunci perubahan metode setelah produksi dimulai serta mencatat metode dan aktivitas internal pada workflow dan audit.
- Menambahkan ringkasan produksi Internal dan Vendor pada Laporan & Performa.

## 0.4.4 — 2026-09-18

- Menambahkan dua pilihan keluar: hanya dari Media Hub atau sekaligus dari AXINDO Access.
- Menampilkan tombol keluar yang tetap mudah dijangkau pada mode mobile.
- Mengarahkan logout terpusat melalui endpoint aman AXINDO Access dengan `return_to` yang tervalidasi.

## 0.4.3 — 2026-09-17

- Mengizinkan Koordinator menambahkan channel upload baru setelah jadwal awal dikirim.
- Mengizinkan channel/platform pada jadwal yang belum tayang untuk diubah bersama waktu dan Petugas Upload.
- Mencegah duplikasi jadwal untuk channel yang sama dan mengunci perpindahan channel setelah tayang.
- Menyelaraskan daftar channel konten, notifikasi petugas, workflow, dan audit setelah channel jadwal berubah.

## 0.4.2 — 2026-09-17

- Menambahkan tombol **Edit Jadwal** per platform untuk Koordinator dan Super Admin.
- Mengizinkan perubahan waktu tayang dan Petugas Upload selama jadwal belum dipublikasikan.
- Mengunci jadwal yang sudah tayang agar riwayat publikasi tetap konsisten.
- Memberi notifikasi kepada petugas lama dan baru saat tugas dialihkan serta mencatat perubahan dalam workflow dan audit log.

## 0.4.1 — 2026-09-17

- Memindahkan kepemilikan PIN approval 8 digit sepenuhnya ke akun Direksi; PIN disimpan dengan hash dan tidak pernah ditampilkan kepada Koordinator.
- Menambahkan pengaturan PIN approval pada menu Profil Direksi, termasuk penggantian PIN dan pembukaan kembali batas percobaan.
- Menambahkan tombol **Salin Link** di samping tombol pembatalan approval tanpa menyalin PIN.
- Mengenkripsi token link approval yang perlu ditampilkan kembali kepada Koordinator.
- Membatalkan link approval aktif dari versi lama saat migrasi agar PIN lama yang pernah terlihat tidak dapat digunakan kembali.
- Menambahkan hingga 10 URL referensi serta upload banyak file gambar, video, atau PDF pada form permintaan konten.
- Menampilkan link dan lampiran referensi pada detail konten untuk alur kerja Koordinator–Vendor.
- Menambahkan checklist Koordinator untuk akses edit Vendor per kolom: Brief, Deskripsi, Caption, Hashtag, Call to Action, dan upload lampiran Brief.
- Perubahan Vendor diproses sebagai usulan tambahan sehingga tulisan Koordinator tidak dapat dihapus; Koordinator dapat menerima atau menolak setiap usulan.
- Menampilkan atribusi **Diedit oleh Vendor** beserta nama vendor pada materi yang usulannya diterima.

## 0.4.0 — 2026-09-16

- Menyederhanakan role operasional menjadi Super Admin, Koordinator Media, Vendor, Direksi, dan Petugas Upload.
- Koordinator menggantikan tahap Reviewer serta memegang keputusan lanjut produksi dan review hasil akhir.
- Menambahkan diskusi Koordinator–Vendor per fase: Brief, Pra-Produksi, dan Hasil Produksi.
- Menambahkan upload besar bertahap dengan progres, pembatalan, resume protokol, versioning, dan checksum.
- Menambahkan link Ringkasan Materi berbasis snapshot yang terbuka selama 12 jam dan dapat dicabut.
- Menambahkan approval Direksi untuk satu Direksi terpilih melalui link tanpa kedaluwarsa dan PIN 8 digit.
- Approval mendukung pratinjau gambar, PDF, video/audio streaming; file Office dan arsip diunduh.
- Menambahkan keputusan revisi/approval Direksi, pembatalan link, batas percobaan PIN, audit, dan invalidasi saat file berubah.
- Menambahkan jadwal serta bukti tayang terpisah per platform dan petugas upload.
- Menyempurnakan antarmuka mobile/PWA ala aplikasi Android untuk diskusi, upload, approval, dan publikasi.

## 0.3.6 — 2026-09-16

- Tambahkan tombol **Edit Deskripsi** untuk vendor pada tugas yang sedang berstatus Produksi.
- Batasi perubahan vendor hanya pada deskripsi tugas miliknya; brief Koordinator dan data lainnya tetap terkunci.
- Tampilkan Brief Produksi dan Deskripsi Produksi sebagai dua informasi terpisah pada detail konten.
- Catat perubahan deskripsi vendor pada audit log.

## 0.3.5 — 2026-09-12

- Sembunyikan form ubah password bagi pengguna yang masuk melalui AXINDO Access maupun OIDC langsung.
- Tampilkan sumber akun `ACCESS` sebagai AXINDO ID pada profil dan administrasi pengguna.
- Cegah Super Admin mengubah password atau role akun AXINDO ID yang dibuat melalui handoff AXINDO Access.

## 0.3.4 — 2026-09-12

- Tambahkan penyelesaian handoff melalui URL fragment bila Safari iPhone memutus `window.opener`.
- Simpan PKCE verifier hanya di `sessionStorage` dan hapus segera setelah pertukaran kode selesai.
- Periksa sesi Media Hub sebelum menyatakan popup yang tertutup sebagai kegagalan.

## 0.3.3 — 2026-09-12

- Cegah monitor popup membatalkan pertukaran kode login yang sedang diproses backend.
- Tambahkan toleransi 1,5 detik sebelum popup yang benar-benar ditutup pengguna dinyatakan gagal.
- Gunakan versi aset baru agar browser tidak mempertahankan logika monitor lama.

## 0.3.2 — 2026-09-12

- Mengarahkan popup login ke endpoint khusus `/handoff` milik AXINDO Access.
- Mempertahankan hubungan popup lintas subdomain agar kode login dapat dikirim kembali ke Media Hub.
- Membuat URL aset versi baru agar browser tidak memakai JavaScript login lama dari cache.

## 0.3.1 — 2026-09-12

- Membuka halaman web AXINDO Access di popup, bukan endpoint redirect Authentik.
- Menggunakan sesi Access yang sudah aktif sehingga pengguna tidak perlu login ulang di Media Hub.
- Menukar kode satu kali berbasis PKCE melalui backend dan memverifikasi origin, jendela popup, kanal, audience, serta role.
- Membuat sesi Media Hub dengan sumber `ACCESS` agar logout tidak mengarahkan browser ke Authentik.
- Menambahkan jalur internal Docker menuju Access Manager untuk menghindari ketergantungan pada DNS publik.

## 0.3.0 — 2026-09-12

- Mengubah login utama menjadi popup melalui AXINDO Access pada `akses.axindo.my.id`.
- Menambahkan handoff OIDC dua tahap dalam satu popup dengan verifikasi origin dan token kanal acak.
- Menutup popup otomatis setelah sesi Media Hub berhasil dibuat dan memuat dashboard tanpa refresh manual.
- Menambahkan tampilan penyelesaian popup untuk status berhasil atau gagal.
- Menambahkan mode mobile bergaya aplikasi Android dengan app bar, navigasi bawah sesuai role, bottom sheet, safe-area, serta target sentuh yang lebih nyaman.
- Menambahkan manifest PWA dan ikon aplikasi Media Hub.
- Menambahkan migrasi database untuk menyimpan mode dan kanal percobaan login popup.

## 0.2.2 — 2026-09-11

- Menambahkan manifest publik `/.well-known/axindo-access.json` untuk AXINDO Access Manager.
- Role AXINDO ID dan role Personal dipisahkan secara eksplisit pada manifest.
- Daftar role Media Hub kini dapat disinkronkan otomatis oleh panel akses pusat.

## 0.2.1 — 2026-09-11

- Mengganti istilah login lokal darurat menjadi **Login Personal**.
- Mengizinkan Login Personal hanya untuk akun lokal Super Admin dan Vendor saat AXINDO ID aktif.
- Mengizinkan Super Admin membuat akun Vendor beserta username, password, dan pasangan data vendornya.
- Pengguna internal selain Super Admin tetap wajib masuk melalui AXINDO ID.

## 0.2.0 — 2026-09-10

- Menambahkan Single Sign-On AXINDO ID melalui Authentik OIDC.
- Menggunakan Authorization Code Flow dengan PKCE, state, nonce, dan discovery issuer.
- Menambahkan provisioning serta sinkronisasi akun berdasarkan identitas `issuer + subject`.
- Memetakan grup Authentik ke tujuh role Media Hub dan menolak akun tanpa grup yang sesuai.
- Membatasi login lokal untuk Super Admin darurat saat OIDC aktif.
- Menambahkan tampilan login AXINDO ID, sumber akun, waktu sinkronisasi, dan profil SSO.
- Memindahkan target deployment dari CasaOS ke Docker Compose pada Ubuntu Server.
- Menambahkan installer konfigurasi OIDC interaktif yang tidak menampilkan Client Secret.
- Memperbarui Multer ke 2.3.0 untuk menutup kerentanan DoS pada pemrosesan multipart.

## 0.1.2 — 2026-09-07

- Menyamakan konfigurasi keamanan aset statis dengan aplikasi CasaOS AXINDO lainnya.
- Menonaktifkan pemaksaan HTTPS pada CSS dan JavaScript untuk akses IP lokal.
- Mengganti tag image dan versi aset agar Docker serta browser tidak memakai cache lama.

## 0.1.1 — 2026-09-07

- Port eksternal bawaan CasaOS dipindahkan ke 8095.
- Memperbaiki CSS dan JavaScript yang tidak termuat saat aplikasi dibuka melalui HTTP lokal.

## 0.1.0 — 2026-09-07

- Fondasi aplikasi AXINDO Media Hub untuk Docker/CasaOS.
- Workflow konten end-to-end dengan tujuh role.
- Media Library bersama dan versioning aset.
- Upload draft, review, approval, jadwal, bukti tayang, dan metrik.
- Dashboard, pipeline, kalender, vendor, laporan, notifikasi, audit, pengguna, pengaturan, dan backup.
- UI responsif AINET/IMAS dengan dark mode.
- Pengujian unit dan integrasi lintas role.
