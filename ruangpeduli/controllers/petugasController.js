const ExcelJS = require('exceljs');
const db = require('../config/db');
const audit = require('../utils/audit');
const { STATUS } = require('../config/konstanta');

exports.daftar = async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.id,u.nama,u.kelas,p.status,p.updated_at FROM pengajuan p
     JOIN users u ON u.id=p.user_id ORDER BY p.updated_at DESC`);
  res.render('petugas/list', {
    rows,
    summary: await ringkasan(),
    sukses: req.query.ok === '1',
  });
};


exports.detail = async (req, res) => {
  const [rows] = await db.query(
    `SELECT p.*,u.nama,u.kelas FROM pengajuan p JOIN users u ON u.id=p.user_id WHERE p.id=?`,
    [Number(req.params.id)]);
  if (!rows[0]) return res.status(404).render('pesan', { judul: 'Tidak ditemukan', isi: 'Pengajuan tidak ada.' });
  await audit(req.session.user.id, 'lihat', rows[0].id);
  res.render('petugas/detail', { p: rows[0], sukses: req.query.ok === '1' });
};

exports.ubah = async (req, res) => {
  const id = Number(req.params.id);
  const { status, pesan_siswa, catatan_internal } = req.body;
  if (!Object.keys(STATUS).includes(status))
    return res.status(400).render('pesan', { judul: 'Data tidak valid', isi: 'Status tidak dikenal.' });
  const [r] = await db.query(
    'UPDATE pengajuan SET status=?,pesan_siswa=?,catatan_internal=? WHERE id=?',
    [status, String(pesan_siswa || '').trim() || null, String(catatan_internal || '').trim() || null, id]);
  if (!r.affectedRows) return res.sendStatus(404);
    await audit(req.session.user.id, 'ubah', id);
    res.redirect('/petugas?ok=1');
};

// Hanya agregat jumlah per status: tanpa nama/alamat.
const ringkasan = async () => {
  const [rows] = await db.query('SELECT status, COUNT(*) AS jumlah FROM pengajuan GROUP BY status');
  return Object.keys(STATUS).map(k => ({ status: k, jumlah: (rows.find(r => r.status === k) || {}).jumlah || 0 }));
};

exports.dashboard = async (req, res) => res.render('petugas/dashboard', { data: await ringkasan() });

exports.ekspor = async (req, res) => {
  const wb = new ExcelJS.Workbook();
  const ws = wb.addWorksheet('Ringkasan Status');
  ws.columns = [{ header: 'Status', key: 's', width: 28 }, { header: 'Jumlah', key: 'j', width: 12 }];
  (await ringkasan()).forEach(r => ws.addRow({ s: STATUS[r.status], j: r.jumlah }));
  await audit(req.session.user.id, 'ekspor');
  res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet');
  res.setHeader('Content-Disposition', 'attachment; filename="ringkasan-status.xlsx"');
  await wb.xlsx.write(res);
  res.end();
};

exports.audit = async (req, res) => {
  const [rows] = await db.query(
    `SELECT a.id,u.nama,a.aksi,a.pengajuan_id,a.waktu FROM audit_log a
     JOIN users u ON u.id=a.user_id ORDER BY a.waktu DESC, a.id DESC LIMIT 200`);
  res.render('petugas/audit', { rows });
};
