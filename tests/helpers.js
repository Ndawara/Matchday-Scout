"use strict";


process.env.MONGO_CONNECTION_STRING = process.env.MONGO_CONNECTION_STRING || "mongodb://localhost/test";

const path = require("path");

class FakeQuery {
    constructor(run) { this.run = run; }
    sort() { return this; }
    lean() { return this; }
    select() { return this; }
    then(resolve, reject) { return Promise.resolve().then(this.run).then(resolve, reject); }
}

function createFakeTeamModel() {
    const store = [];
    let counter = 0;

    const matches = (doc, filter = {}) => Object.entries(filter).every(([key, value]) =>
        value && value.$in ? value.$in.includes(doc[key]) : doc[key] === value);

    const makeDoc = (data) => {
        const doc = {
            matches: [],
            userNote: "",
            ...data,
            _id: (++counter).toString(16).padStart(24, "0"),
            createdAt: new Date(counter * 1000),
            set(values) { Object.assign(doc, values); },
            async save() { return doc; }
        };
        Object.defineProperty(doc, "id", { get: () => doc._id, enumerable: false });
        return doc;
    };

    return {
        store,
        find: (filter) => new FakeQuery(() => store.filter((d) => matches(d, filter))),
        countDocuments: () => new FakeQuery(() => store.length),
        distinct: (field) => new FakeQuery(() => [...new Set(store.map((d) => d[field]))]),
        findOne: (filter) => new FakeQuery(() => store.find((d) => matches(d, filter)) || null),
        findById: (id) => new FakeQuery(() => store.find((d) => d._id === id) || null),
        create: async (data) => { const doc = makeDoc(data); store.push(doc); return doc; },
        findByIdAndUpdate: (id, values) => new FakeQuery(() => {
            const doc = store.find((d) => d._id === id);
            if (doc) Object.assign(doc, values);
            return doc || null;
        }),
        findByIdAndDelete: (id) => new FakeQuery(() => {
            const index = store.findIndex((d) => d._id === id);
            return index >= 0 ? store.splice(index, 1)[0] : null;
        })
    };
}

function installFakeTeamModel() {
    const fake = createFakeTeamModel();
    const modelPath = require.resolve(path.join(__dirname, "..", "models", "Team.js"));
    require.cache[modelPath] = { id: modelPath, filename: modelPath, loaded: true, exports: fake };
    return fake;
}

const apiTeam = (id, name, extra = {}) => ({
    idTeam: id,
    strTeam: name,
    strSport: "Basketball",
    strCountry: "USA",
    strLeague: "NBA",
    idLeague: "4387",
    strStadium: "Arena",
    intStadiumCapacity: "20000",
    intFormedYear: "1947",
    strBadge: "",
    strDescriptionEN: "Line one.\nLine two.",
    ...extra
});

module.exports = { installFakeTeamModel, apiTeam };
