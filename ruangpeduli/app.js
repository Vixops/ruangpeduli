require('dotenv').config();
const express = require('express');
const session = require('express-session');
const path = require('path');
const routes = require('./routes');
const { STATUS, OPSI } = require('./config/konstanta');

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));
app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
  secret: process.env.SESSION_SECRET || 'ganti-di-env',
  resave: false, saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 2 * 60 * 60 * 1000 },
}));
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.STATUS = STATUS;
  res.locals.OPSI = OPSI;
  next();
});
app.use('/', routes);
app.use((req, res) => res.status(404).render('pesan', { judul: 'Tidak ditemukan', isi: 'Halaman yang kamu cari tidak ada.' }));
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).render('pesan', { judul: 'Terjadi kendala', isi: 'Silakan coba lagi sebentar lagi.' });
});
const port = process.env.PORT || 3000;
app.listen(port, () => console.log(`RuangPeduli berjalan di http://localhost:${port}`));
