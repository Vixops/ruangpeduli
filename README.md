# RuangPeduli – Aplikasi Pendataan Kondisi dan Dukungan Siswa
Tugas SMKN 8 Malang, XI RPL. Semua data adalah **dummy fiktif**.

## Instalasi di Laragon
1. Start **Laragon** (Apache/Nginx + MySQL), pastikan Node.js tersedia (Menu → Node.js).
2. Salin folder ini ke `C:\laragon\www\ruangpeduli`, buka **Terminal Laragon** di folder itu.
3. Import skema: `mysql -u root < skema.sql` (atau import `skema.sql` lewat HeidiSQL / phpMyAdmin).
4. `copy .env.example .env` (sesuaikan bila perlu), lalu `npm install`.
5. Isi data dummy: `npm run seed`
6. Jalankan: `npm start` → buka http://localhost:3000

> Debug tampilan tanpa server/MySQL: klik dua kali `preview-ui.html`.

## Fitur
- Login bcrypt (bcryptjs) + logout, session server (`express-session`)
- Siswa: isi/perbarui 1 pengajuan, opsi "tidak ingin menjawab", foto opsional (jpg/png ≤2MB, di folder `uploads/` non-publik), lihat status & pesan petugas
- Petugas: daftar, detail, ubah status/pesan/catatan internal, dashboard jumlah per status, ekspor Excel, audit log
- Semua query memakai placeholder `?`; `catatan_internal` tidak pernah dikirim ke siswa

## Akun dummy
| Role | Username | Password |
|---|---|---|
| petugas | petugas1 | petugas123 |
| siswa | siswa1 | siswa123 |
| siswa | siswa2 | siswa123 |

## Skenario pengujian
| # | Skenario | Langkah | Hasil yang diharapkan |
|---|---|---|---|
| 1 | Login gagal | Masuk dengan password salah | Pesan "Username atau password belum sesuai", tidak masuk |
| 2 | Form kosong | Login siswa, klik Simpan tanpa mengisi | Pesan validasi, data tidak tersimpan |
| 3 | Siswa buka halaman petugas | Login siswa1, buka `/petugas` | Halaman "Akses ditolak" (403) |
| 4 | Manipulasi ID | Login siswa2, buka `/foto/1` atau `/petugas/pengajuan/1` | 404 / 403, data siswa lain tidak terlihat |
| 5 | Catatan internal | Petugas isi catatan; login siswa1 | Siswa hanya melihat status & pesan, tanpa catatan internal |
| 6 | Tidak ingin menjawab | Pilih "Lebih baik tidak menjawab" di 3 pertanyaan sensitif | Formulir tetap tersimpan |
| 7 | Audit log | Login, lihat, ubah, ekspor sebagai petugas | Semua aksi muncul di Audit Log |# ruangpeduli
.
