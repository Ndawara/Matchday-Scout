"use strict";

const express = require("express");
const controller = require("../controllers/teamController");
const HttpError = require("../utils/httpError");
const { isObjectId } = require("../utils/validation");

const router = express.Router();

router.param("id", (req, res, next, id) => {
    if (!isObjectId(id)) return next(new HttpError(404, "This team is not in your list."));
    next();
});

router.get("/", controller.showHome);
router.get("/search", controller.searchTeams);
router.get("/compare", controller.compareTeams);
router.get("/team/:id", controller.showTeam);

router.post("/add", controller.saveTeam);
router.post("/update/:id", controller.updateTeam);
router.post("/delete/:id", controller.removeTeam);

module.exports = router;
