"use strict";

const env = require("../config/env");
const { API } = require("../config/constants");

class ApiBusyError extends Error {
    constructor(message) {
        super(message);
        this.name = "ApiBusyError";
    }
}

const cache = new Map();
let nextSlotAt = 0;

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function throttle() {
    const now = Date.now();
    const slot = Math.max(now, nextSlotAt);
    nextSlotAt = slot + API.requestDelayMs;
    if (slot > now) await sleep(slot - now);
}

function readCache(url) {
    const entry = cache.get(url);
    if (!entry) return null;
    if (Date.now() - entry.storedAt >= API.cacheTtlMs) {
        cache.delete(url);
        return null;
    }
    return entry.data;
}

function writeCache(url, data) {
    if (cache.size >= API.cacheMaxEntries) cache.delete(cache.keys().next().value);
    cache.set(url, { data, storedAt: Date.now() });
}

function hasPayload(data) {
    return ["teams", "events", "results", "event"].some((key) => Array.isArray(data[key]) && data[key].length > 0);
}

function buildUrl(endpoint, params = {}) {
    const url = new URL(`${API.baseUrl}/${env.sportsApiKey}/${endpoint}`);
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    return url.toString();
}

async function fetchJson(url) {
    const cached = readCache(url);
    if (cached) return cached;

    await throttle();
    const response = await fetch(url, { signal: AbortSignal.timeout(API.timeoutMs) });
    const raw = await response.text();

    let data;
    try {
        data = JSON.parse(raw);
    } catch {
        throw new ApiBusyError(`Unexpected API response: ${raw.slice(0, 60)}`);
    }

    if (data && hasPayload(data)) writeCache(url, data);
    return data || {};
}

const list = (value) => (Array.isArray(value) ? value : []);

const searchTeams = async (name) => list((await fetchJson(buildUrl("searchteams.php", { t: name }))).teams);
const searchTeamsInLeague = async (league) => list((await fetchJson(buildUrl("search_all_teams.php", { l: league }))).teams);
const lookupTeam = async (id) => list((await fetchJson(buildUrl("lookupteam.php", { id }))).teams)[0] || null;
const lastEvents = async (teamId) => list((await fetchJson(buildUrl("eventslast.php", { id: teamId }))).results);
const searchEvents = async (query) => list((await fetchJson(buildUrl("searchevents.php", { e: query }))).event);
const seasonEvents = async (leagueId, season) => list((await fetchJson(buildUrl("eventsseason.php", { id: leagueId, s: season }))).events);

function primeTeamLookup(teams) {
    for (const team of teams) {
        if (team && team.idTeam) writeCache(buildUrl("lookupteam.php", { id: team.idTeam }), { teams: [team] });
    }
}

module.exports = {
    ApiBusyError,
    searchTeams,
    searchTeamsInLeague,
    lookupTeam,
    lastEvents,
    searchEvents,
    seasonEvents,
    primeTeamLookup
};
