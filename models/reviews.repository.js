const pool = require("../db/pool");

const REVIEW_COLUMNS = 'id, author, score, text, created_at AS "createdAt"';

async function findByShowId(showId) {
  const { rows } = await pool.query(
    `SELECT ${REVIEW_COLUMNS} FROM reviews WHERE show_id = $1 ORDER BY created_at`,
    [showId],
  );
  return rows;
}

async function create(showId, review) {
  const { rows } = await pool.query(
    `INSERT INTO reviews (show_id, author, score, text)
     VALUES ($1, $2, $3, $4)
     RETURNING ${REVIEW_COLUMNS}`,
    [showId, review.author, review.score, review.text],
  );
  return rows[0];
}

module.exports = { findByShowId, create };
