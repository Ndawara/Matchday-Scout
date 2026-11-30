"use strict";

const sportsApi = require("./sportsApi");
const {
    SEARCH, SEARCH_ALIASES, FALLBACK_LEAGUES_BY_SPORT, COUNTRY_SYNONYMS
} = require("../config/constants");
const { normalizeText, getSimilarity } = require("../utils/text");

function countryMatches(apiCountry, selected) {
    if (!selected) return true;
    const wanted = normalizeText(selected);
    const accepted = COUNTRY_SYNONYMS[wanted] || [wanted];
    return accepted.includes(normalizeText(apiCountry));
}

function scoreTeam(team, queries) {
    const names = [team.strTeam, ...String(team.strTeamAlternate || "").split(",")].filter(Boolean);
    let best = 0;
    for (const query of queries) {
        for (const name of names) best = Math.max(best, getSimilarity(query, name));
    }
    return Math.round(best * 100);
}

/**
 * Search teams and rank them.
 * @returns {{results: object[], isSuggestion: boolean, message: ?{type: string, text: string}}}
 */
async function findTeams({ query, sport, country }) {
    const resolved = SEARCH_ALIASES[normalizeText(query)] || query;
    const candidates = new Map();
    let apiBusy = false;

    try {
        for (const team of await sportsApi.searchTeams(resolved)) candidates.set(team.idTeam, team);
    } catch (err) {
        console.error("Search warning:", err.message);
        apiBusy = true;
    }

    const fallbackLeague = FALLBACK_LEAGUES_BY_SPORT[sport];
    if (!apiBusy && candidates.size === 0 && fallbackLeague) {
        try {
            for (const team of await sportsApi.searchTeamsInLeague(fallbackLeague)) candidates.set(team.idTeam, team);
        } catch (err) {
            console.warn("League fallback:", err.message);
        }
    }

    sportsApi.primeTeamLookup(Array.from(candidates.values()));

    const similar = Array.from(candidates.values())
        .map((team) => ({ team, similarity: scoreTeam(team, [query, resolved]) }))
        .filter((item) => item.similarity >= SEARCH.minSimilarity)
        .sort((a, b) => b.similarity - a.similarity);

    const filtered = similar.filter(({ team }) =>
        (sport === "ALL" || team.strSport === sport) && countryMatches(team.strCountry, country));

    if (apiBusy) {
        return {
            results: [],
            isSuggestion: false,
            message: { type: "error", text: "TheSportsDB is temporarily busy. Wait about ten seconds, then search again." }
        };
    }
    if (filtered.length > 0) {
        return { results: filtered.slice(0, SEARCH.maxResults), isSuggestion: false, message: null };
    }
    if (similar.length > 0) {
        return {
            results: similar.slice(0, SEARCH.maxResults),
            isSuggestion: true,
            message: { type: "info", text: `Nothing matches your filters. These teams have a similar name to "${query}":` }
        };
    }
    return {
        results: [],
        isSuggestion: false,
        message: { type: "info", text: `No team found for "${query}". Check the spelling or choose another sport.` }
    };
}

module.exports = { findTeams };
