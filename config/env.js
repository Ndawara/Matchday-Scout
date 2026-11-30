"use strict";

require("dotenv").config();

function required(name) {
    const value = process.env[name];
    if (!value) {
        throw new Error(`Missing required environment variable: ${name} (see .env.example)`);
    }
    return value;
}

module.exports = {
    nodeEnv: process.env.NODE_ENV || "development",
    port: Number(process.env.PORT) || 5000,
    mongoUri: required("MONGO_CONNECTION_STRING"),
    sportsApiKey: process.env.SPORTS_API_KEY || "123"
};
