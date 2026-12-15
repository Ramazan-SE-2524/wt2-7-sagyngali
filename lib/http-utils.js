function sendHtml(res, statusCode, html) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "text/html; charset=utf-8");
  res.end(html);
}

function sendJson(res, statusCode, data) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.end(JSON.stringify(data));
}

function parseQuery(req) {
  const url = new URL(req.url, "http://localhost");
  return Object.fromEntries(url.searchParams);
}

async function readBody(req) {
  let body = "";
  let size = 0;

  for await (const chunk of req) {
    size = size + chunk.length;

    if (size > 10 * 1024) {
      throw new Error("TOO_LARGE");
    }

    body = body + chunk;
  }

  return Object.fromEntries(new URLSearchParams(body));
}

module.exports = { sendHtml, sendJson, parseQuery, readBody };
