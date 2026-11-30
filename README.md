# AXINDO Media Hub

AXINDO Media Hub adalah aplikasi internal PT Axindo Infinitas Network untuk menyimpan, mereview, menjadwalkan, dan mempublikasikan konten AINET serta IMAS. Aplikasi berjalan mandiri di server Ubuntu menggunakan Docker Compose, database SQLite, dan penyimpanan berkas lokal server.

Versi: **0.19.0 — Penugasan Internal & Kalender**

## Fitur yang sudah berfungsi

- Alur utama disederhanakan menjadi Upload Konten Jadi → Review Koordinator → Revisi atau Disetujui → Media Library.
- Koordinator dapat membuat tugas Vendor hanya dengan judul, brand, Vendor, instruksi singkat, deadline opsional, dan referensi; Vendor kemudian langsung mengunggah hasil final.
- Enam role operasional: Super Admin, Koordinator Media, Asisten Koordinator, Vendor/Kreator, Direksi, dan Petugas Upload.
- Produksi Internal dan Produksi Vendor menggunakan formulir yang sama; pembeda hanya sumber serta pengguna yang mengunggah.
- Hasil jadi dapat berupa video, foto, desain, atau dokumen. Channel, caption, hashtag, CTA, jadwal, dan Petugas Upload bersifat opsional.
- Link review otomatis dibuat untuk Koordinator; file dan keterangannya langsung terlihat tanpa login, sedangkan keputusan disahkan menggunakan PIN pribadi 8 digit.
- Koordinator dapat memakai satu tombol **Tindak Lanjut Review** di dalam akun untuk menyetujui hasil sebagai final, meminta revisi, atau meneruskan hasil kepada Direksi tanpa PIN; link dan PIN tetap tersedia sebagai alternatif.
- Saat review alur sederhana, Koordinator dapat mengubah Caption, Hashtag, dan Note (Catatan), serta menambahkan lampiran review.
- Koordinator memilih file final melalui checklist; Direksi dan Petugas Upload hanya menerima file yang dipilih tersebut.
- Konten yang disetujui otomatis menjadi aset final di Media Library tanpa tindakan tambahan.
- Koordinator dapat memberi atau mencabut delegasi Asisten untuk membuat permintaan konten dan mereview proses Vendor; Asisten tidak dapat menyetujui unggahannya sendiri.
- Vendor hanya melihat konten yang ditugaskan kepada vendornya dan tidak menyimpan kredensial media sosial.
- Vendor dapat mengajukan seluruh ide konten, memilih Koordinator, melengkapi brief, caption, CTA, channel, link, serta lampiran sebelum produksi.
- Koordinator yang dipilih dapat menyetujui brief Vendor, meminta revisi dengan catatan, atau menolak; produksi Vendor baru dimulai setelah brief disetujui.
- Setiap pengiriman ulang brief disimpan sebagai versi snapshot sehingga isi dan keputusan sebelumnya tetap dapat ditelusuri.
- Konten Internal melewati penugasan Vendor; Koordinator mengunggah hasil sendiri lalu dapat menyetujui langsung atau mengirimkannya ke Direksi.
- Alur kerja disederhanakan menjadi Brief & Diskusi → Produksi → Review Hasil → Approval opsional → Jadwal & Tayang.
- Vendor yang diizinkan dapat mengirim usulan langsung di bawah Brief, Deskripsi, Caption, Hashtag, dan CTA; Koordinator menerima atau menolaknya pada bagian yang sama.
- Satu pilihan **Izinkan Vendor membantu menyusun brief** menggantikan checklist akses per kolom.
- Lampiran Brief dapat diunggah Vendor langsung dari detail konten sebelum produksi dimulai atau ketika revisi.
- Permintaan konten mendukung referensi berupa URL sosial media/web dan banyak lampiran gambar, video, atau PDF.
- Koordinator mengatur akses edit Vendor per kolom melalui checklist; edit Vendor bersifat usulan tambahan, tidak dapat menghapus materi Koordinator, dan harus diterima sebelum aktif.
- Materi hasil usulan yang diterima menampilkan atribusi nama Vendor dan seluruh keputusan tersimpan di audit.
- Upload besar bertahap dengan progres, pembatalan, resume protokol, versioning, dan checksum; upload tidak mengubah status otomatis.
- Koordinator dapat menyetujui langsung atau memilih satu Direksi dan file final tertentu untuk approval melalui link; PIN pribadi dibuat dan hanya diketahui oleh Direksi.
- Link approval Direksi tidak kedaluwarsa, dapat dicabut Koordinator, dibatasi lima percobaan PIN, dan tertutup setelah keputusan atau perubahan file.
- Link Ringkasan Materi berupa snapshot read-only, dapat dibuka tanpa login selama 12 jam, dan hanya memuat lampiran terpilih.
- Jadwal publikasi dan bukti tayang terpisah per platform serta petugas upload; Koordinator dapat menambah channel serta mengubah channel, waktu, atau petugas selama jadwal belum tayang.
- Pencatatan reach, impressions, engagement, leads/PSB, anggaran, dan biaya per lead.
- Raw Footage terpisah untuk foto/video mentah, lengkap dengan kategori, brand, tanggal pengambilan, lokasi, tag, galeri preview, dan layar penuh; Asisten dapat mengunggah serta mengubah metadata footage miliknya sendiri.
- Koordinator dapat memilih Raw Footage untuk Brief Produksi; Vendor hanya dapat membuka footage yang ditautkan ke tugasnya.
- Media Library bersama untuk logo, brosur, template, foto/video final, materi kampanye, dan arsip.
- Media Library dan Raw Footage menampilkan 24 kartu per halaman. Kartu menggunakan gambar WebP kecil (cover diprioritaskan) dan tidak memuat video asli. FFmpeg di image Docker membuat thumbnail satu per satu saat dibutuhkan; file lama yang belum siap tetap bisa dibuka lewat ikon.
- Media Library memiliki versi aktif, tanggal berlaku, tanggal kedaluwarsa, checksum, pemilik, serta status.
- Seluruh user termasuk vendor dapat membaca/mengunduh aset aktif; aset kedaluwarsa atau diarsipkan dikunci untuk non-pengelola.
- Workflow lama tetap tersedia untuk membuka dan melanjutkan data historis yang sudah ada.
- Notifikasi dalam aplikasi untuk tugas, draft, revisi, approval, jadwal, dan publikasi.
- Event penting untuk akun AXINDO ID dapat diteruskan ke Pusat Notifikasi Access dan Web Push Android/iPhone melalui antrean retry lokal.
- Audit log untuk login, perubahan data, status workflow, versi berkas, publikasi, pengguna, pengaturan, dan backup.
- Branding aplikasi, warna AINET/IMAS, logo perusahaan, dark mode, serta tampilan responsif desktop/mobile.
- Backup database manual dari UI dan backup lengkap volume melalui script server.
- SSO pengguna melalui AXINDO Access; Authentik tetap menjadi backend AXINDO ID dan grup, dengan Authorization Code Flow, PKCE, state, dan nonce.
- Login dibuka sebagai popup halaman `akses.axindo.my.id`; sesi Access yang masih aktif langsung dipakai dan popup tertutup otomatis.
- Tombol keluar menawarkan dua pilihan: hanya keluar dari Media Hub atau sekaligus mengakhiri sesi AXINDO Access.
- Akun operasional dibuat serta diperbarui otomatis dari klaim OIDC; role mengikuti grup Authentik.
- Login Personal dibatasi untuk akun lokal Super Admin dan Vendor saat OIDC aktif; pengguna internal lainnya wajib memakai AXINDO ID.
- Mode mobile bergaya aplikasi Android dengan app bar, navigasi bawah berbasis role, bottom sheet, tombol sentuh, safe-area, dan dukungan instalasi PWA.

