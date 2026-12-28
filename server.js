require("dotenv").config({ quiet: true });

const app = require("./app");
const pool = require("./db/pool");

const PORT = process.env.PORT || 3000;

const server = app.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});

function shutdown() {
  server.close(async () => {
    await pool.end();
    console.log("Server stopped, database pool closed");
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
