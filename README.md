# wt2-7-sagyngali

**Variant 7 — Movie and TV Watchlist**
Assignment 3: PostgreSQL and External API Integration

Author: Ramazan Sagyngali · Student ID: 250801

## About

A watchlist of movies and series written with Express 5, EJS and PostgreSQL. It has web pages from
Assignment 2 and a JSON API for shows, reviews, a report and data from the TVMaze API.

## How to install and run

Requirements: Node.js (LTS), npm, PostgreSQL 13 or newer.

1. Create an empty database, for example `watchlist`.
2. Run:

```bash
git clone https://github.com/Ramazan-SE-2524/wt2-7-sagyngali.git
cd wt2-7-sagyngali
npm install
```

3. Copy `.env.example` to `.env` and write your own database user and password.
4. Run:

```bash
npm run db:setup
npm test
npm start
```

Then open http://localhost:3000

`npm run db:setup` deletes the old tables and creates them again with the seed data.

## Environment variables

| Variable | Description |
|---|---|
| `PORT` | Port of the server, default 3000 |
| `DATABASE_URL` | PostgreSQL connection string |
| `TVMAZE_URL` | Base URL of the external API, `https://api.tvmaze.com` |

## ER diagram

```mermaid
erDiagram
  shows ||--o{ show_genres : has
  genres ||--o{ show_genres : has
  shows ||--o{ reviews : has

  shows {
    uuid id PK
    text title
    text type
    integer year
    text status
    integer rating
    timestamptz created_at
    timestamptz updated_at
  }
  genres {
    bigint id PK
    text name UK
    timestamptz created_at
  }
  show_genres {
    bigint id PK
    uuid show_id FK
    bigint genre_id FK
    timestamptz created_at
  }
  reviews {
    uuid id PK
    uuid show_id FK
    text author
    integer score
    text text
    timestamptz created_at
  }
```

The same diagram from pgAdmin:

![ERD](screenshots/erd.png)

- `shows` and `reviews` are **1:N**: one show has many reviews.
- `shows` and `genres` are **M:N** through the link table `show_genres`.

## ON DELETE choices

| Foreign key | ON DELETE | Why |
|---|---|---|
| `show_genres.show_id` | CASCADE | A link has no meaning without its show |
| `show_genres.genre_id` | RESTRICT | A genre that is in use must not disappear |
| `reviews.show_id` | RESTRICT | Reviews are written by people and must not be lost by accident |

## Constraints and indexes

- CHECK: `type`, `status`, `year` 1888–2100, `rating` and `score` 1–10, length of texts.
- UNIQUE: title and year of a show, name of a genre, pair `(show_id, genre_id)`, pair `(show_id, author)`.
- Indexes: every foreign key, and a trigram index on `shows.title` for the search with `ILIKE '%text%'`.

## Why pg

I use `pg` with parameterized queries, because the SQL is visible and easy to explain.
One pool is used by the whole application and is closed on SIGINT and SIGTERM.

## API endpoints

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/shows` with `q`, `type`, `status`, `sort`, `order`, `page`, `limit` (≤ 50) | 200, `{ data, meta }` | 400 |
| GET | `/api/shows/:id` | 200, show with reviews | 400, 404 |
| GET | `/api/shows/:id?include=external` | 200, show with TVMaze data | 400, 404 |
| POST | `/api/shows` | 201, header `Location` | 400, 409 |
| PUT | `/api/shows/:id` | 200 | 400, 404, 409 |
| DELETE | `/api/shows/:id` | 204 | 400, 404, 409 if the show has reviews |
| GET | `/api/shows/:id/reviews` | 200 | 400, 404 |
| POST | `/api/shows/:id/reviews` | 201 | 400, 404, 409 |
| GET | `/api/reports/genres` with `from`, `to` | 200 | 400 |
| GET | `/api/external/shows?q=` | 200 | 400, 404, 502, 504 |
| GET | `/api/calculate` | 200 | 400 |

## Pages

`/`, `/about`, `/shows`, `/shows/new`, `/shows/:id`, `/shows/:id/edit`, `/calculator`

## Database errors

| PostgreSQL code | HTTP |
|---|---|
| 23505 unique violation | 409 |
| 23503 foreign key violation | 409 on delete, 400 for an unknown reference |
| 23514 check violation | 400 |
| 22P02 invalid input syntax | 400 |

The database message is written only to the server log.

## Transaction

Creating a show changes two tables: `shows` and `show_genres`. Both inserts run between `BEGIN` and `COMMIT`.
If the second step fails, `ROLLBACK` cancels everything and the show is not saved.

To see it, send `POST /api/shows` with a genre longer than 30 characters. The show is inserted first,
then the genre breaks a CHECK constraint. The answer is 400 and the show is not in the list.

## Report

Average review score for every genre:

```sql
SELECT g.name AS genre,
       count(DISTINCT sg.show_id)::int AS "showCount",
       count(r.id)::int AS "reviewCount",
       round(avg(r.score), 1)::float AS "averageScore"
FROM genres g
JOIN show_genres sg ON sg.genre_id = g.id
JOIN reviews r ON r.show_id = sg.show_id
WHERE ($1::date IS NULL OR r.created_at >= $1::date)
  AND ($2::date IS NULL OR r.created_at < $2::date + 1)
GROUP BY g.id, g.name
ORDER BY "averageScore" DESC, genre;
```

INNER JOIN is used, because a genre without reviews has no average score.

## External API

[TVMaze](https://www.tvmaze.com/api), no key. The client is in `services/tvmaze.client.js`.

- Fields: `title`, `year`, `genres`, `language`, `status`, `rating`, `poster`, `url`, `episodeCount`, `totalHours`.
- `episodeCount` and `totalHours` are calculated on the server.
- Timeout is 5 seconds (504). An error or invalid JSON from TVMaze gives 502, nothing found gives 404.
- Successful answers are kept in memory for 10 minutes. The log line `TVMaze request` appears only when the API is really called.
- `GET /api/shows/:id?include=external` adds this data to a series. If TVMaze is not available, `external` is `null`.

## Postman

Import both files from `postman/` and choose the environment **Watchlist local**.
For the 502 test run a second server with a wrong TVMaze address in another terminal:

```bash
npm run start:broken
```

Then run the whole collection in its order.

![Postman run](screenshots/a3-postman.png)

## Screenshots of the pages

![List](screenshots/a2-list-filters.png)

![Form errors](screenshots/a2-form-errors.png)
