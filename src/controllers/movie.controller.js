const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');
const { validateMovie } = require('../utils/catalog.validators');
const { parseId, parsePagination, escapeLike, searchTerm } = require('../utils/params');

const SUMMARY_COLUMNS = `m.movie_id, m.judul, m.tahun_rilis, m.rating, m.poster_url,
                         m.genre_id, g.nama AS genre_nama`;

// DECIMAL dari pg berupa string ("8.8"); klien Android mengharapkan angka.
const toMovie = (row) => ({ ...row, rating: Number(row.rating) });

async function findMovie(id) {
  const { rows } = await pool.query(
    `SELECT ${SUMMARY_COLUMNS}, m.sinopsis
       FROM movies m JOIN genres g ON g.genre_id = m.genre_id
      WHERE m.movie_id = $1`,
    [id]
  );
  return rows[0] ? toMovie(rows[0]) : null;
}

async function assertGenreExists(genreId) {
  const { rowCount } = await pool.query('SELECT 1 FROM genres WHERE genre_id = $1', [genreId]);
  if (!rowCount) {
    throw new AppError(400, 'Validasi gagal', [{ field: 'genre_id', message: 'Genre tidak ditemukan' }]);
  }
}

// REQ-MOV-1/2/3, REQ-FILM-2/5: daftar film dari PostgreSQL, selalu urut rating tertinggi.
// Query: search (judul), genre_id, page, limit
exports.list = asyncHandler(async (req, res) => {
  const { page, limit, offset } = parsePagination(req.query);
  const search = searchTerm(req.query.search);

  const where = [];
  const params = [];
  if (search) {
    params.push(`%${escapeLike(search)}%`);
    where.push(`m.judul ILIKE $${params.length}`);
  }
  if (req.query.genre_id !== undefined && req.query.genre_id !== '') {
    params.push(parseId(req.query.genre_id, 'genre_id'));
    where.push(`m.genre_id = $${params.length}`);
  }
  const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

  const count = await pool.query(`SELECT COUNT(*)::int AS total FROM movies m ${whereSql}`, params);

  params.push(limit, offset);
  const { rows } = await pool.query(
    `SELECT ${SUMMARY_COLUMNS}
       FROM movies m JOIN genres g ON g.genre_id = m.genre_id
       ${whereSql}
      ORDER BY m.rating DESC, m.judul ASC, m.movie_id ASC
      LIMIT $${params.length - 1} OFFSET $${params.length}`,
    params
  );

  // Hasil kosong => items [] ; klien menampilkan "Film tidak ditemukan" (REQ-MOV-5)
  success(res, { items: rows.map(toMovie), page, limit, total: count.rows[0].total });
});

// REQ-MOV-4
exports.detail = asyncHandler(async (req, res) => {
  const movie = await findMovie(parseId(req.params.id));
  if (!movie) throw new AppError(404, 'Film tidak ditemukan');
  success(res, movie);
});

// REQ-FILM-1 (Admin)
exports.create = asyncHandler(async (req, res) => {
  const { errors, value } = validateMovie(req.body);
  if (errors.length) throw new AppError(400, 'Validasi gagal', errors);
  await assertGenreExists(value.genre_id);

  // Duplikat judul+tahun ditolak constraint database -> 409
  const { rows } = await pool.query(
    `INSERT INTO movies (judul, sinopsis, tahun_rilis, rating, poster_url, genre_id)
     VALUES ($1, $2, $3, $4, $5, $6) RETURNING movie_id`,
    [value.judul, value.sinopsis, value.tahun_rilis, value.rating, value.poster_url, value.genre_id]
  );
  success(res, await findMovie(rows[0].movie_id), 'Film ditambahkan', 201);
});

// REQ-FILM-3 (Admin)
exports.update = asyncHandler(async (req, res) => {
  const id = parseId(req.params.id);
  const { errors, value } = validateMovie(req.body);
  if (errors.length) throw new AppError(400, 'Validasi gagal', errors);
  await assertGenreExists(value.genre_id);

  const { rowCount } = await pool.query(
    `UPDATE movies
        SET judul = $1, sinopsis = $2, tahun_rilis = $3, rating = $4, poster_url = $5, genre_id = $6
      WHERE movie_id = $7`,
    [value.judul, value.sinopsis, value.tahun_rilis, value.rating, value.poster_url, value.genre_id, id]
  );
  if (!rowCount) throw new AppError(404, 'Film tidak ditemukan');
  success(res, await findMovie(id), 'Film diperbarui');
});

// REQ-FILM-4 (Admin): konfirmasi dilakukan di klien; watchlist & ulasan film ikut terhapus (CASCADE)
exports.remove = asyncHandler(async (req, res) => {
  const { rowCount } = await pool.query('DELETE FROM movies WHERE movie_id = $1', [parseId(req.params.id)]);
  if (!rowCount) throw new AppError(404, 'Film tidak ditemukan');
  success(res, null, 'Film dihapus');
});
