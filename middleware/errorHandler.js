"use strict";

const HttpError = require("../utils/httpError");

function notFound(req, res, next) {
    next(new HttpError(404, "The page you requested does not exist."));
}

function errorHandler(err, req, res, next) {
    const status = err.status || 500;
    if (status >= 500) console.error(err);

    const message = status < 500
        ? err.message
        : "Something went wrong on our side. Please try again in a moment.";

    res.status(status).render("error", { status, message });
}

module.exports = { notFound, errorHandler };
