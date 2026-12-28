const pool = require("../db/pool");

async function getGenreReport(from, to) {
  const { rows } = await pool.query(
    `SELECT g.name AS genre,
            count(DISTINCT sg.show_id)::int AS "showCount",
            count(r.id)::int AS "reviewCount",
            round(avg(r.score), 1)::float AS "averageScore"
     FROM genres g
     JOIN show_genres sg ON sg.genre_id = g.id
     JOIN reviews r ON r.show_id = sg.show_id
     WHERE ($1::date IS NULL OR r.created_at >= $1::date)
       AND ($2::date IS NULL OR r.created_at < $2::date + 1)
     GROUP BY g.id, g.name
     ORDER BY "averageScore" DESC, genre`,
    [from, to],
  );
  return rows;
}

module.exports = { getGenreReport };
