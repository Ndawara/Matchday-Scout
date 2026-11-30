"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
require("./helpers"); 

const { normalizeText, getSimilarity, toEventSlug } = require("../utils/text");
const { isObjectId, isApiId, oneOf, cleanText } = require("../utils/validation");
const { resultFor, getSeasonsForSport } = require("../services/matchService");
const { computeTeamForm, summariseHeadToHead } = require("../services/statsService");

const lakers = { apiTeamId: "1", name: "Los Angeles Lakers" };
const celtics = { apiTeamId: "2", name: "Boston Celtics" };
const game = (home, away, h, a) => ({
    idEvent: `${home.apiTeamId}${away.apiTeamId}${h}${a}`,
    idHomeTeam: home.apiTeamId, strHomeTeam: home.name,
    idAwayTeam: away.apiTeamId, strAwayTeam: away.name,
    intHomeScore: String(h), intAwayScore: String(a)
});

test("normalizeText removes accents, case and punctuation", () => {
    assert.equal(normalizeText("  Atlético Madrid! "), "atletico madrid");
    assert.equal(normalizeText(null), "");
});

test("getSimilarity ranks exact, partial and unrelated names", () => {
    assert.equal(getSimilarity("lakers", "Lakers"), 1);
    assert.equal(getSimilarity("lakers", "Los Angeles Lakers"), 0.92);
    assert.ok(getSimilarity("barcelon", "Barcelona") > 0.65);
    assert.ok(getSimilarity("arsenal", "Chelsea") < 0.3);
});

test("toEventSlug joins words with underscores", () => {
    assert.equal(toEventSlug(" Real  Madrid "), "Real_Madrid");
});

test("validation helpers", () => {
    assert.ok(isObjectId("64b7f0c2a1b2c3d4e5f60718"));
    assert.ok(!isObjectId("../etc/passwd"));
    assert.ok(!isObjectId({ $ne: "" }));
    assert.ok(isApiId("133604"));
    assert.ok(!isApiId("12; DROP"));
    assert.equal(oneOf("Hot Form", ["Hot Form"], "x"), "Hot Form");
    assert.equal(oneOf(["Hot Form"], ["Hot Form"], "x"), "x");
    assert.equal(cleanText("  hello  ", 3), "hel");
    assert.equal(cleanText({ a: 1 }, 10), "");
});

test("resultFor reads the score from the team's point of view", () => {
    assert.equal(resultFor(game(lakers, celtics, 100, 90), lakers), "W");
    assert.equal(resultFor(game(lakers, celtics, 100, 90), celtics), "L");
    assert.equal(resultFor(game(celtics, lakers, 88, 88), lakers), "D");
    assert.equal(resultFor({ intHomeScore: "x", intAwayScore: "1" }, lakers), null);
});

test("computeTeamForm totals results and goals", () => {
    const matches = [game(lakers, celtics, 100, 90), game(celtics, lakers, 99, 101), game(celtics, lakers, 110, 100)];
    assert.deepEqual(computeTeamForm(lakers, matches), {
        played: 3, wins: 2, draws: 0, losses: 1, scored: 301, conceded: 299
    });
});

test("summariseHeadToHead counts wins, draws and goals for each side", () => {
    const matches = [game(lakers, celtics, 100, 90), game(celtics, lakers, 99, 99), game(celtics, lakers, 110, 100)];
    assert.deepEqual(summariseHeadToHead(lakers, celtics, matches), {
        team1Wins: 1, team2Wins: 1, draws: 1, team1Goals: 299, team2Goals: 299
    });
});

test("getSeasonsForSport follows the calendar", () => {
    const november = new Date("2026-11-30");
    const march = new Date("2027-03-10");
    assert.deepEqual(getSeasonsForSport("Soccer", november), ["2026-2027", "2025-2026"]);
    assert.deepEqual(getSeasonsForSport("Soccer", march), ["2026-2027", "2025-2026"]);
    assert.deepEqual(getSeasonsForSport("Baseball", november), ["2026", "2025"]);
    assert.deepEqual(getSeasonsForSport("American Football", november), ["2026", "2025", "2026-2027"]);
});
