"use strict";

const mongoose = require("mongoose");
const { PRIORITIES, TACTICAL_TAGS, DEFAULTS, LIMITS } = require("../config/constants");

const matchSchema = new mongoose.Schema({
    idEvent: String,
    dateEvent: String,
    strLeague: String,
    strHomeTeam: String,
    strAwayTeam: String,
    intHomeScore: String,
    intAwayScore: String,
    idHomeTeam: String,
    idAwayTeam: String
}, { _id: false });

const teamSchema = new mongoose.Schema({
    // Identity from Thesportsdb
    apiTeamId: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    sport: { type: String, default: DEFAULTS.sport },
    country: String,
    league: String,
    league2: String,
    league3: String,
    idLeague: String,
    idLeague2: String,
    idLeague3: String,
    stadium: String,
    stadiumCapacity: String,
    formedYear: String,
    badge: String,
    banner: String,
    jersey: String,
    description: String,

    priority: { type: String, enum: PRIORITIES, default: DEFAULTS.priority },
    tacticalTag: { type: String, enum: TACTICAL_TAGS, default: DEFAULTS.tacticalTag },
    userNote: { type: String, trim: true, maxlength: LIMITS.note, default: "" },

    matches: [matchSchema],
    lastSyncedAt: Date,
    createdAt: { type: Date, default: Date.now }
});

const Team = mongoose.model("Team", teamSchema);

Team.on("index", (err) => {
    if (err) console.warn("Team index warning:", err.message);
});

module.exports = Team;
