const fs = require("node:fs/promises");
const path = require("node:path");

const FILE = path.join(__dirname, "..", "data", "shows.json");

let queue = Promise.resolve();

function runInQueue(job) {
  const task = queue.then(job);
  queue = task.catch(() => {});
  return task;
}

async function readFile() {
  const text = await fs.readFile(FILE, "utf-8");
  return JSON.parse(text);
}

async function writeFile(shows) {
  await fs.writeFile(FILE, JSON.stringify(shows, null, 2));
}

function findAll() {
  return runInQueue(readFile);
}

async function findById(id) {
  const shows = await findAll();
  return shows.find((show) => show.id === id);
}

function create(show) {
  return runInQueue(async () => {
    const shows = await readFile();
    shows.push(show);
    await writeFile(shows);
  });
}

function update(updatedShow) {
  return runInQueue(async () => {
    const shows = await readFile();
    await writeFile(
      shows.map((show) => (show.id === updatedShow.id ? updatedShow : show)),
    );
  });
}

function remove(id) {
  return runInQueue(async () => {
    const shows = await readFile();
    await writeFile(shows.filter((show) => show.id !== id));
  });
}

module.exports = { findAll, findById, create, update, remove };
