const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const {
  sendHtml,
  sendJson,
  parseQuery,
  readBody,
} = require("./lib/http-utils");
const { validateInput } = require("./lib/validate");
const { calculateBingeTime } = require("./lib/calculator");
const storage = require("./lib/storage");

const PORT = process.env.PORT || 3000;

const FOOTER = "<footer>Ramazan Sagyngali · Student ID: 250801</footer>";

function methodNotAllowed(res, allowed) {
  res.setHeader("Allow", allowed);
  sendHtml(res, 405, "<h1>405 - Method not allowed</h1>" + FOOTER);
}

function logRequest(req, res) {
  const start = Date.now();
  res.on("finish", () => {
    const ms = Date.now() - start;
    console.log(
      new Date().toISOString() +
        " " +
        req.method +
        " " +
        req.url +
        " " +
        res.statusCode +
        " " +
        ms +
        "ms",
    );
  });
}

// Защита от HTML внутри введённого текста: "<" превращается в "&lt;" и т.д.
function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

// Начало и конец HTML-страницы (одинаковые для всех страниц)
function pageStart(title) {
  return (
    "<!doctype html>" +
    '<html lang="en">' +
    "<head>" +
    '<meta charset="UTF-8" />' +
    '<meta name="viewport" content="width=device-width, initial-scale=1.0" />' +
    "<title>" +
    title +
    "</title>" +
    '<link rel="stylesheet" href="/style.css" />' +
    "</head>" +
    "<body><main>"
  );
}

function pageEnd() {
  return "</main>" + FOOTER + "</body></html>";
}

// Одно поле формы: подпись, поле ввода и текст ошибки (если есть)
function fieldHtml(name, label, attributes, values, errors) {
  let value = "";
  if (values[name] !== undefined) {
    value = escapeHtml(values[name]);
  }

  let html =
    '<label for="' +
    name +
    '">' +
    label +
    "</label>" +
    '<input id="' +
    name +
    '" name="' +
    name +
    '" ' +
    attributes +
    ' value="' +
    value +
    '" required />';

  if (errors[name]) {
    html += '<p class="error">' + escapeHtml(errors[name]) + "</p>";
  }
  return html;
}

// Страница с формой и ошибками (ответ 400). Введённые значения остаются в полях
function formPageHtml(values, errors) {
  return (
    pageStart("Binge Time Calculator") +
    "<h1>Binge Time Calculator</h1>" +
    '<p class="error">Please fix the errors below.</p>' +
    '<form method="POST" action="/calculate">' +
    fieldHtml(
      "episodes",
      "Number of episodes",
      'type="number" min="1" max="5000" step="1"',
      values,
      errors,
    ) +
    fieldHtml(
      "episodeLength",
      "Episode length (minutes)",
      'type="number" min="1" max="600" step="1"',
      values,
      errors,
    ) +
    fieldHtml(
      "hoursPerDay",
      "Hours per day",
      'type="number" min="0.5" max="24" step="0.5"',
      values,
      errors,
    ) +
    fieldHtml("startDate", "Start date", 'type="date"', values, errors) +
    '<button type="submit">Calculate</button>' +
    "</form>" +
    pageEnd()
  );
}

// Страница с результатом и последними 10 расчётами
function resultPageHtml(input, result, history) {
  // "long run" -> "category-long-run" (класс для цвета в style.css)
  const categoryClass = "category-" + result.category.replace(" ", "-");

  let rows = "";
  for (const item of history) {
    rows +=
      "<tr>" +
      "<td>" +
      item.createdAt.slice(0, 10) +
      "</td>" +
      "<td>" +
      item.input.episodes +
      " x " +
      item.input.episodeLength +
      " min</td>" +
      "<td>" +
      item.result.totalTime +
      "</td>" +
      "<td>" +
      item.result.daysNeeded +
      "</td>" +
      "<td>" +
      item.result.category +
      "</td>" +
      "</tr>";
  }

  return (
    pageStart("Result") +
    "<h1>Result</h1>" +
    "<h2>Your input</h2>" +
    "<ul>" +
    "<li>Episodes: " +
    input.episodes +
    "</li>" +
    "<li>Episode length: " +
    input.episodeLength +
    " min</li>" +
    "<li>Hours per day: " +
    input.hoursPerDay +
    "</li>" +
    "<li>Start date: " +
    input.startDate +
    "</li>" +
    "</ul>" +
    "<h2>Result</h2>" +
    "<ul>" +
    "<li>Total watch time: " +
    result.totalTime +
    "</li>" +
    "<li>Days needed: " +
    result.daysNeeded +
    "</li>" +
    "<li>Finish date: " +
    result.finishDate +
    "</li>" +
    "</ul>" +
    '<p class="category ' +
    categoryClass +
    '">Category: ' +
    result.category +
    "</p>" +
    '<p><a href="/">Calculate again</a></p>' +
    "<h2>Last 10 calculations</h2>" +
    "<table>" +
    "<tr><th>Date</th><th>Show</th><th>Time</th><th>Days</th><th>Category</th></tr>" +
    rows +
    "</table>" +
    pageEnd()
  );
}