## Pembagian menu

| Role | Menu utama |
|---|---|
| Super Admin | Dashboard, Konten, Menunggu Review, Kalender, Sampah, Raw Footage, Media Library, Vendor, Laporan, Pengguna, Audit, Pengaturan, Backup |
| Koordinator Media | Dashboard, Konten, Menunggu Review, Kalender, Raw Footage, Media Library, Vendor, Laporan |
| Asisten Koordinator | Dashboard, Konten, Kalender, Tugas Upload, Raw Footage, Media Library, serta Review Vendor bila didelegasikan |
| Vendor / Kreator | Dashboard, Konten Saya, Jadwal, Raw Footage tertaut, Media Library |
| Direksi | Approval Saya, Dashboard Executive, Kalender, Ringkasan Progres, Performa Konten, Raw Footage, Media Library |
| Petugas Upload | Dashboard, Konten Siap Tayang, Jadwal Upload, Riwayat Publikasi, Media Library |

## Instalasi di Ubuntu

Persyaratan: Ubuntu Server, Git, Docker Engine, dan Docker Compose Plugin. Jalankan sebagai `root` atau pengguna yang memiliki akses Docker:

```bash
git clone https://github.com/anggapraditya100111-a11y/ainet-media-hub.git /opt/axindo-media-hub
cd /opt/axindo-media-hub
chmod +x install.sh update.sh backup.sh configure-oidc.sh
./install.sh
```

