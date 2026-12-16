const http = require("node:http");
const fs = require("node:fs/promises");
const path = require("node:path");

const { sendHtml, sendJson, parseQuery } = require("./lib/http-utils");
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
