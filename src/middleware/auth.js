// verifyJWT: memvalidasi access token lalu memuat user terbaru dari database.
// Role dibaca dari database (bukan dari token) agar perubahan role / penghapusan akun langsung berlaku.
const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { verifyAccessToken } = require('../services/token.service');

const verifyJWT = asyncHandler(async (req, res, next) => {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) {
    throw new AppError(401, 'Token tidak ditemukan', null, 'TOKEN_MISSING');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError(401, 'Token kedaluwarsa', null, 'TOKEN_EXPIRED');
    }
    throw new AppError(401, 'Token tidak valid', null, 'TOKEN_INVALID');
  }

  const { rows } = await pool.query(
    'SELECT user_id, nama, email, role FROM users WHERE user_id = $1',
    [payload.sub]
  );
  if (!rows.length) {
    throw new AppError(401, 'Akun tidak ditemukan', null, 'TOKEN_INVALID');
  }

  req.user = rows[0];
  next();
});

module.exports = { verifyJWT };