async function handleRequest(req, res) {
  const url = new URL(req.url, "http://localhost");
  const pathname = url.pathname;

  if (pathname === "/") {
    if (req.method !== "GET") {
      return methodNotAllowed(res, "GET");
    }
    const html = await fs.readFile(
      path.join(__dirname, "public", "index.html"),
      "utf-8",
    );
    return sendHtml(res, 200, html);
  }

  if (pathname === "/style.css") {
    if (req.method !== "GET") {
      return methodNotAllowed(res, "GET");
    }
    const css = await fs.readFile(
      path.join(__dirname, "public", "style.css"),
      "utf-8",
    );
    res.statusCode = 200;
    res.setHeader("Content-Type", "text/css; charset=utf-8");
    return res.end(css);
  }

  if (pathname === "/about") {
    if (req.method !== "GET") {
      return methodNotAllowed(res, "GET");
    }
    return sendHtml(
      res,
      200,
      "<h1>About</h1>" +
        "<p>Name: Ramazan Sagyngali</p>" +
        "<p>Student ID: 250801</p>" +
        "<p>Variant: 7 - Movie and TV Watchlist</p>" +
        '<p><a href="/">Back to calculator</a></p>' +
        FOOTER,
    );
  }

  if (pathname === "/calculate") {
    if (req.method !== "POST") {
      return methodNotAllowed(res, "POST");
    }

    // Читаем данные формы. Больше 10 KB -> ответ 413
    let data;
    try {
      data = await readBody(req);
    } catch (error) {
      if (error.message === "TOO_LARGE") {
        return sendHtml(
          res,
          413,
          pageStart("Too large") +
            "<h1>413 - Request body is too large</h1>" +
            "<p>The form data must be smaller than 10 KB.</p>" +
            '<p><a href="/">Back to calculator</a></p>' +
            pageEnd(),
        );
      }
      throw error;
    }

    // Проверяем. Есть ошибки -> форма с ошибками и введёнными значениями (400)
    const check = validateInput(data);
    if (!check.ok) {
      return sendHtml(res, 400, formPageHtml(data, check.errors));
    }

    // Считаем, сохраняем, показываем результат
    const result = calculateBingeTime(check.values);
    await storage.addRecord(check.values, result);
    const history = await storage.getHistory(10);

    return sendHtml(res, 200, resultPageHtml(check.values, result, history));
  }

  if (pathname === "/api/calculate") {
    if (req.method !== "GET") {
      return methodNotAllowed(res, "GET");
    }

    const query = parseQuery(req);
    const check = validateInput(query);

    if (!check.ok) {
      return sendJson(res, 400, {
        error: "ValidationError",
        details: check.errors,
      });
    }
    ``;

    const result = calculateBingeTime(check.values);
    const record = await storage.addRecord(check.values, result);

    return sendJson(res, 200, {
      input: check.values,
      result: result,
      calculatedAt: record.createdAt,
    });
  }

  if (pathname === "/api/history") {
    if (req.method === "GET") {
      let limit = 20;
      const query = parseQuery(req);

      if (query.limit !== undefined) {
        limit = Number(query.limit);
        if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
          return sendJson(res, 400, {
            error: "ValidationError",
            details: {
              limit: "Limit must be a whole number between 1 and 100",
            },
          });
        }
      }

      const history = await storage.getHistory(limit);
      return sendJson(res, 200, history);
    }

    if (req.method === "DELETE") {
      await storage.clearHistory();
      res.statusCode = 204;
      return res.end();
    }

    return methodNotAllowed(res, "GET, DELETE");
  }

  if (pathname.startsWith("/api/")) {
    return sendJson(res, 404, { error: "NotFound" });
  }
  return sendHtml(res, 404, "<h1>404 - Page not found</h1>" + FOOTER);
}

const server = http.createServer(async (req, res) => {
  logRequest(req, res);
  try {
    await handleRequest(req, res);
  } catch (error) {
    console.error(error);
    sendHtml(res, 500, "<h1>500 - Server error</h1>" + FOOTER);
  }
});

server.listen(PORT, () => {
  console.log("Server running on http://localhost:" + PORT);
});
