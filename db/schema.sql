CREATE EXTENSION IF NOT EXISTS pg_trgm;

DROP TABLE IF EXISTS reviews, show_genres, genres, shows;

CREATE TABLE shows (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL CHECK (char_length(title) BETWEEN 2 AND 200),
  type text NOT NULL CHECK (type IN ('movie', 'series')),
  year integer NOT NULL CHECK (year BETWEEN 1888 AND 2100),
  status text NOT NULL CHECK (status IN ('plan', 'watching', 'done', 'dropped')),
  rating integer CHECK (rating BETWEEN 1 AND 10),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE genres (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name text NOT NULL UNIQUE CHECK (char_length(name) BETWEEN 1 AND 30),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE show_genres (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  show_id uuid NOT NULL REFERENCES shows (id) ON DELETE CASCADE,
  genre_id bigint NOT NULL REFERENCES genres (id) ON DELETE RESTRICT,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (show_id, genre_id)
);

CREATE TABLE reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  show_id uuid NOT NULL REFERENCES shows (id) ON DELETE RESTRICT,
  author text NOT NULL CHECK (char_length(author) BETWEEN 2 AND 100),
  score integer NOT NULL CHECK (score BETWEEN 1 AND 10),
  text text NOT NULL CHECK (char_length(text) BETWEEN 1 AND 1000),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (show_id, author)
);

CREATE UNIQUE INDEX shows_title_year_key ON shows (lower(title), year);
CREATE INDEX shows_title_search_idx ON shows USING gin (title gin_trgm_ops);
CREATE INDEX show_genres_show_id_idx ON show_genres (show_id);
CREATE INDEX show_genres_genre_id_idx ON show_genres (genre_id);
CREATE INDEX reviews_show_id_idx ON reviews (show_id);
