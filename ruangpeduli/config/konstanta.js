const STATUS = {
  belum_ditinjau: 'Belum ditinjau', perlu_komunikasi: 'Perlu komunikasi',
  dirujuk_bk: 'Dirujuk ke BK', dalam_pendampingan: 'Dalam pendampingan', selesai: 'Selesai',
};
const OPSI = {
  status_tinggal: [['bersama_orang_tua','Bersama orang tua'],['wali_keluarga','Bersama wali / keluarga'],['kos','Kos / asrama'],['lainnya','Lainnya'],['tidak_ingin_menjawab','Lebih baik tidak menjawab']],
  kondisi_hunian: [['layak','Layak'],['cukup','Cukup'],['perlu_perbaikan','Perlu perbaikan'],['tidak_ingin_menjawab','Lebih baik tidak menjawab']],
  kondisi_keluarga: [['tinggal_dengan_orang_tua','Tinggal dengan orang tua'],['salah_satu_orang_tua','Dengan salah satu orang tua'],['wali_keluarga','Dengan wali / keluarga'],['lainnya','Lainnya'],['tidak_ingin_menjawab','Lebih baik tidak menjawab']],
};
module.exports = { STATUS, OPSI };
