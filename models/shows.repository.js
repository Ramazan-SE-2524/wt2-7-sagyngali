const pool = require("../db/pool");
const withTransaction = require("../db/transaction");

const SHOW_COLUMNS = `
  s.id, s.title, s.type, s.year, s.status, s.rating,
  s.created_at, s.updated_at,
  ARRAY(
    SELECT g.name
    FROM show_genres sg
    JOIN genres g ON g.id = sg.genre_id
    WHERE sg.show_id = s.id
    ORDER BY g.name
  ) AS genres`;

const SORT_COLUMNS = {
  title: "lower(s.title)",
  year: "s.year",
  rating: "s.rating",
};

function toShow(row) {
  return {
    id: row.id,
    title: row.title,
    type: row.type,
    year: row.year,
    genres: row.genres,
    status: row.status,
    rating: row.rating,
    createdAt: row.created_at.toISOString(),
    updatedAt: row.updated_at.toISOString(),
  };
}

function toReview(row) {
  return {
    id: row.review_id,
    author: row.author,
    score: row.score,
    text: row.text,
    createdAt: row.review_created_at.toISOString(),
  };
}

function buildWhere(filters) {
  const conditions = [];
  const params = [];

  if (filters.q) {
    params.push("%" + filters.q.replace(/[\\%_]/g, "\\$&") + "%");
    conditions.push(`s.id IN (
      SELECT id FROM shows WHERE title ILIKE $${params.length}
      UNION
      SELECT sg.show_id
      FROM show_genres sg
      JOIN genres g ON g.id = sg.genre_id
      WHERE g.name ILIKE $${params.length}
    )`);
  }
  if (filters.type) {
    params.push(filters.type);
    conditions.push(`s.type = $${params.length}`);
  }
  if (filters.status) {
    params.push(filters.status);
    conditions.push(`s.status = $${params.length}`);
  }

  const where =
    conditions.length > 0 ? "WHERE " + conditions.join(" AND ") : "";
  return { where, params };
}

function buildOrder(filters) {
  const column = SORT_COLUMNS[filters.sort];
  if (!column) {
    return "ORDER BY s.created_at, s.id";
  }
  const direction = filters.order === "desc" ? "DESC" : "ASC";
  return `ORDER BY ${column} ${direction} NULLS LAST, s.id`;
}

async function findAll(filters) {
  const { where, params } = buildWhere(filters);
  let sql = `SELECT ${SHOW_COLUMNS} FROM shows s ${where} ${buildOrder(filters)}`;

  if (filters.limit) {
    params.push(filters.limit, (filters.page - 1) * filters.limit);
    sql += ` LIMIT $${params.length - 1} OFFSET $${params.length}`;
  }

  const { rows } = await pool.query(sql, params);
  return rows.map(toShow);
}

async function count(filters) {
  const { where, params } = buildWhere(filters);
  const { rows } = await pool.query(
    `SELECT count(*)::int AS total FROM shows s ${where}`,
    params,
  );
  return rows[0].total;
}

async function findById(id) {
  const { rows } = await pool.query(
    `SELECT ${SHOW_COLUMNS},
       r.id AS review_id, r.author, r.score, r.text,
       r.created_at AS review_created_at
     FROM shows s
     LEFT JOIN reviews r ON r.show_id = s.id
     WHERE s.id = $1
     ORDER BY r.created_at`,
    [id],
  );

  if (rows.length === 0) {
    return null;
  }

  const show = toShow(rows[0]);
  show.reviews = rows.filter((row) => row.review_id).map(toReview);
  return show;
}

async function findByTitleAndYear(title, year) {
  const { rows } = await pool.query(
    "SELECT id FROM shows WHERE lower(title) = lower($1) AND year = $2",
    [title, year],
  );
  return rows[0];
}

async function saveGenres(client, showId, genres) {
  const names = genres.map((name) => name.toLowerCase());

  await client.query(
    `INSERT INTO genres (name)
     SELECT DISTINCT unnest($1::text[]) AS name ORDER BY name
     ON CONFLICT (name) DO NOTHING`,
    [names],
  );
  await client.query(
    `INSERT INTO show_genres (show_id, genre_id)
     SELECT $1, id FROM genres WHERE name = ANY($2::text[])`,
    [showId, names],
  );
}

async function create(show) {
  const id = await withTransaction(async (client) => {
    const { rows } = await client.query(
      `INSERT INTO shows (title, type, year, status, rating)
       VALUES ($1, $2, $3, $4, $5)
       RETURNING id`,
      [show.title, show.type, show.year, show.status, show.rating],
    );
    await saveGenres(client, rows[0].id, show.genres);
    return rows[0].id;
  });

  return findById(id);
}

async function update(show) {
  await withTransaction(async (client) => {
    await client.query(
      `UPDATE shows
       SET title = $2, type = $3, year = $4, status = $5, rating = $6,
           updated_at = now()
       WHERE id = $1`,
      [show.id, show.title, show.type, show.year, show.status, show.rating],
    );
    await client.query("DELETE FROM show_genres WHERE show_id = $1", [show.id]);
    await saveGenres(client, show.id, show.genres);
  });

  return findById(show.id);
}

async function remove(id) {
  await pool.query("DELETE FROM shows WHERE id = $1", [id]);
}

module.exports = {
  findAll,
  count,
  findById,
  findByTitleAndYear,
  create,
  update,
  remove,
};
