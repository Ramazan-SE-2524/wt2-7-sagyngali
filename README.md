# wt2-7-sagyngali

**Variant 7 — Movie and TV Watchlist**
Assignment 2: Web Application Architecture with Express

Author: Ramazan Sagyngali · Student ID: 250801

## About

A web application written with Express 5 and EJS. The user keeps a list of movies and series:
adds, edits, deletes, searches, filters and sorts them. The binge time calculator from
Assignment 1 is one more page. Data is stored in `data/shows.json`.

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

For development (restarts when the code changes): `npm run dev`

## Environment variables

| Variable | Default | Description |
|---|---|---|
| `PORT` | `3000` | Port the server listens on |

## Pages

| Method | Path | Purpose | Success | Errors |
|---|---|---|---|---|
| GET | `/` | Home | 200 | — |
| GET | `/about` | Name, student ID, variant | 200 | — |
| GET | `/shows` | List with search, filter and sort | 200 | 400 |
| GET | `/shows/new` | Empty form | 200 | — |
| POST | `/shows` | Create | 303 to `/shows/:id` | 400, 409 |
| GET | `/shows/:id` | Details | 200 | 404 |
| GET | `/shows/:id/edit` | Filled form | 200 | 404 |
| POST | `/shows/:id` | Update | 303 to `/shows/:id` | 400, 404, 409 |
| POST | `/shows/:id/delete` | Delete after `confirm()` | 303 to `/shows` | 404 |
| GET | `/calculator` | Binge time calculator | 200 | 400 |

## JSON endpoints

| Method | Path | Success | Errors |
|---|---|---|---|
| GET | `/api/shows` | 200, array, same filters as the page | 400 |
| GET | `/api/shows/:id` | 200, object | 404 |
| GET | `/api/calculate` | 200, calculator result | 400 |

## Search, filter and sort

| Parameter | Values |
|---|---|
| `q` | text, searches in title and genres |
| `type` | `movie`, `series` |
| `status` | `plan`, `watching`, `done`, `dropped` |
| `sort` | `title`, `year`, `rating` |
| `order` | `asc`, `desc` |

Example: `/shows?type=series&sort=year&order=desc`. Any other value returns 400.

## Fields of a show

| Field | Rule |
|---|---|
| `title` | text, 2–200 characters |
| `type` | `movie` or `series` |
| `year` | whole number, 1888–2100 |
| `genres` | at least one, separated by commas |
| `status` | `plan`, `watching`, `done`, `dropped` |
| `rating` | whole number 1–10, optional |

## Business rule

The same show cannot be added twice. If a show with the same title (upper and lower case are equal)
and the same year already exists, the service throws a conflict error and the server answers
**409 Conflict**. The form is shown again with a message and the entered values.
The rule works for create and update and is in `services/shows.service.js`.

## Project structure

```
server.js          starts the server
app.js             creates and configures the app
routes/            which URL calls which function
controllers/       reads req, sends res
services/          search, sort, business rule
models/            shows.repository.js (JSON file), show.schema.js (field rules)
middlewares/       logger, validate, load-item, not-found, error-handler
views/             EJS pages and partials
public/            styles
lib/               calculator and its validation from A1, create-error.js
data/shows.json    data
tests/             calculator tests from A1
```

## Screenshots

List with filters:

![List](screenshots/a2-list-filters.png)

Form with errors (400):

![Form errors](screenshots/a2-form-errors.png)

Business rule (409):

![Conflict](screenshots/a2-conflict-409.png)

Details:

![Details](screenshots/a2-details.png)

404 page:

![404](screenshots/a2-404.png)

`<script>` test, the title is shown as text and no alert appears:

![Script test](screenshots/a2-script-test.png)

## Decisions

Only the repository works with the JSON file, so in Assignment 3 only this layer changes to PostgreSQL.
The services do not know about HTTP: they throw an error with a name, and the error handler turns the name into a status code.
One schema is used for create, for update and for the limits in the HTML form, so the client and server rules are always the same.
Reads and writes of the file go through a queue, so requests at the same time do not lose data.
Genres are one text field separated by commas, because it is simple for the user and is stored as an array.
