"use strict";

const sportsApi = require("./sportsApi");
const { SYNC_TTL_MS } = require("../config/constants");
const { normalizeText, toEventSlug } = require("../utils/text");

/* ---------- Pure helpers ---------- */

const sameName = (a, b) => normalizeText(a) === normalizeText(b);

function isHomeTeam(match, team) {
    return match.idHomeTeam === team.apiTeamId || sameName(match.strHomeTeam, team.name);
}

function isAwayTeam(match, team) {
    return match.idAwayTeam === team.apiTeamId || sameName(match.strAwayTeam, team.name);
}

const isTeamInMatch = (match, team) => isHomeTeam(match, team) || isAwayTeam(match, team);

const hasScore = (event) =>
    [event.intHomeScore, event.intAwayScore].every((score) => score !== null && score !== undefined && score !== "");

/** Normalise an API event into the shape stored in the database. Returns null when unusable. */
function toMatchRecord(event, fallbackLeague = "") {
    if (!event || !event.idEvent || !hasScore(event)) return null;
    return {
        idEvent: event.idEvent,
        dateEvent: event.dateEvent || "",
        strLeague: event.strLeague || fallbackLeague,
        strHomeTeam: event.strHomeTeam,
        strAwayTeam: event.strAwayTeam,
        intHomeScore: String(event.intHomeScore),
        intAwayScore: String(event.intAwayScore),
        idHomeTeam: event.idHomeTeam || "",
        idAwayTeam: event.idAwayTeam || ""
    };
}

const byDateDescending = (a, b) => (Date.parse(b.dateEvent) || 0) - (Date.parse(a.dateEvent) || 0);

const toPlainMatches = (matches) =>
    Array.from(matches || [], (m) => (typeof m.toObject === "function" ? m.toObject() : m));

/** "W", "D" or "L" from the point of view of team, or null if the score is unreadable. */
function resultFor(match, team) {
    const home = parseInt(match.intHomeScore, 10);
    const away = parseInt(match.intAwayScore, 10);
    if (Number.isNaN(home) || Number.isNaN(away)) return null;
    if (home === away) return "D";
    const teamWon = isHomeTeam(match, team) ? home > away : away > home;
    return teamWon ? "W" : "L";
}

/** Season labels the API expects, derived from today's date. */
function getSeasonsForSport(sport, now = new Date()) {
    const year = now.getFullYear();
    const startYear = now.getMonth() >= 6 ? year : year - 1; // seasons start around July
    if (sport === "Baseball") return [String(year), String(year - 1)];
    if (sport === "American Football") return [String(startYear), String(startYear - 1), `${startYear}-${startYear + 1}`];
    return [`${startYear}-${startYear + 1}`, `${startYear - 1}-${startYear}`];
}

/*API-backed opers*/

async function syncTeamMatches(team, { force = false } = {}) {
    const stored = toPlainMatches(team.matches);
    const isFresh = team.lastSyncedAt && Date.now() - team.lastSyncedAt.getTime() < SYNC_TTL_MS;
    if (isFresh && !force) return stored.sort(byDateDescending);

    const matches = new Map(stored.filter((m) => m.idEvent).map((m) => [m.idEvent, m]));
    let successfulCalls = 0;

    const attempt = async (label, task) => {
        try {
            const events = await task();
            successfulCalls++;
            return events;
        } catch (err) {
            console.warn(`${label}:`, err.message);
            return [];
        }
    };

    const keep = (events, filter = () => true) => {
        for (const event of events) {
            if (!filter(event)) continue;
            const record = toMatchRecord(event, team.league);
            if (record) matches.set(record.idEvent, record);
        }
    };

    keep(await attempt("eventslast", () => sportsApi.lastEvents(team.apiTeamId)));

    keep(
        await attempt("searchevents", () => sportsApi.searchEvents(toEventSlug(team.name))),
        (event) => (!event.strSport || event.strSport === team.sport) && isTeamInMatch(event, team)
    );

    if (team.idLeague) {
        for (const season of getSeasonsForSport(team.sport)) {
            keep(
                await attempt("eventsseason", () => sportsApi.seasonEvents(team.idLeague, season)),
                (event) => isTeamInMatch(event, team)
            );
        }
    }

    const sorted = Array.from(matches.values()).sort(byDateDescending);

    if (successfulCalls > 0) {
        team.matches = sorted;
        team.lastSyncedAt = new Date();
        await team.save();
    }
    return sorted;
}

async function findHeadToHeadMatches(team1, team2, knownMatches) {
    const found = new Map();
    const involvesBoth = (m) => isTeamInMatch(m, team1) && isTeamInMatch(m, team2);

    for (const match of knownMatches) if (involvesBoth(match)) found.set(match.idEvent, match);

    const slug1 = toEventSlug(team1.name);
    const slug2 = toEventSlug(team2.name);
    for (const query of [`${slug1}_vs_${slug2}`, `${slug2}_vs_${slug1}`]) {
        try {
            for (const event of await sportsApi.searchEvents(query)) {
                const record = toMatchRecord(event);
                if (record && involvesBoth(record)) found.set(record.idEvent, record);
            }
        } catch (err) {
            console.warn("head-to-head search:", err.message);
        }
    }
    return Array.from(found.values()).sort(byDateDescending);
}

module.exports = {
    isHomeTeam,
    isTeamInMatch,
    resultFor,
    getSeasonsForSport,
    syncTeamMatches,
    findHeadToHeadMatches
};
