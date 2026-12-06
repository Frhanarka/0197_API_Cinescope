// Validasi input Auth (REQ-AUTH-4): email salah format, password < 6 karakter, kolom kosong.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const text = (v) => (typeof v === 'string' ? v.trim() : '');

function checkEmail(email, errors) {
  if (!email) errors.push({ field: 'email', message: 'Email wajib diisi' });
  else if (!EMAIL_RE.test(email)) errors.push({ field: 'email', message: 'Format email tidak valid' });
  else if (email.length > 100) errors.push({ field: 'email', message: 'Email maksimal 100 karakter' });
}

function validateRegister(body) {
  const b = body || {};
  const errors = [];
  const nama = text(b.nama);
  const email = text(b.email).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';

  if (!nama) errors.push({ field: 'nama', message: 'Nama wajib diisi' });
  else if (nama.length > 100) errors.push({ field: 'nama', message: 'Nama maksimal 100 karakter' });

  checkEmail(email, errors);

  if (!password) errors.push({ field: 'password', message: 'Password wajib diisi' });
  else if (password.length < 6) errors.push({ field: 'password', message: 'Password minimal 6 karakter' });
  else if (Buffer.byteLength(password, 'utf8') > 72) {
    errors.push({ field: 'password', message: 'Password maksimal 72 karakter' });
  }

  return { errors, value: { nama, email, password } };
}

function validateLogin(body) {
  const b = body || {};
  const errors = [];
  const email = text(b.email).toLowerCase();
  const password = typeof b.password === 'string' ? b.password : '';

  checkEmail(email, errors);
  if (!password) errors.push({ field: 'password', message: 'Password wajib diisi' });

  return { errors, value: { email, password } };
}

module.exports = { validateRegister, validateLogin };
