INSERT INTO shows (title, type, year, status, rating, created_at) VALUES
  ('Breaking Bad', 'series', 2008, 'done', 10, '2026-12-01 10:00+05'),
  ('Interstellar', 'movie', 2014, 'done', 9, '2026-12-02 10:00+05'),
  ('Stranger Things', 'series', 2016, 'watching', 8, '2026-12-03 10:00+05'),
  ('Inception', 'movie', 2010, 'done', 9, '2026-12-04 10:00+05'),
  ('The Office', 'series', 2005, 'watching', NULL, '2026-12-05 10:00+05'),
  ('Dune', 'movie', 2021, 'plan', NULL, '2026-12-06 10:00+05'),
  ('Dark', 'series', 2017, 'dropped', 6, '2026-12-07 10:00+05'),
  ('Game of Thrones', 'series', 2011, 'done', 10, '2026-12-08 10:00+05'),
  ('Dune: Part Two', 'movie', 2024, 'plan', NULL, '2026-12-09 10:00+05'),
  ('Chernobyl', 'series', 2019, 'done', 9, '2026-12-10 10:00+05'),
  ('The Matrix', 'movie', 1999, 'done', 9, '2026-12-11 10:00+05'),
  ('Student Film by Ramazan Sagyngali', 'movie', 2026, 'plan', NULL, '2026-12-12 10:00+05');

INSERT INTO genres (name) VALUES
  ('action'), ('adventure'), ('comedy'), ('crime'), ('documentary'),
  ('drama'), ('fantasy'), ('horror'), ('sci-fi'), ('thriller');

INSERT INTO show_genres (show_id, genre_id)
SELECT s.id, g.id
FROM (VALUES
  ('Breaking Bad', 'crime'), ('Breaking Bad', 'drama'),
  ('Interstellar', 'sci-fi'), ('Interstellar', 'drama'),
  ('Stranger Things', 'sci-fi'), ('Stranger Things', 'horror'),
  ('Inception', 'sci-fi'), ('Inception', 'thriller'),
  ('The Office', 'comedy'),
  ('Dune', 'sci-fi'), ('Dune', 'adventure'),
  ('Dark', 'sci-fi'), ('Dark', 'thriller'),
  ('Game of Thrones', 'fantasy'), ('Game of Thrones', 'drama'),
  ('Dune: Part Two', 'sci-fi'), ('Dune: Part Two', 'adventure'),
  ('Chernobyl', 'drama'),
  ('The Matrix', 'sci-fi'), ('The Matrix', 'action'),
  ('Student Film by Ramazan Sagyngali', 'documentary')
) AS pairs (title, genre)
JOIN shows s ON s.title = pairs.title
JOIN genres g ON g.name = pairs.genre;

INSERT INTO reviews (show_id, author, score, text, created_at)
SELECT s.id, r.author, r.score, r.text, r.created_at::timestamptz
FROM (VALUES
  ('Breaking Bad', 'Ramazan Sagyngali', 10, 'The best series I have seen.', '2026-12-10 12:00+05'),
  ('Breaking Bad', 'Aigerim', 9, 'Slow start, great ending.', '2026-12-12 12:00+05'),
  ('Interstellar', 'Daniyar', 9, 'Beautiful music and story.', '2026-12-14 12:00+05'),
  ('Dark', 'Aigerim', 7, 'Interesting but hard to follow.', '2026-12-16 12:00+05'),
  ('Dark', 'Timur', 5, 'Too many characters.', '2026-12-18 12:00+05'),
  ('The Office', 'Daniyar', 8, 'Very funny.', '2026-12-20 12:00+05'),
  ('Chernobyl', 'Timur', 10, 'Short and strong.', '2026-12-22 12:00+05')
) AS r (title, author, score, text, created_at)
JOIN shows s ON s.title = r.title;
