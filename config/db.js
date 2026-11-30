"use strict";

const mongoose = require("mongoose");

async function connectDatabase(uri) {
    mongoose.connection.on("error", (err) => console.error("MongoDB error:", err.message));
    await mongoose.connect(uri);
    console.log("Connected to MongoDB");
}

async function disconnectDatabase() {
    await mongoose.disconnect();
}

module.exports = { connectDatabase, disconnectDatabase };
