# wt2-7-sagyngali

**Variant 7 — Movie and TV Watchlist**
Assignment 1: Server-Side Programming Fundamentals with Node.js

Author: Ramazan Sagyngali · Student ID: 250801
Group - SE-2524

## About

A small web service written with plain Node.js (no Express, no packages).
The user enters a TV show's episodes, episode length, hours per day and a start date.
The server validates the input, calculates the **binge time** and saves every result
to `data/history.json`.

The calculator returns:

- total watch time (h:min)
- days needed
- finish date
- category: **weekend** (≤ 2 days), **week** (3–7 days), **long run** (8+ days)

## How to install and run

Requirements: Node.js (LTS), npm.

```bash
git clone https://github.com/Ramazan-SE-2524/wt2-7-sagyngali.git
cd wt2-7-sagyngali
npm install
npm test
npm start
```

Then open http://localhost:3000

For development (restarts on every save):

```bash
npm run dev
```

## Environment variables

| Variable | Default | Description                |
| -------- | ------- | -------------------------- |
| `PORT`   | `3000`  | Port the server listens on |

See `.env.example`.

## Endpoints

| Method       | Path             | Input                                                          | Success                       | Errors                                 |
| ------------ | ---------------- | -------------------------------------------------------------- | ----------------------------- | -------------------------------------- |
| GET          | `/`              | —                                                              | 200, HTML form                | —                                      |
| GET          | `/style.css`     | —                                                              | 200, CSS                      | —                                      |
| POST         | `/calculate`     | form body (`x-www-form-urlencoded`)                            | 200, HTML result page         | 400 form with errors, 413 body > 10 KB |
| GET          | `/api/calculate` | query: `episodes`, `episodeLength`, `hoursPerDay`, `startDate` | 200, JSON result              | 400 JSON `ValidationError`             |
| GET          | `/api/history`   | `?limit=` (1–100, default 20)                                  | 200, JSON array, newest first | 400 invalid limit                      |
| DELETE       | `/api/history`   | —                                                              | 204, empty body               | —                                      |
| GET          | `/about`         | —                                                              | 200, HTML about page          | —                                      |
| any          | unknown path     | —                                                              | —                             | 404 (HTML, or JSON for `/api/...`)     |
| wrong method | known path       | —                                                              | —                             | 405 with `Allow` header                |

Example: `GET /api/calculate?episodes=8&episodeLength=50&hoursPerDay=4&startDate=2026-12-10`

```json
{
  "input": {
    "episodes": 8,
    "episodeLength": 50,
    "hoursPerDay": 4,
    "startDate": "2026-12-10"
  },
  "result": {
    "totalMinute": 400,
    "totalTime": "6:40",
    "daysNeeded": 2,
    "finishDate": "2026-12-11",
    "category": "weekend"
  },
  "calculatedAt": "2026-12-16T14:27:00.000Z"
}
```

## Validation rules

The same limits are used in the HTML form and on the server.

| Field           | Rule                             |
| --------------- | -------------------------------- |
| `episodes`      | whole number, 1–5000             |
| `episodeLength` | whole number, 1–600 minutes      |
| `hoursPerDay`   | 0.5–24, step 0.5                 |
| `startDate`     | real date in format `YYYY-MM-DD` |

## Project structure

```
server.js              server, routing, logging, HTML pages
lib/calculator.js      pure function: input -> result
lib/validate.js        validation, returns { ok, values, errors }
lib/storage.js         reads and writes data/history.json (fs/promises, write queue)
lib/http-utils.js      sendHtml, sendJson, readBody, parseQuery
public/index.html      form page
public/style.css       styles
tests/calculator.test.js
```

## Screenshots

Form:

![Form](screenshots/form.png)

Result page:

![Result](screenshots/result.png)

Validation errors (400):

![Errors](screenshots/error-400.png)

Postman, `GET /api/calculate`:

![Postman](screenshots/postman-calculate.png)

## Decisions

The card for variant 7 does not give the border for "week", so I chose 3–7 days (one week); 8 days and more is "long run".
The start day counts as the first day of watching, so the finish date is start date + (days needed − 1).
Dates are calculated in UTC so the time zone of the computer cannot move the date by one day.
Hours per day must be a multiple of 0.5, so `hours × 60` is always a whole number of minutes.
Writes to `history.json` go through a promise queue, so two requests at the same time cannot overwrite each other.
