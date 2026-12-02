const router = require('express').Router();
const fs = require('fs');
const multer = require('multer');
const path = require('path');
const { requireLogin, requireRole } = require('../middleware/auth');
const a = require('../controllers/authController');
const s = require('../controllers/siswaController');
const p = require('../controllers/petugasController');

const uploadDir = path.join(__dirname, '..', 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

// Upload ke folder uploads/ (di luar public/), maks 2MB, hanya jpg/png.
const upload = multer({
  storage: multer.diskStorage({
    destination: uploadDir,
    filename: (req, f, cb) =>
      cb(null, `${req.session.user.id}-${Date.now()}${f.mimetype === 'image/png' ? '.png' : '.jpg'}`),
  }),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (req, f, cb) =>
    ['image/jpeg', 'image/png'].includes(f.mimetype) ? cb(null, true) : cb(new Error('tipe')),
}).single('foto');

const unggah = (req, res, next) =>
  upload(req, res, (err) => (err ? s.formError(req, res, 'Foto harus jpg/png dan maksimal 2MB.') : next()));

const siswa = [requireLogin, requireRole('siswa')];
const petugas = [requireLogin, requireRole('petugas')];

router.get('/', (req, res) =>
  res.redirect(req.session.user ? (req.session.user.role === 'petugas' ? '/petugas' : '/siswa') : '/login')
);

router.get('/login', a.loginForm);
router.post('/login', a.login);
router.post('/logout', a.logout);
router.get('/register', a.registerForm);
router.post('/register', a.register);

router.get('/foto/:id', requireLogin, s.foto);

router.get('/siswa', siswa, s.form);
router.post('/siswa', siswa, unggah, s.simpan);

router.get('/petugas', petugas, p.daftar);
router.get('/petugas/pengajuan/:id', petugas, p.detail);
router.post('/petugas/pengajuan/:id', petugas, p.ubah);
router.get('/petugas/dashboard', petugas, p.dashboard);
router.get('/petugas/ekspor', petugas, p.ekspor);
router.get('/petugas/audit', petugas, p.audit);

module.exports = router;
