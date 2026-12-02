const fs = require('fs');
const path = require('path');
const db = require('../config/db');
const audit = require('../utils/audit');
const { OPSI } = require('../config/konstanta');


// Kolom dipilih satu per satu; catatan_internal tidak ada.
const SQL_SISWA = `SELECT id,alamat,status_tinggal,kondisi_hunian,kondisi_keluarga,kendala,foto,status,pesan_siswa,updated_at
                   FROM pengajuan WHERE user_id = ?`;

exports.form = async (req, res) => {
  const [rows] = await db.query(SQL_SISWA, [req.session.user.id]);
  res.render('siswa/form', { p: rows[0] || null, error: null, sukses: req.query.ok === '1' });
};

exports.formError = (req, res, pesan) =>
  res.status(400).render('siswa/form', { p: req.body || null, error: pesan, sukses: false });

exports.simpan = async (req, res) => {
  const uid = req.session.user.id;
  const b = req.body;
  const alamat = String(b.alamat || '').trim();
  const errs = [];
  if (!alamat || alamat.length > 255) errs.push('Alamat wajib diisi (maksimal 255 karakter).');
  for (const k of Object.keys(OPSI))
    if (!OPSI[k].some(([v]) => v === b[k])) errs.push('Semua pertanyaan perlu dipilih. Boleh pilih "Lebih baik tidak menjawab".');
  if (errs.length) return exports.formError(req, res, [...new Set(errs)].join(' '));

  await db.query(
    `INSERT INTO pengajuan (user_id,alamat,status_tinggal,kondisi_hunian,kondisi_keluarga,kendala,foto)
     VALUES (?,?,?,?,?,?,?)
     ON DUPLICATE KEY UPDATE alamat=VALUES(alamat), status_tinggal=VALUES(status_tinggal),
       kondisi_hunian=VALUES(kondisi_hunian), kondisi_keluarga=VALUES(kondisi_keluarga),
       kendala=VALUES(kendala), foto=COALESCE(VALUES(foto), foto)`,
    [uid, alamat, b.status_tinggal, b.kondisi_hunian, b.kondisi_keluarga,
     String(b.kendala || '').trim() || null, req.file ? req.file.filename : null]
  );
  const [[p]] = await db.query('SELECT id FROM pengajuan WHERE user_id=?', [uid]);
  await audit(uid, 'ubah', p.id);
  res.redirect('/siswa?ok=1');
};

// Foto disajikan lewat route khusus: hanya pemilik atau petugas.
exports.foto = async (req, res) => {
  console.log('[FOTO HIT]', { id: req.params.id, user: req.session?.user });
  const u = req.session.user;
  const [rows] = await db.query('SELECT user_id, foto FROM pengajuan WHERE id = ?', [Number(req.params.id)]);
  const p = rows[0];
  if (!p || !p.foto || (u.role !== 'petugas' && p.user_id !== u.id)) {
    console.log('[FOTO REJECTED]', { found: !!p, foto: p?.foto, role: u?.role });
    return res.sendStatus(404);
  }

  const fullPath = path.join(__dirname, '..', 'uploads', path.basename(p.foto));
  if (!fs.existsSync(fullPath)) {
    console.error('[FOTO MISSING]', { id: req.params.id, dbFoto: p.foto, lookedAt: fullPath });
    return res.sendStatus(404);
  }

  res.sendFile(fullPath);
};


