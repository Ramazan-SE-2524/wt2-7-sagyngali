require("dotenv").config({ quiet: true });

const fs = require("node:fs/promises");
const path = require("node:path");
const pool = require("./pool");

async function runFile(name) {
  const sql = await fs.readFile(path.join(__dirname, name), "utf-8");
  await pool.query(sql);
  console.log(name + " done");
}

async function setup() {
  try {
    await runFile("schema.sql");
    await runFile("seed.sql");
  } catch (error) {
    console.error("Database setup failed:", error.code, error.message);
    process.exitCode = 1;
  } finally {
    await pool.end();
  }
}

setup();
