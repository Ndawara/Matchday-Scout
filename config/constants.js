"use strict";

const SPORTS = [
    { value: "Soccer", label: "Football (Soccer)" },
    { value: "Basketball", label: "Basketball (NBA / EuroLeague)" },
    { value: "American Football", label: "American Football (NFL)" },
    { value: "Baseball", label: "Baseball (MLB)" },
    { value: "Ice Hockey", label: "Ice Hockey (NHL)" },
    { value: "Rugby", label: "Rugby" }
];

const PRIORITIES = ["Title Contender", "Playoff / UCL Spot", "Hot Form", "Underdog Watch"];
const TACTICAL_TAGS = ["High-Scoring Attack", "Strong Home Fortress", "Solid Defense", "Inconsistent Form"];

const DEFAULTS = {
    sport: "Soccer",
    priority: PRIORITIES[0],
    tacticalTag: TACTICAL_TAGS[0]
};

const LIMITS = {
    note: 280,
    searchQuery: 80,
    country: 60
};

/** Countries listed first in the search form. */
const FREQUENT_COUNTRIES = [
    "England", "Spain", "Germany", "Italy", "France",
    "United States", "Brazil", "Argentina", "Portugal", "Netherlands",
    "Belgium", "Cameroon", "Nigeria", "Morocco", "Senegal",
    "Egypt", "Mexico", "Canada", "Japan", "South Korea",
    "Australia", "Scotland", "Turkey", "Saudi Arabia", "Switzerland"
];

const COUNTRIES = [
    "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan",
    "Bahrain", "Bangladesh", "Belarus", "Belgium", "Benin", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Bulgaria", "Burkina Faso",
    "Cameroon", "Canada", "Cape Verde", "Chile", "China", "Colombia", "Congo", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czech Republic",
    "Denmark", "Dominican Republic", "DR Congo",
    "Ecuador", "Egypt", "El Salvador", "England", "Estonia", "Ethiopia",
    "Finland", "France",
    "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Guatemala", "Guinea",
    "Haiti", "Honduras", "Hungary",
    "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Ivory Coast",
    "Jamaica", "Japan", "Jordan",
    "Kazakhstan", "Kenya", "Kuwait",
    "Latvia", "Lebanon", "Liberia", "Libya", "Lithuania", "Luxembourg",
    "Madagascar", "Malaysia", "Mali", "Malta", "Mauritania", "Mexico", "Moldova", "Monaco", "Montenegro", "Morocco", "Mozambique",
    "Namibia", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Macedonia", "Northern Ireland", "Norway",
    "Oman",
    "Pakistan", "Panama", "Paraguay", "Peru", "Philippines", "Poland", "Portugal",
    "Qatar",
    "Romania", "Russia", "Rwanda",
    "Saudi Arabia", "Scotland", "Senegal", "Serbia", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "South Africa", "South Korea", "Spain", "Sudan", "Sweden", "Switzerland", "Syria",
    "Tanzania", "Thailand", "Togo", "Trinidad and Tobago", "Tunisia", "Turkey",
    "Uganda", "Ukraine", "United Arab Emirates", "United Kingdom", "United States", "Uruguay", "Uzbekistan",
    "Venezuela", "Vietnam",
    "Wales",
    "Zambia", "Zimbabwe"
];

const COUNTRY_SYNONYMS = {
    "united states": ["united states", "usa", "us"],
    "ivory coast": ["ivory coast", "cote divoire"],
    "south korea": ["south korea", "korea republic"],
    "czech republic": ["czech republic", "czechia"]
};

const FALLBACK_LEAGUES_BY_SPORT = {
    "Basketball": "NBA",
    "American Football": "NFL",
    "Baseball": "MLB",
    "Ice Hockey": "NHL",
    "Rugby": "English Premiership Rugby"
};

/** Nicknames and abbreviations*/
const SEARCH_ALIASES = {
    "barca": "Barcelona",
    "psg": "Paris Saint-Germain",
    "bayern": "Bayern Munich",
    "dortmund": "Borussia Dortmund",
    "bvb": "Borussia Dortmund",
    "man utd": "Manchester United",
    "man united": "Manchester United",
    "man city": "Manchester City",
    "juve": "Juventus",
    "inter": "Inter Milan",
    "spurs": "Tottenham",
    "lakers": "Los Angeles Lakers",
    "warriors": "Golden State Warriors",
    "celtics": "Boston Celtics",
    "bulls": "Chicago Bulls",
    "heat": "Miami Heat",
    "nets": "Brooklyn Nets",
    "knicks": "New York Knicks",
    "bucks": "Milwaukee Bucks",
    "suns": "Phoenix Suns",
    "mavs": "Dallas Mavericks",
    "nuggets": "Denver Nuggets",
    "chiefs": "Kansas City Chiefs",
    "patriots": "New England Patriots",
    "cowboys": "Dallas Cowboys",
    "eagles": "Philadelphia Eagles",
    "49ers": "San Francisco 49ers",
    "packers": "Green Bay Packers",
    "yankees": "New York Yankees",
    "dodgers": "Los Angeles Dodgers",
    "red sox": "Boston Red Sox",
    "cubs": "Chicago Cubs"
};

const SEARCH = {
    minSimilarity: 65,
    maxResults: 12
};

const API = {
    baseUrl: "https://www.thesportsdb.com/api/v1/json",
    requestDelayMs: 250,
    timeoutMs: 6000,
    cacheTtlMs: 15 * 60 * 1000,
    cacheMaxEntries: 500
};

const SYNC_TTL_MS = 15 * 60 * 1000;

const NOTICES = {
    saved: { type: "success", text: "The team was saved to your list." },
    saved_existing: { type: "success", text: "This team was already saved. Its scouting report was updated." },
    updated: { type: "success", text: "Your scouting report was updated." },
    removed: { type: "success", text: "The team was removed from your list." },
    lookup_failed: { type: "error", text: "The team could not be retrieved from TheSportsDB. Wait a few seconds and try again." }
};

module.exports = {
    SPORTS,
    SPORT_VALUES: SPORTS.map((s) => s.value),
    PRIORITIES,
    TACTICAL_TAGS,
    DEFAULTS,
    LIMITS,
    FREQUENT_COUNTRIES,
    COUNTRIES,
    COUNTRY_SYNONYMS,
    FALLBACK_LEAGUES_BY_SPORT,
    SEARCH_ALIASES,
    SEARCH,
    API,
    SYNC_TTL_MS,
    NOTICES
};
