const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');
const { validateGenre } = require('../utils/catalog.validators');
const { parseId, escapeLike, searchTerm } = require('../utils/params');

// REQ-GEN-2, REQ-GEN-5: daftar genre (semua user login) + pencarian nama
exports.list = asyncHandler(async (req, res) => {
  const search = searchTerm(req.query.search);
  const params = [];
  let where = '';
  if (search) {
    params.push(`%${escapeLike(search)}%`);
    where = 'WHERE nama ILIKE $1';
  }
  const { rows } = await pool.query(
    `SELECT genre_id, nama FROM genres ${where} ORDER BY nama ASC`,
    params
  );
  success(res, rows);
});

// REQ-GEN-1 (Admin)
exports.create = asyncHandler(async (req, res) => {
  const { errors, value } = validateGenre(req.body);
  if (errors.length) throw new AppError(400, 'Validasi gagal', errors);

  // Duplikat (tanpa beda huruf/spasi) ditolak constraint database -> 409 "Genre sudah ada"
  const { rows } = await pool.query(
    'INSERT INTO genres (nama) VALUES ($1) RETURNING genre_id, nama',
    [value.nama]
  );
  success(res, rows[0], 'Genre ditambahkan', 201);
});

// REQ-GEN-3 (Admin)
exports.update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const { errors, value } = validateGenre(req.body);
  if (errors.length) throw new AppError(400, 'Validasi gagal', errors);

  const { rows } = await pool.query(
    'UPDATE genres SET nama = $1 WHERE genre_id = $2 RETURNING genre_id, nama',
    [value.nama, id]
  );
  if (!rows.length) throw new AppError(404, 'Genre tidak ditemukan');
  success(res, rows[0], 'Genre diperbarui');
});

// REQ-GEN-4 (Admin): hanya genre yang tidak dipakai film
exports.remove = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);

  const used = await pool.query('SELECT COUNT(*)::int AS n FROM movies WHERE genre_id = $1', [id]);
  if (used.rows[0].n > 0) throw new AppError(409, 'Genre masih dipakai film');

  const { rowCount } = await pool.query('DELETE FROM genres WHERE genre_id = $1', [id]);
  if (!rowCount) throw new AppError(404, 'Genre tidak ditemukan');
  success(res, null, 'Genre dihapus');
});
