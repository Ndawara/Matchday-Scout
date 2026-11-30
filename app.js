"use strict";

const path = require("path");
const express = require("express");

const config = require("./config/constants");
const teamRoutes = require("./routes/teamRoutes");
const securityHeaders = require("./middleware/security");
const viewLocals = require("./middleware/viewLocals");
const { notFound, errorHandler } = require("./middleware/errorHandler");
const { initials } = require("./utils/text");

function createApp() {
    const app = express();

    app.disable("x-powered-by");
    app.set("view engine", "ejs");
    app.set("views", path.join(__dirname, "views"));

    // Reference data 
    app.locals.options = {
        sports: config.SPORTS,
        frequentCountries: config.FREQUENT_COUNTRIES,
        countries: config.COUNTRIES,
        priorities: config.PRIORITIES,
        tacticalTags: config.TACTICAL_TAGS,
        noteMaxLength: config.LIMITS.note
    };
    app.locals.initials = initials;

    app.use(securityHeaders);
    app.use(express.urlencoded({ extended: false, limit: "20kb" }));
    app.use(express.static(path.join(__dirname, "public"), { maxAge: "7d" }));
    app.use(viewLocals);

    app.get("/healthz", (req, res) => res.json({ status: "ok" }));
    app.use("/", teamRoutes);

    app.use(notFound);
    app.use(errorHandler);
    return app;
}

module.exports = createApp;
