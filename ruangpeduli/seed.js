// Mengisi akun & data DUMMY fiktif. Jalankan: npm run seed
const bcrypt = require('bcryptjs');
const db = require('./config/db');

(async () => {
  const akun = [
    ['Petugas BK Contoh', 'petugas1', 'petugas123', 'petugas', null],
    ['Siswa Contoh Satu', 'siswa1', 'siswa123', 'siswa', 'XI RPL 1'],
    ['Siswa Contoh Dua', 'siswa2', 'siswa123', 'siswa', 'XI RPL 1'],
  ];
  for (const [nama, username, pw, role, kelas] of akun) {
    const hash = await bcrypt.hash(pw, 10);
    await db.query(
      `INSERT INTO users (nama,username,password,role,kelas) VALUES (?,?,?,?,?)
       ON DUPLICATE KEY UPDATE nama=VALUES(nama), password=VALUES(password)`,
      [nama, username, hash, role, kelas]
    );
  }
  const [[s1]] = await db.query('SELECT id FROM users WHERE username=?', ['siswa1']);
  await db.query(
    `INSERT IGNORE INTO pengajuan (user_id,alamat,status_tinggal,kondisi_hunian,kondisi_keluarga,kendala,catatan_internal)
     VALUES (?,?,?,?,?,?,?)`,
    [s1.id, 'Jl. Contoh No. 1, Kota Dummy', 'kos', 'cukup', 'tidak_ingin_menjawab',
     'Kadang sulit belajar di malam hari.', 'CATATAN INTERNAL DUMMY - tidak boleh terlihat siswa']
  );
  console.log('Seed selesai.');
  process.exit(0);
})().catch(e => { console.error(e.message); process.exit(1); });
