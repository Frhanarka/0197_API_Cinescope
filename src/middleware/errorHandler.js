const AppError = require('../utils/AppError');

// Pesan untuk pelanggaran constraint database (nama constraint sesuai db/schema.sql).
const UNIQUE_MESSAGES = {
  users_email_key: 'Email sudah terdaftar',
  uq_users_email_lower: 'Email sudah terdaftar',
  genres_nama_key: 'Genre sudah ada',
  uq_genres_nama_norm: 'Genre sudah ada',
  uq_movies_judul_tahun: 'Film dengan judul dan tahun rilis yang sama sudah ada',
  uq_watchlist_user_movie: 'Film sudah ada di watchlist',
};

const notFound = (req, res, next) => next(new AppError(404, 'Endpoint tidak ditemukan'));

// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = 500;
  let message = 'Terjadi kesalahan pada server';
  let errors = null;
  let code = null;

  if (err.isAppError) {
    ({ status, message, errors, code } = err);
  } else if (err.type === 'entity.parse.failed') {
    status = 400;
    message = 'Format JSON tidak valid';
  } else if (err.code === '23505') {
    status = 409;
    message = UNIQUE_MESSAGES[err.constraint] || 'Data sudah ada';
  } else if (err.code === '23503') {
    status = 409;
    message = 'Data masih berelasi dengan data lain atau referensi tidak ditemukan';
  } else if (err.code === '23514' || err.code === '22P02' || err.code === '23502') {
    status = 400;
    message = 'Data tidak valid';
  } else {
    console.error(err);
  }

  const body = { success: false, message };
  if (errors) body.errors = errors;
  if (code) body.code = code;
  res.status(status).json(body);
};

module.exports = { notFound, errorHandler };
