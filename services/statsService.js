"use strict";

const { isHomeTeam, resultFor } = require("./matchService");

function computeTeamForm(team, matches) {
    const form = { played: 0, wins: 0, draws: 0, losses: 0, scored: 0, conceded: 0 };

    for (const match of matches) {
        const result = resultFor(match, team);
        if (!result) continue;

        const home = parseInt(match.intHomeScore, 10);
        const away = parseInt(match.intAwayScore, 10);
        const atHome = isHomeTeam(match, team);

        form.played++;
        form.scored += atHome ? home : away;
        form.conceded += atHome ? away : home;
        if (result === "W") form.wins++;
        else if (result === "D") form.draws++;
        else form.losses++;
    }
    return form;
}

/*Win, draw, goal*/
function summariseHeadToHead(team1, team2, matches) {
    const summary = { team1Wins: 0, team2Wins: 0, draws: 0, team1Goals: 0, team2Goals: 0 };

    for (const match of matches) {
        const result = resultFor(match, team1);
        if (!result) continue;

        const home = parseInt(match.intHomeScore, 10);
        const away = parseInt(match.intAwayScore, 10);
        const team1AtHome = isHomeTeam(match, team1);

        summary.team1Goals += team1AtHome ? home : away;
        summary.team2Goals += team1AtHome ? away : home;
        if (result === "W") summary.team1Wins++;
        else if (result === "L") summary.team2Wins++;
        else summary.draws++;
    }
    return summary;
}

/**
 * Rows of the comparison table.
 * `better` is "a" or "b" (the leading side) or null; `shared` rows span both columns.
 */
function buildComparisonRows(team1, team2, form1, form2, h2h) {
    const lead = (a, b, higherIsBetter = true) => {
        if (a === b) return null;
        return (a > b) === higherIsBetter ? "a" : "b";
    };
    const record = (f) => `${f.wins}-${f.draws}-${f.losses}`;
    const diff = (f) => f.scored - f.conceded;

    return [
        { group: "Head to head" },
        { label: "Wins", a: h2h.team1Wins, b: h2h.team2Wins, better: lead(h2h.team1Wins, h2h.team2Wins) },
        { label: "Draws", shared: h2h.draws },
        { label: "Points / goals scored", a: h2h.team1Goals, b: h2h.team2Goals, better: lead(h2h.team1Goals, h2h.team2Goals) },

        { group: "Form (tracked matches)" },
        { label: "Matches", a: form1.played, b: form2.played },
        { label: "Record (W-D-L)", a: record(form1), b: record(form2) },
        { label: "Scored", a: form1.scored, b: form2.scored, better: lead(form1.scored, form2.scored) },
        { label: "Conceded", a: form1.conceded, b: form2.conceded, better: lead(form1.conceded, form2.conceded, false) },
        { label: "Difference", a: diff(form1), b: diff(form2), better: lead(diff(form1), diff(form2)) },

        { group: "Club" },
        { label: "Sport", a: team1.sport, b: team2.sport },
        { label: "Country", a: team1.country, b: team2.country },
        { label: "League", a: team1.league, b: team2.league },
        { label: "Stadium", a: `${team1.stadium} (${team1.stadiumCapacity})`, b: `${team2.stadium} (${team2.stadiumCapacity})` },
        { label: "Founded", a: team1.formedYear, b: team2.formedYear },

        { group: "Scouting" },
        { label: "Status", a: team1.priority, b: team2.priority },
        { label: "Style", a: team1.tacticalTag, b: team2.tacticalTag },
        { label: "Note", a: team1.userNote || "None", b: team2.userNote || "None" }
    ];
}

module.exports = { computeTeamForm, summariseHeadToHead, buildComparisonRows };
