"use strict";

const Team = require("../models/Team");
const {
    SPORT_VALUES, PRIORITIES, TACTICAL_TAGS, DEFAULTS, LIMITS
} = require("../config/constants");
const sportsApi = require("../services/sportsApi");
const searchService = require("../services/searchService");
const { mapApiTeam } = require("../services/teamMapper");
const { syncTeamMatches, findHeadToHeadMatches, resultFor } = require("../services/matchService");
const { computeTeamForm, summariseHeadToHead, buildComparisonRows } = require("../services/statsService");
const HttpError = require("../utils/httpError");
const { isApiId, oneOf, cleanText } = require("../utils/validation");

const ALL = "ALL";

// Input readers

function readFilters(query) {
    return {
        sport: oneOf(query.sport, [ALL, ...SPORT_VALUES], ALL),
        country: cleanText(query.country, LIMITS.country) || ALL,
        priority: oneOf(query.priority, [ALL, ...PRIORITIES], ALL)
    };
}

function toMongoFilter(filters) {
    const mongoFilter = {};
    for (const key of ["sport", "country", "priority"]) {
        if (filters[key] !== ALL) mongoFilter[key] = filters[key];
    }
    return mongoFilter;
}

function readScoutingFields(body) {
    const fields = {
        priority: oneOf(body.priority, PRIORITIES, undefined),
        tacticalTag: oneOf(body.tacticalTag, TACTICAL_TAGS, undefined),
        userNote: cleanText(body.userNote, LIMITS.note)
    };
    return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

// Shared view data

async function loadHomeData(filters) {
    const [teams, totalCount, savedCountries] = await Promise.all([
        Team.find(toMongoFilter(filters)).sort({ createdAt: -1 }).lean(),
        Team.countDocuments(),
        Team.distinct("country")
    ]);
    return {
        teams,
        totalCount,
        savedCountries: savedCountries.filter(Boolean).sort(),
        filters
    };
}

const defaultFilters = () => ({ sport: ALL, country: ALL, priority: ALL });

// Handlers

async function showHome(req, res) {
    const data = await loadHomeData(readFilters(req.query));
    res.render("index", { ...data, search: null });
}

async function searchTeams(req, res) {
    const query = cleanText(req.query.q, LIMITS.searchQuery);
    if (!query) return res.redirect("/");

    const sport = oneOf(req.query.sport, [ALL, ...SPORT_VALUES], ALL);
    const country = cleanText(req.query.country, LIMITS.country);
    const outcome = await searchService.findTeams({ query, sport, country });

    // Flag results
    const ids = outcome.results.map((item) => item.team.idTeam);
    const saved = await Team.find({ apiTeamId: { $in: ids } }).select("apiTeamId").lean();
    const savedById = new Map(saved.map((team) => [team.apiTeamId, String(team._id)]));
    const results = outcome.results.map((item) => ({ ...item, savedId: savedById.get(item.team.idTeam) || null }));

    const data = await loadHomeData(defaultFilters());
    res.render("index", { ...data, search: { query, sport, country, ...outcome, results } });
}

async function saveTeam(req, res) {
    const apiTeamId = typeof req.body.apiTeamId === "string" ? req.body.apiTeamId.trim() : "";
    if (!isApiId(apiTeamId)) throw new HttpError(400, "The team identifier is not valid.");

    const scouting = readScoutingFields(req.body);
    const existing = await Team.findOne({ apiTeamId });

    if (existing) {
        existing.set(Object.fromEntries(Object.entries(scouting).filter(([, value]) => value !== "")));
        await existing.save();
        return res.redirect("/?notice=saved_existing");
    }

    let apiTeam = null;
    try {
        apiTeam = await sportsApi.lookupTeam(apiTeamId);
    } catch (err) {
        console.warn("Team lookup failed:", err.message);
    }
    if (!apiTeam) return res.redirect("/?notice=lookup_failed");

    const team = await Team.create({
        ...mapApiTeam(apiTeam),
        priority: DEFAULTS.priority,
        tacticalTag: DEFAULTS.tacticalTag,
        ...scouting
    });

    try {
        await syncTeamMatches(team);
    } catch (err) {
        console.warn("Initial match sync failed:", err.message);
    }
    res.redirect("/?notice=saved");
}

async function showTeam(req, res) {
    const team = await Team.findById(req.params.id);
    if (!team) throw new HttpError(404, "This team is not in your list.");

    const matches = await syncTeamMatches(team);
    res.render("details", {
        team,
        matches: matches.map((match) => ({ ...match, result: resultFor(match, team) })),
        record: computeTeamForm(team, matches)
    });
}

async function compareTeams(req, res) {
    const allTeams = await Team.find().sort({ name: 1 });
    const byId = new Map(allTeams.map((team) => [String(team._id), team]));
    const team1 = byId.get(req.query.team1Id) || allTeams[0] || null;
    const team2 = byId.get(req.query.team2Id) || allTeams[1] || null;

    const view = { allTeams, team1, team2, rows: [], h2hMatches: [] };

    if (team1 && team2) {
        const sameTeam = team1.id === team2.id;
        const matches1 = await syncTeamMatches(team1);
        const matches2 = sameTeam ? matches1 : await syncTeamMatches(team2);
        const form1 = computeTeamForm(team1, matches1);
        const form2 = computeTeamForm(team2, matches2);

        view.h2hMatches = sameTeam ? [] : await findHeadToHeadMatches(team1, team2, [...matches1, ...matches2]);
        const h2h = summariseHeadToHead(team1, team2, view.h2hMatches);
        view.rows = buildComparisonRows(team1, team2, form1, form2, h2h);
    }

    res.render("compare", view);
}

async function updateTeam(req, res) {
    const scouting = readScoutingFields(req.body);
    const team = await Team.findByIdAndUpdate(req.params.id, scouting, { runValidators: true });
    if (!team) throw new HttpError(404, "This team is not in your list.");
    res.redirect(`/team/${team.id}?notice=updated`);
}

async function removeTeam(req, res) {
    await Team.findByIdAndDelete(req.params.id);
    res.redirect("/?notice=removed");
}

module.exports = { showHome, searchTeams, saveTeam, showTeam, compareTeams, updateTeam, removeTeam };