Installer akan:

1. membuat `.env` dan secret keamanan;
2. membuat password awal Super Admin secara acak;
3. menyiapkan folder persisten database, upload, dan backup;
4. membangun container;
5. menjalankan aplikasi pada `http://IP-SERVER:8095`.

Simpan password yang ditampilkan installer, login menggunakan username `admin`, lalu ubah password dari menu **Profil & Password**.

## Lokasi data

| Data | Lokasi Ubuntu bawaan |
|---|---|
| Source dan `.env` | `/opt/axindo-media-hub` |
| Database SQLite | `/opt/axindo-media-hub/runtime/database` |
| Draft, aset, bukti, logo | `/opt/axindo-media-hub/runtime/uploads` |
| Backup | `BACKUP_ROOT` (bawaan `/opt/axindo-media-hub/runtime/backups`; produksi disarankan HDD seperti `/srv/storage/axindo-media-hub/backups`) |

Jangan menaruh `.env`, database, upload, atau backup di dalam Git.

## Update dari GitHub

```bash
cd /opt/axindo-media-hub
./update.sh
```

Script membuat backup database, menarik commit terbaru dengan fast-forward, membangun image baru, lalu memeriksa health endpoint.

## Backup

Backup database dapat dibuat melalui menu **Backup Data**. Untuk backup lengkap database dan seluruh berkas:

```bash
./backup.sh
```

Script backup lengkap membuat snapshot SQLite konsisten dengan `VACUUM INTO`, memvalidasinya dengan `PRAGMA quick_check`, lalu mengarsipkan snapshot database bersama seluruh folder upload. Media Hub tetap dapat berjalan selama proses ini. Lokasi backup diatur terpisah melalui `BACKUP_ROOT`, sehingga database aktif dapat tetap berada di SSD sementara backup ditempatkan di HDD. Contoh produksi: `BACKUP_ROOT=/srv/storage/axindo-media-hub/backups`. Backup otomatis/full yang lebih tua dari 30 hari dibersihkan; backup manual dari UI tidak ikut dihapus.

## AXINDO Access dan Authentik

