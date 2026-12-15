const fs = require("node:fs/promises");
const path = require("node:path");
const crypto = require("node:crypto");

const FILE = path.join(__dirname, "..", "data", "history.json");

async function readHistory() {
  try {
    const text = await fs.readFile(FILE, "utf-8");
    return JSON.parse(text);
  } catch (error) {
    if (error.code === "ENOENT") {
      return [];
    }
    throw error;
  }
}

async function saveHistory(history) {
  await fs.mkdir(path.dirname(FILE), { recursive: true });
  await fs.writeFile(FILE, JSON.stringify(history, null, 2));
}

let queue = Promise.resolve();

function runInQueue(job) {
  const task = queue.then(job);
  queue = task.catch(() => {});
  return task;
}

async function getHistory(limit) {
  const history = await readHistory();
  return history.reverse().slice(0, limit);
}

function addRecord(input, result) {
  return runInQueue(async () => {
    const history = await readHistory();
    const record = {
      id: crypto.randomUUID(),
      input: input,
      result: result,
      createdAt: new Date().toISOString(),
    };
    history.push(record);
    await saveHistory(history);
    return record;
  });
}

function clearHistory() {
  return runInQueue(() => saveHistory([]));
}

module.exports = { getHistory, addRecord, clearHistory };
