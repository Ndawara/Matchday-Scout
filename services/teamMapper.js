"use strict";

const { DEFAULTS } = require("../config/constants");

function mapApiTeam(api) {
    return {
        apiTeamId: api.idTeam,
        name: api.strTeam,
        sport: api.strSport || DEFAULTS.sport,
        country: api.strCountry || "Unknown",
        league: api.strLeague || "Unknown league",
        league2: api.strLeague2 || "",
        league3: api.strLeague3 || "",
        idLeague: api.idLeague || "",
        idLeague2: api.idLeague2 || "",
        idLeague3: api.idLeague3 || "",
        stadium: api.strStadium || "Unknown venue",
        stadiumCapacity: api.intStadiumCapacity || "N/A",
        formedYear: api.intFormedYear || "N/A",
        badge: api.strBadge || "",
        banner: api.strBanner || "",
        jersey: api.strEquipment || "",
        description: api.strDescriptionEN || "No biography is available for this team."
    };
}

module.exports = { mapApiTeam };