Standar lengkap untuk menghubungkan aplikasi AXINDO baru tersedia di [Blueprint Integrasi Aplikasi dengan AXINDO Access](https://github.com/anggapraditya100111-a11y/axindo-access-manager/blob/main/docs/APP_SSO_INTEGRATION_BLUEPRINT.md). Gunakan panduan tersebut untuk manifest, handoff, PKCE, fallback Safari iPhone, deployment, pengujian, dan troubleshooting.

Provider Authentik harus memakai slug yang menghasilkan issuer berikut (ubah `.env` jika slug berbeda):

```text
https://sso.axindo.my.id/application/o/axindo-media-hub/
```

Setelah domain Media Hub dan AXINDO Access dapat dibuka dari browser pengguna, jalankan:

```bash
cd /opt/axindo-media-hub
./configure-oidc.sh
```

Script akan meminta URL Media Hub, URL AXINDO Access, Client ID, dan Client Secret. Input Client Secret disembunyikan, disimpan hanya di `.env` dengan permission `600`, dan tidak masuk Git. Script juga menampilkan Redirect URI yang harus sama persis dengan nilai pada Provider Authentik, misalnya:

```text
https://mediahub.axindo.my.id/api/auth/oidc/callback
```

Pastikan scope Provider mencakup `openid`, `profile`, dan `email`, serta klaim `groups`. Pemetaan grup bawaan:

| Grup Authentik | Role Media Hub |
|---|---|
| `AXINDO - MEDIA HUB - SUPER ADMIN` | Super Admin |
| `AXINDO - MEDIA HUB - KOORDINATOR` | Koordinator Media |
| `AXINDO - MEDIA HUB - ASISTEN KOORDINATOR` | Asisten Koordinator |
| `AXINDO - MEDIA HUB - VENDOR` | Vendor/Kreator |
| `AXINDO - MEDIA HUB - REVIEWER` | Koordinator Media (alias lama) |
| `AXINDO - MEDIA HUB - APPROVER` | Direksi (alias lama) |
| `AXINDO - MEDIA HUB - UPLOADER` | Petugas Upload |
| `AXINDO - MEDIA HUB - MANAGEMENT` | Direksi |
| `AXINDO - DIREKSI` | Direksi |

Jika nama grup berbeda, isi pemetaan satu baris di `.env`, misalnya:

```env
OIDC_ROLE_MAPPING_JSON={"Tim Media":"COORDINATOR","Vendor Konten":"VENDOR","Direksi":"MANAGEMENT"}
```

Pengguna tanpa grup yang dipetakan akan ditolak. Jika satu pengguna memiliki beberapa grup, sistem memilih role dengan prioritas paling tinggi. Akun OIDC tidak memiliki password lokal; password dan MFA dikelola melalui AXINDO ID. Login Personal menggunakan username dan password tersendiri dan hanya dapat digunakan oleh Super Admin serta Vendor.

Tombol login utama membuka halaman AXINDO Access di dalam popup. Jika pengguna sudah login di Access, tidak ada form login kedua. Access menerbitkan kode satu kali berumur 90 detik yang terikat pada origin Media Hub dan PKCE. Backend Media Hub menukar kode tersebut menjadi sesi lokal, lalu popup tertutup otomatis. Authentik tetap menjadi backend identitas dan grup, tetapi halaman Authentik tidak dibuka pada alur normal ini. Browser harus mengizinkan popup untuk domain Media Hub.

Komunikasi backend Media Hub ke Access menggunakan `ACCESS_PORTAL_INTERNAL_URL`. Docker Compose memakai `http://host.docker.internal:8096` secara bawaan agar pertukaran tidak bergantung pada DNS publik atau Cloudflare Tunnel.

### Pusat Notifikasi AXINDO

Media Hub v0.16.0 meneruskan event penting bagi pengguna internal ke Access Manager: hasil Vendor siap direview, revisi dikirim ulang, tugas upload, perubahan jadwal, dan konten siap tayang. Notifikasi lokal Media Hub tetap menjadi sumber utama dan tidak dihapus. Event pusat disimpan dahulu pada tabel outbox lalu dicoba ulang otomatis bila Access Manager sedang restart atau koneksi internal terganggu.

Konfigurasi paling aman dilakukan dari repository Access Manager setelah kedua aplikasi sudah di-update:

```bash
cd /opt/axindo-access-manager
sudo ./configure-notifications.sh
```

Script memasang token acak yang sama tanpa menampilkannya. Konfigurasi Media Hub yang dihasilkan:

```env
ACCESS_NOTIFICATION_ENABLED=true
ACCESS_NOTIFICATION_INTERNAL_URL=http://host.docker.internal:8096
ACCESS_NOTIFICATION_TOKEN=<secret bersama, jangan dikirim melalui chat>
```

Vendor dengan Login Personal tetap menerima notifikasi lokal Media Hub. Pengiriman pusat hanya berlaku bagi pengguna internal yang memiliki `oidc_subject` AXINDO ID, sehingga penerima dapat dicocokkan secara aman di Access Manager.

Untuk memberi akses kepada vendor, Super Admin membuka **Pengguna & Akses**, memilih **Tambah Login Personal**, mengisi username serta password awal, memilih role Vendor, lalu memasangkannya dengan data vendor. Sebelum dipasangkan, vendor dapat login tetapi belum melihat tugas produksi.

## Domain dan HTTPS

Untuk domain internal, arahkan reverse proxy ke port `8095`, aktifkan HTTPS, lalu ubah `.env`:

```env
TRUST_PROXY=true
COOKIE_SECURE=true
```

Terapkan perubahan dengan:

```bash
docker compose up -d
```

## Pengembangan lokal

Persyaratan: Node.js 22 atau lebih baru.

```bash
npm ci
cp .env.example .env
npm start
```

Untuk menampilkan data dan akun demo, set `SEED_DEMO=true`. Password semua akun demo adalah `Demo12345`.

| Username demo | Role |
|---|---|
| `koordinator` | Koordinator Media |
| `asisten` | Asisten Koordinator |
| `vendor` | Vendor / Kreator |
| `uploader` | Petugas Upload |
| `manajemen` | Direksi |

Data demo tidak aktif pada instalasi produksi bawaan.

## Verifikasi

```bash
npm run verify
```

Pengujian mencakup urutan workflow, penolakan lompatan status, password scrypt, hak akses vendor, alur konten lengkap lintas role, publikasi, metrik, Media Library, penguncian aset kedaluwarsa, dan proteksi menu admin.

## Keamanan

- Password Login Personal di-hash menggunakan `scrypt`, salt unik, dan pepper aplikasi.
- OIDC memakai Authorization Code Flow + PKCE, validasi state/nonce, issuer discovery, dan identitas stabil `issuer + subject`.
- Client Secret hanya dibaca dari `.env`; token OIDC tidak disimpan ke database atau audit log.
- Sesi disimpan sebagai hash, cookie `HttpOnly`, `SameSite=Strict`, dan dapat memakai `Secure` pada HTTPS.
- Login dibatasi sepuluh kegagalan per menit.
- Endpoint memeriksa izin di server; penyembunyian menu bukan satu-satunya pengamanan.
- Berkas hanya dapat dibuka melalui endpoint yang memeriksa sesi serta akses konten/aset.
- Tidak ada hard delete untuk konten yang disetujui atau sudah tayang.
- Aset lama tetap tersimpan sebagai versi historis.
- Security headers disediakan oleh Helmet dan request lintas situs ditolak.

## Roadmap

### Phase 2

- Notifikasi email/WhatsApp dan pengingat deadline terjadwal.
- Export laporan Excel/PDF.
- SLA lebih rinci per tahap dan vendor.
- Restore lengkap melalui UI dengan validasi serta rollback otomatis.

### Phase 3

- Integrasi Meta, TikTok, YouTube, WhatsApp, dan website.
- Scheduler/publisher berbasis API sesuai kebijakan platform.
- Penarikan metrik otomatis.
- Integrasi leads/PSB dengan sistem internal AXINDO.

## Lisensi

Proprietary — internal PT Axindo Infinitas Network. Seluruh hak dilindungi.
