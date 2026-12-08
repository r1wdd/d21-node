"use strict";

const { createApp } = require("./src/app");

const PORT = Number(process.env.PORT) || 3000;
const HOST = process.env.HOST || "0.0.0.0";

const app = createApp();

const server = app.listen(PORT, HOST, () => {
  console.log(`Warung Dapur21 (Node.js) berjalan di http://${HOST === "0.0.0.0" ? "localhost" : HOST}:${PORT}`);
});

const shutdown = (signal) => () => {
  console.log(`\n${signal} diterima, menutup server...`);
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 5000).unref();
};

process.on("SIGINT", shutdown("SIGINT"));
process.on("SIGTERM", shutdown("SIGTERM"));

module.exports = server;
