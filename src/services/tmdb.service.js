// Klien TMDB. Hanya dipanggil dari endpoint Admin; API key tidak pernah dikirim ke aplikasi Android.
const env = require('../config/env');
const AppError = require('../utils/AppError');

const LANGUAGE = 'en-US'; // nama genre berbahasa Inggris agar cocok dengan genre di database
const TIMEOUT_MS = 10000;
const GENRE_TTL_MS = 24 * 60 * 60 * 1000;

let genreCache = { map: null, at: 0 };

async function tmdbGet(path, params = {}) {
  const key = env.tmdb.apiKey;
  if (!key) {
    throw new AppError(503, 'TMDB_API_KEY belum diatur di server', null, 'TMDB_NOT_CONFIGURED');
  }

  const url = new URL(env.tmdb.baseUrl + path);
  url.searchParams.set('language', LANGUAGE);
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, String(v)));

  const headers = { accept: 'application/json' };
  if (key.startsWith('eyJ')) headers.Authorization = `Bearer ${key}`; // token v4
  else url.searchParams.set('api_key', key);                          // key v3

  let res;
  try {
    res = await fetch(url, { headers, signal: AbortSignal.timeout(TIMEOUT_MS) });
  } catch (err) {
    throw new AppError(502, 'Gagal menghubungi TMDB, coba lagi nanti', null, 'TMDB_UNREACHABLE');
  }

  if (res.ok) {
    try {
      return await res.json();
    } catch (err) {
      throw new AppError(502, 'Respons TMDB tidak valid', null, 'TMDB_BAD_RESPONSE');
    }
  }
  // 401 dari TMDB sengaja dipetakan ke 502: 401 dari server ini berarti "token pengguna kedaluwarsa"
  // dan akan memicu refresh token di aplikasi.
  if (res.status === 401) throw new AppError(502, 'API key TMDB di server tidak valid', null, 'TMDB_AUTH_FAILED');
  if (res.status === 404) throw new AppError(404, 'Film tidak ditemukan di TMDB');
  if (res.status === 429) {
    throw new AppError(503, 'Batas permintaan TMDB tercapai, coba lagi sebentar lagi', null, 'TMDB_RATE_LIMIT');
  }
  throw new AppError(502, `TMDB mengembalikan kesalahan (${res.status})`, null, 'TMDB_ERROR');
}

// id genre TMDB -> nama (Inggris). Di-cache 24 jam; jika gagal, daftar genre kandidat dikosongkan.
async function getGenreMap() {
  if (genreCache.map && Date.now() - genreCache.at < GENRE_TTL_MS) return genreCache.map;
  try {
    const data = await tmdbGet('/genre/movie/list');
    const map = new Map((data.genres || []).map((g) => [g.id, g.name]));
    genreCache = { map, at: Date.now() };
    return map;
  } catch (err) {
    return genreCache.map || new Map();
  }
}

const posterUrl = (path) => (path ? env.tmdb.imageBase + path : null);

function releaseYear(date) {
  const year = parseInt(String(date || '').slice(0, 4), 10);
  return Number.isInteger(year) ? year : null;
}

const roundRating = (v) => (typeof v === 'number' ? Math.round(v * 10) / 10 : 0);

function toCandidate(item, genreNames) {
  return {
    tmdb_id: item.id,
    judul: item.title || '',
    sinopsis: item.overview || '',
    tahun_rilis: releaseYear(item.release_date),
    rating: roundRating(item.vote_average),
    poster_url: posterUrl(item.poster_path),
    genre_names: genreNames,
  };
}

async function listCandidates(path, params) {
  const [data, genreMap] = await Promise.all([tmdbGet(path, params), getGenreMap()]);
  return {
    items: (data.results || []).map((item) =>
      toCandidate(item, (item.genre_ids || []).map((id) => genreMap.get(id)).filter(Boolean))
    ),
    page: data.page || params.page,
    total_pages: data.total_pages || 0,
    total_results: data.total_results || 0,
  };
}

const searchMovies = (query, page) =>
  listCandidates('/search/movie', { query, page, include_adult: false });

const popularMovies = (page) => listCandidates('/movie/popular', { page });

async function getMovieDetail(tmdbId) {
  const data = await tmdbGet(`/movie/${tmdbId}`);
  return toCandidate(data, (data.genres || []).map((g) => g.name).filter(Boolean));
}

module.exports = { searchMovies, popularMovies, getMovieDetail };
