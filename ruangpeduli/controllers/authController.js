const bcrypt = require('bcryptjs');
const db = require('../config/db');
const audit = require('../utils/audit');

exports.registerForm = (req, res) => {
  res.render('register', { error: null, form: {} });
};

exports.register = async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  const verifyPassword = String(req.body.verify_password || '');

  if (!username || username.length < 3 || username.length > 50 || /\s/.test(username)) {
    return res.status(400).render('register', {
      error: 'Username wajib diisi (3–50 karakter, tanpa spasi).',
      form: { username },
    });
  }
  if (password.length < 6) {
    return res.status(400).render('register', {
      error: 'Password minimal 6 karakter.',
      form: { username },
    });
  }
  if (password !== verifyPassword) {
    return res.status(400).render('register', {
      error: 'Verifikasi password tidak cocok.',
      form: { username },
    });
  }

  const [existing] = await db.query('SELECT id FROM users WHERE username = ?', [username]);
  if (existing.length > 0) {
    return res.status(400).render('register', {
      error: 'Username sudah digunakan. Silakan pilih username lain.',
      form: { username },
    });
  }

  const hash = await bcrypt.hash(password, 10);
  // Nama default diisi dari username karena form hanya meminta username & password; role dipaksa 'siswa'.
  const [result] = await db.query(
    'INSERT INTO users (nama, username, password, role, kelas) VALUES (?, ?, ?, ?, ?)',
    [username, username, hash, 'siswa', null]
  );

  req.session.user = {
    id: result.insertId,
    nama: username,
    username,
    role: 'siswa',
    kelas: null,
  };
  await audit(result.insertId, 'login');
  res.redirect('/siswa');
};

exports.loginForm = (req, res) => res.render('login', { error: null });

exports.login = async (req, res) => {
  const username = String(req.body.username || '').trim();
  const password = String(req.body.password || '');
  if (!username || !password)
    return res.status(400).render('login', { error: 'Username dan password wajib diisi.' });

  const [rows] = await db.query('SELECT id,nama,password,role FROM users WHERE username=?', [username]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password, u.password)))
    return res.status(401).render('login', { error: 'Username atau password belum sesuai.' });

  req.session.regenerate(async () => {
    req.session.user = { id: u.id, nama: u.nama, role: u.role };
    await audit(u.id, 'login');
    res.redirect(u.role === 'petugas' ? '/petugas' : '/siswa');
  });
};

exports.logout = (req, res) => req.session.destroy(() => res.redirect('/login'));
