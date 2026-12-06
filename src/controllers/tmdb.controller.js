const pool = require('../config/db');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { success } = require('../utils/response');
const { validateMovie } = require('../utils/catalog.validators');
const { parseId } = require('../utils/params');
const tmdb = require('../services/tmdb.service');

// Kunci pencocokan genre: huruf kecil + tanpa spasi (sama dengan indeks uq_genres_nama_norm).
const genreKey = (s) => String(s).toLowerCase().replace(/\s+/g, '');

function parsePage(value) {
  const n = parseInt(value, 10);
  if (!Number.isFinite(n) || n < 1) return 1;
  return Math.min(n, 500); // batas halaman TMDB
}

// GET /tmdb/search?query=&page=
exports.search = asyncHandler(async (req, res) => {
  const query = typeof req.query.query === 'string' ? req.query.query.trim() : '';
  if (!query) {
    throw new AppError(400, 'Validasi gagal', [{ field: 'query', message: 'Kata kunci pencarian wajib diisi' }]);
  }
  if (query.length > 200) {
    throw new AppError(400, 'Validasi gagal', [{ field: 'query', message: 'Kata kunci maksimal 200 karakter' }]);
  }
  success(res, await tmdb.searchMovies(query, parsePage(req.query.page)));
});

// GET /tmdb/popular?page=  (kandidat impor, bukan sumber Beranda)
exports.popular = asyncHandler(async (req, res) => {
  success(res, await tmdb.popularMovies(parsePage(req.query.page)));
});

// Mencari genre database yang cocok dengan genre TMDB (urutan genre TMDB menentukan prioritas).
async function matchGenre(names) {
  const keys = names.map(genreKey);
  if (!keys.length) return null;
  const { rows } = await pool.query(
    `SELECT genre_id, lower(regexp_replace(nama, '\\s+', '', 'g')) AS key
       FROM genres
      WHERE lower(regexp_replace(nama, '\\s+', '', 'g')) = ANY($1::text[])`,
    [keys]
  );
  for (const key of keys) {
    const hit = rows.find((r) => r.key === key);
    if (hit) return hit.genre_id;
  }
  return null;
}

// POST /tmdb/import  { tmdb_id, genre_id? }
exports.importMovie = asyncHandler(async (req, res) => {
  const body = req.body || {};
  const tmdbId = parseId(String(body.tmdb_id), 'tmdb_id');
  const manualGenre =
    body.genre_id !== undefined && body.genre_id !== null && body.genre_id !== ''
      ? parseId(String(body.genre_id), 'genre_id')
      : null;

  const film = await tmdb.getMovieDetail(tmdbId);

  if (!film.poster_url) {
    throw new AppError(400, 'Film ini tidak memiliki poster di TMDB sehingga tidak dapat diimpor');
  }
  if (!film.tahun_rilis) {
    throw new AppError(400, 'Film ini tidak memiliki tanggal rilis di TMDB sehingga tidak dapat diimpor');
  }

  let genreId;
  if (manualGenre) {
    const found = await pool.query('SELECT 1 FROM genres WHERE genre_id = $1', [manualGenre]);
    if (!found.rowCount) {
      throw new AppError(400, 'Validasi gagal', [{ field: 'genre_id', message: 'Genre tidak ditemukan' }]);
    }
    genreId = manualGenre;
  } else {
    genreId = await matchGenre(film.genre_names);
    if (!genreId) {
      const reason = film.genre_names.length
        ? `Genre TMDB (${film.genre_names.join(', ')}) tidak cocok dengan genre di database.`
        : 'Film ini tidak memiliki genre di TMDB.';
      throw new AppError(
        400,
        `${reason} Pilih genre secara manual dengan genre_id.`,
        [{ field: 'genre_id', message: 'Genre belum dipilih' }]
      );
    }
  }

  const { errors, value } = validateMovie({
    judul: film.judul.slice(0, 255),
    sinopsis: film.sinopsis || 'Sinopsis belum tersedia.',
    tahun_rilis: film.tahun_rilis,
    rating: film.rating,
    poster_url: film.poster_url,
    genre_id: genreId,
  });
  if (errors.length) throw new AppError(400, 'Data film dari TMDB tidak valid', errors);

  // Duplikat judul+tahun ditolak constraint database -> 409
  const { rows } = await pool.query(
    `WITH ins AS (
       INSERT INTO movies (judul, sinopsis, tahun_rilis, rating, poster_url, genre_id)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *
     )
     SELECT ins.movie_id, ins.judul, ins.tahun_rilis, ins.rating, ins.poster_url,
            ins.genre_id, g.nama AS genre_nama, ins.sinopsis
       FROM ins JOIN genres g ON g.genre_id = ins.genre_id`,
    [value.judul, value.sinopsis, value.tahun_rilis, value.rating, value.poster_url, value.genre_id]
  );

  success(res, { ...rows[0], rating: Number(rows[0].rating) }, 'Film berhasil diimpor dari TMDB', 201);
});
