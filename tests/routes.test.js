"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");
const { installFakeTeamModel, apiTeam } = require("./helpers");

const fakeTeam = installFakeTeamModel();
const sportsApi = require("../services/sportsApi");
const createApp = require("../app");

const lakers = apiTeam("1", "Los Angeles Lakers");
const celtics = apiTeam("2", "Boston Celtics");
const event = (id, date, h, a, hs, as) => ({
    idEvent: id, dateEvent: date, strLeague: "NBA", strSport: "Basketball",
    idHomeTeam: h.idTeam, strHomeTeam: h.strTeam, idAwayTeam: a.idTeam, strAwayTeam: a.strTeam,
    intHomeScore: hs, intAwayScore: as
});

// Stub the network layer
sportsApi.searchTeams = async (name) => (/lakers/i.test(name) ? [lakers] : /xss/i.test(name) ? [apiTeam("9", "XSS <script>alert(1)</script>")] : []);
sportsApi.searchTeamsInLeague = async () => [];
sportsApi.lookupTeam = async (id) => ({ 1: lakers, 2: celtics }[id] || null);
sportsApi.lastEvents = async (id) => (id === "1" ? [event("e1", "2026-11-01", lakers, celtics, "110", "100")] : [event("e1", "2026-11-01", lakers, celtics, "110", "100")]);
sportsApi.searchEvents = async (q) => (/_vs_/.test(q) ? [event("e2", "2026-10-20", celtics, lakers, "95", "99")] : []);
sportsApi.seasonEvents = async () => [];

let server;
let base;
test.before(async () => {
    server = createApp().listen(0);
    base = `http://127.0.0.1:${server.address().port}`;
});
test.after(() => server.close());

const get = (path) => fetch(base + path, { redirect: "manual" });
const post = (path, body) => fetch(base + path, {
    method: "POST", redirect: "manual",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams(body)
});

test("home page renders with the empty state and security headers", async () => {
    const res = await get("/");
    const html = await res.text();
    assert.equal(res.status, 200);
    assert.match(html, /Find a team/);
    assert.match(html, /You have not saved any team yet/);
    assert.ok(res.headers.get("content-security-policy").includes("default-src 'self'"));
    assert.equal(res.headers.get("x-powered-by"), null);
});

test("search shows ranked results with a save form", async () => {
    const html = await (await get("/search?q=lakers&sport=Basketball")).text();
    assert.match(html, /Los Angeles Lakers/);
    assert.match(html, /Save this team/);
    assert.match(html, /name="apiTeamId" value="1"/);
});

test("search output is escaped", async () => {
    const html = await (await get("/search?q=xss")).text();
    assert.ok(!html.includes("<script>alert(1)</script>"));
    assert.match(html, /&lt;script&gt;/);
});

test("saving a team stores it, syncs matches and redirects with a notice", async () => {
    const res = await post("/add", { apiTeamId: "1", priority: "Hot Form", tacticalTag: "Solid Defense", userNote: "Watch the bench" });
    assert.equal(res.status, 302);
    assert.equal(res.headers.get("location"), "/?notice=saved");
    assert.equal(fakeTeam.store.length, 1);
    assert.equal(fakeTeam.store[0].priority, "Hot Form");
    assert.equal(fakeTeam.store[0].matches.length, 1);

    const html = await (await get("/?notice=saved")).text();
    assert.match(html, /The team was saved to your list/);
    assert.match(html, /Watch the bench/);
});

test("an already saved team is flagged in search results", async () => {
    const html = await (await get("/search?q=lakers")).text();
    assert.match(html, /Already saved, open it/);
});

test("invalid input is rejected", async () => {
    assert.equal((await post("/add", { apiTeamId: "1; DROP" })).status, 400);
    assert.equal((await get("/team/not-an-id")).status, 404);
    assert.equal((await get("/nowhere")).status, 404);
    assert.ok(!(await (await get("/?notice=<b>x</b>")).text()).includes("<b>x</b>"));
});

test("team page shows the record and the match table", async () => {
    const id = fakeTeam.store[0]._id;
    const html = await (await get(`/team/${id}`)).text();
    assert.match(html, /Match history \(1\)/);
    assert.match(html, /110 - 100/);
    assert.match(html, /outcome--w/);
});

test("compare page builds the side-by-side table and direct matches", async () => {
    await post("/add", { apiTeamId: "2" });
    assert.equal(fakeTeam.store.length, 2);

    const [a, b] = fakeTeam.store;
    const html = await (await get(`/compare?team1Id=${a._id}&team2Id=${b._id}`)).text();
    assert.match(html, /Side by side/);
    assert.match(html, /Direct matches \(2\)/);
    assert.match(html, /is-leading/);
});

test("update validates enums, then delete removes the team", async () => {
    const id = fakeTeam.store[0]._id;
    const res = await post(`/update/${id}`, { priority: "Not allowed", tacticalTag: "Solid Defense", userNote: "New note" });
    assert.equal(res.status, 302);
    assert.equal(fakeTeam.store[0].priority, "Hot Form"); // invalid value ignored
    assert.equal(fakeTeam.store[0].userNote, "New note");

    const del = await post(`/delete/${id}`, {});
    assert.equal(del.headers.get("location"), "/?notice=removed");
    assert.equal(fakeTeam.store.length, 1);
});

test("health endpoint answers", async () => {
    assert.deepEqual(await (await get("/healthz")).json(), { status: "ok" });
});
