-- Genre awal memakai nama yang sama dengan TMDB agar pencocokan saat impor berhasil.
INSERT INTO genres (nama) VALUES
  ('Action'), ('Adventure'), ('Animation'), ('Comedy'), ('Crime'),
  ('Documentary'), ('Drama'), ('Family'), ('Fantasy'), ('History'),
  ('Horror'), ('Music'), ('Mystery'), ('Romance'), ('Science Fiction'),
  ('Thriller'), ('War'), ('Western')
ON CONFLICT DO NOTHING;
