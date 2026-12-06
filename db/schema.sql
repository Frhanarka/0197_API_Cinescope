-- CineScope - skema PostgreSQL (5 entitas utama sesuai SRS)
-- Aman dijalankan berulang (IF NOT EXISTS).

CREATE TABLE IF NOT EXISTS users (
  user_id   SERIAL PRIMARY KEY,
  nama      VARCHAR(100) NOT NULL,
  email     VARCHAR(100) NOT NULL,
  password  VARCHAR(255) NOT NULL,                 -- hash bcrypt
  role      VARCHAR(10)  NOT NULL DEFAULT 'User',
  CONSTRAINT users_email_key UNIQUE (email),
  CONSTRAINT chk_users_role CHECK (role IN ('User','Admin'))
);
-- email dibandingkan tanpa membedakan huruf besar/kecil
CREATE UNIQUE INDEX IF NOT EXISTS uq_users_email_lower ON users (lower(email));

CREATE TABLE IF NOT EXISTS genres (
  genre_id  SERIAL PRIMARY KEY,
  nama      VARCHAR(50) NOT NULL,
  CONSTRAINT genres_nama_key UNIQUE (nama)
);
-- "Science Fiction", "science fiction", "ScienceFiction" dianggap genre yang sama
CREATE UNIQUE INDEX IF NOT EXISTS uq_genres_nama_norm
  ON genres (lower(regexp_replace(nama, '\s+', '', 'g')));

CREATE TABLE IF NOT EXISTS movies (
  movie_id    SERIAL PRIMARY KEY,
  judul       VARCHAR(255) NOT NULL,
  sinopsis    TEXT NOT NULL,
  tahun_rilis INT  NOT NULL,
  rating      DECIMAL(3,1) NOT NULL,
  poster_url  TEXT NOT NULL,
  genre_id    INT  NOT NULL,
  CONSTRAINT fk_movies_genre FOREIGN KEY (genre_id)
    REFERENCES genres (genre_id) ON DELETE RESTRICT,
  CONSTRAINT chk_movies_tahun  CHECK (tahun_rilis BETWEEN 1888 AND 2100),
  CONSTRAINT chk_movies_rating CHECK (rating BETWEEN 0 AND 10)
);
-- Pencegahan duplikasi film di level database: judul (tanpa beda huruf/spasi tepi) + tahun rilis
CREATE UNIQUE INDEX IF NOT EXISTS uq_movies_judul_tahun
  ON movies (lower(btrim(judul)), tahun_rilis);

CREATE TABLE IF NOT EXISTS watchlists (
  watchlist_id SERIAL PRIMARY KEY,
  user_id  INT NOT NULL,
  movie_id INT NOT NULL,
  status   VARCHAR(20) NOT NULL DEFAULT 'Ingin ditonton',
  catatan  TEXT,
  CONSTRAINT fk_watchlists_user  FOREIGN KEY (user_id)  REFERENCES users  (user_id)  ON DELETE CASCADE,
  CONSTRAINT fk_watchlists_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE,
  CONSTRAINT chk_watchlists_status CHECK (status IN ('Ingin ditonton','Sudah ditonton')),
  CONSTRAINT uq_watchlist_user_movie UNIQUE (user_id, movie_id)
);

CREATE TABLE IF NOT EXISTS reviews (
  review_id SERIAL PRIMARY KEY,
  user_id   INT NOT NULL,
  movie_id  INT NOT NULL,
  isi       TEXT NOT NULL,
  rating    INT  NOT NULL,
  tanggal   TIMESTAMP NOT NULL DEFAULT NOW(),
  CONSTRAINT fk_reviews_user  FOREIGN KEY (user_id)  REFERENCES users  (user_id)  ON DELETE CASCADE,
  CONSTRAINT fk_reviews_movie FOREIGN KEY (movie_id) REFERENCES movies (movie_id) ON DELETE CASCADE,
  CONSTRAINT chk_reviews_isi    CHECK (length(btrim(isi)) > 0),
  CONSTRAINT chk_reviews_rating CHECK (rating BETWEEN 1 AND 5)
);

-- Indeks pendukung (Beranda = rating DESC, filter genre, daftar ulasan, watchlist per user)
CREATE INDEX IF NOT EXISTS idx_movies_rating   ON movies (rating DESC);
CREATE INDEX IF NOT EXISTS idx_movies_genre    ON movies (genre_id);
CREATE INDEX IF NOT EXISTS idx_reviews_movie   ON reviews (movie_id, tanggal DESC);
CREATE INDEX IF NOT EXISTS idx_watchlists_user ON watchlists (user_id);
