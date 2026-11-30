"use strict";

const env = require("./config/env");
const { connectDatabase, disconnectDatabase } = require("./config/db");
const createApp = require("./app");

async function start() {
    await connectDatabase(env.mongoUri);

    const server = createApp().listen(env.port, () => {
        console.log(`Server running on http://localhost:${env.port}`);
    });

    const shutdown = (signal) => {
        console.log(`${signal} received, shutting down`);
        server.close(async () => {
            await disconnectDatabase();
            process.exit(0);
        });
    };
    process.on("SIGINT", () => shutdown("SIGINT"));
    process.on("SIGTERM", () => shutdown("SIGTERM"));
}

start().catch((err) => {
    console.error("Failed to start:", err.message);
    process.exit(1);
});
