const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');
const { hashPassword, comparePassword, DUMMY_HASH } = require('../utils/hash');
const { validateRegister, validateLogin } = require('../utils/validators');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
} = require('../services/token.service');

// REQ-AUTH-1, REQ-AUTH-4
exports.register = asyncHandler(async (req, res) => {
  const { errors, value } = validateRegister(req.body);
  if (errors.length) throw new AppError(400, 'Validasi gagal', errors);

  const dup = await pool.query('SELECT 1 FROM users WHERE lower(email) = $1', [value.email]);
  if (dup.rowCount) {
    throw new AppError(409, 'Email sudah terdaftar', [
      { field: 'email', message: 'Email sudah terdaftar' },
    ]);
  }

  const hash = await hashPassword(value.password);
  // Register publik selalu menghasilkan role User.
  const { rows } = await pool.query(
    `INSERT INTO users (nama, email, password, role)
     VALUES ($1, $2, $3, 'User')
     RETURNING user_id, nama, email, role`,
    [value.nama, value.email, hash]
  );

  success(res, rows[0], 'Registrasi berhasil', 201);
});

// REQ-AUTH-2, REQ-AUTH-4
exports.login = asyncHandler(async (req, res) => {
  const { errors, value } = validateLogin(req.body);
  if (errors.length) throw new AppError(400, 'Validasi gagal', errors);

  const { rows } = await pool.query(
    'SELECT user_id, nama, email, role, password FROM users WHERE lower(email) = $1',
    [value.email]
  );
  const user = rows[0];

  // Selalu membandingkan hash agar tidak membocorkan keberadaan email.
  const valid = await comparePassword(value.password, user ? user.password : DUMMY_HASH);
  if (!user || !valid) throw new AppError(401, 'Email atau password salah');

  success(res, {
    accessToken: signAccessToken(user.user_id),
    refreshToken: signRefreshToken(user.user_id),
    user: { user_id: user.user_id, nama: user.nama, email: user.email, role: user.role },
  }, 'Login berhasil');
});

// REQ-AUTH-3
exports.refresh = asyncHandler(async (req, res) => {
  const refreshToken = req.body && req.body.refreshToken;
  if (typeof refreshToken !== 'string' || !refreshToken) {
    throw new AppError(400, 'Validasi gagal', [
      { field: 'refreshToken', message: 'Refresh token wajib diisi' },
    ]);
  }

  let payload;
  try {
    payload = verifyRefreshToken(refreshToken);
  } catch (err) {
    throw new AppError(401, 'Sesi berakhir, silakan login ulang', null, 'REFRESH_INVALID');
  }

  const { rows } = await pool.query('SELECT user_id FROM users WHERE user_id = $1', [payload.sub]);
  if (!rows.length) {
    throw new AppError(401, 'Sesi berakhir, silakan login ulang', null, 'REFRESH_INVALID');
  }

  success(res, { accessToken: signAccessToken(rows[0].user_id) }, 'Token diperbarui');
});

// REQ-AUTH-5: token stateless, penghapusan token dilakukan di perangkat.
exports.logout = (req, res) => success(res, null, 'Logout berhasil');
