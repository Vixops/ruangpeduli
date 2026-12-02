// Wajib login: identitas hanya dari session server.
exports.requireLogin = (req, res, next) =>
  req.session.user ? next() : res.redirect('/login');

// Pemeriksa role: dipasang di route, bukan sekadar menyembunyikan menu.
exports.requireRole = (...roles) => (req, res, next) => {
  const role = req.session.user && req.session.user.role;
  if (roles.includes(role)) return next();
  res.status(403).render('pesan', { judul: 'Akses ditolak', isi: 'Halaman ini tidak tersedia untuk akunmu.' });
};
