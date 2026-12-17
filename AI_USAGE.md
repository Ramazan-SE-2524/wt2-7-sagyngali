# AI usage

Tool: Claude (Anthropic)

## What I used AI for

- **Setup:** explanation of how to install Node.js, Git, Postman and set up VS Code.
- **Calculator and tests:** Claude explained the formula step by step. I typed `calculator.js` and `calculator.test.js` myself and checked every expected value by hand. The tests found a bug in my code (finish date), which I fixed.
- **Validation, http-utils, storage:** Claude explained each function line by line. I typed the code myself; Claude checked it and pointed out my typos.
- **server.js:** I wrote the first two parts (pages, 404/405, API routes) with explanations. Claude fixed my typos and wrong brackets in the API part and wrote the form submission part (`POST /calculate`, result page, 400 and 413 pages, `escapeHtml`) and the extra styles.

## What I did myself

- Typed most of the code and ran every step (`node`, `npm test`, `npm run dev`).
- Tested all routes in the browser and in Postman.
- Checked the calculator results by hand.
- Made all commits and screenshots.

## What I learned

How an HTTP request travels to the server and back, status codes and Content-Type, reading the request body as a stream, server-side validation, async/await with fs/promises, and testing a pure function with `node:test`.
