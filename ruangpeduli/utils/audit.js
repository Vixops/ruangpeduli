const db = require('../config/db');
module.exports = (userId, aksi, pengajuanId = null) =>
  db.query('INSERT INTO audit_log (user_id,aksi,pengajuan_id) VALUES (?,?,?)', [userId, aksi, pengajuanId]);
