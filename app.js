const express = require("express");
const path = require("node:path");

const logger = require("./middlewares/logger");
const pagesRoutes = require("./routes/pages.routes");

const app = express();

app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));

app.use(express.urlencoded({ extended: false }));
app.use(express.static(path.join(__dirname, "public")));

app.use(logger);

app.use("/", pagesRoutes);

module.exports = app;
