// Helper parameter URL / query: id, paginasi, pencarian.
const AppError = require('./AppError');

function parseId(value, field = 'id') {
  const bad = () =>
    new AppError(400, 'Validasi gagal', [{ field, message: `${field} harus berupa angka positif` }]);
  if (!/^\d+$/.test(String(value))) throw bad();
  const n = Number(value);
  if (!Number.isSafeInteger(n) || n < 1 || n > 2147483647) throw bad();
  return n;
}

function parsePagination(query, { defaultLimit = 20, maxLimit = 50 } = {}) {
  let page = parseInt(query.page, 10);
  let limit = parseInt(query.limit, 10);
  if (!Number.isFinite(page) || page < 1) page = 1;
  if (!Number.isFinite(limit) || limit < 1) limit = defaultLimit;
  if (limit > maxLimit) limit = maxLimit;
  return { page, limit, offset: (page - 1) * limit };
}

// Karakter khusus LIKE (% _ \) dianggap teks biasa agar pencarian "50%" tidak cocok ke semuanya.
const escapeLike = (s) => s.replace(/[\\%_]/g, '\\$&');

const searchTerm = (v) => (typeof v === 'string' ? v.trim() : '');

module.exports = { parseId, parsePagination, escapeLike, searchTerm };
