"use strict";

const { NOTICES } = require("../config/constants");

function viewLocals(req, res, next) {
    const key = typeof req.query.notice === "string" ? req.query.notice : "";
    res.locals.notice = Object.hasOwn(NOTICES, key) ? NOTICES[key] : null;
    next();
}

module.exports = viewLocals;
