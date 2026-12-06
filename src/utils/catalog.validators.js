// Validasi input Genre dan Film (REQ-FILM-1, REQ-FILM-3, REQ-GEN-1, REQ-GEN-3).
const text = (v) => (typeof v === 'string' ? v.trim() : '');

// Menerima angka atau string angka; selain itu NaN.
function toNumber(v) {
  if (typeof v === 'number') return v;
  if (typeof v === 'string' && v.trim() !== '') return Number(v.trim());
  return NaN;
}

function validateGenre(body) {
  const b = body || {};
  const errors = [];
  const nama = text(b.nama).replace(/\s+/g, ' ');

  if (!nama) errors.push({ field: 'nama', message: 'Nama genre wajib diisi' });
  else if (nama.length > 50) errors.push({ field: 'nama', message: 'Nama genre maksimal 50 karakter' });

  return { errors, value: { nama } };
}

function validateMovie(body) {
  const b = body || {};
  const errors = [];

  const judul = text(b.judul);
  const sinopsis = text(b.sinopsis);
  const posterUrl = text(b.poster_url);
  const tahun = toNumber(b.tahun_rilis);
  const rating = toNumber(b.rating);
  const genreId = toNumber(b.genre_id);

  if (!judul) errors.push({ field: 'judul', message: 'Judul wajib diisi' });
  else if (judul.length > 255) errors.push({ field: 'judul', message: 'Judul maksimal 255 karakter' });

  if (!sinopsis) errors.push({ field: 'sinopsis', message: 'Sinopsis wajib diisi' });

  if (b.tahun_rilis === undefined || b.tahun_rilis === null || b.tahun_rilis === '') {
    errors.push({ field: 'tahun_rilis', message: 'Tahun rilis wajib diisi' });
  } else if (!Number.isInteger(tahun) || tahun < 1888 || tahun > 2100) {
    errors.push({ field: 'tahun_rilis', message: 'Tahun rilis harus angka antara 1888 dan 2100' });
  }

  if (b.rating === undefined || b.rating === null || b.rating === '') {
    errors.push({ field: 'rating', message: 'Rating wajib diisi' });
  } else if (!Number.isFinite(rating) || rating < 0 || rating > 10) {
    errors.push({ field: 'rating', message: 'Rating harus angka antara 0 dan 10' });
  }

  if (!posterUrl) {
    errors.push({ field: 'poster_url', message: 'URL poster wajib diisi' });
  } else {
    let ok = false;
    try {
      const u = new URL(posterUrl);
      ok = u.protocol === 'http:' || u.protocol === 'https:';
    } catch (e) {
      ok = false;
    }
    if (!ok) errors.push({ field: 'poster_url', message: 'URL poster harus diawali http:// atau https://' });
  }

  if (b.genre_id === undefined || b.genre_id === null || b.genre_id === '') {
    errors.push({ field: 'genre_id', message: 'Genre wajib dipilih' });
  } else if (!Number.isInteger(genreId) || genreId < 1) {
    errors.push({ field: 'genre_id', message: 'Genre tidak valid' });
  }

  return {
    errors,
    value: {
      judul,
      sinopsis,
      tahun_rilis: tahun,
      rating: Math.round(rating * 10) / 10, // DECIMAL(3,1)
      poster_url: posterUrl,
      genre_id: genreId,
    },
  };
}

module.exports = { validateGenre, validateMovie };
