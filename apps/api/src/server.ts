import { createApp } from "./app";
import { env } from "./config/env";
import { prisma } from "./lib/prisma";

const app = createApp();

const server = app.listen(env.PORT, () => {
  console.log(
    JSON.stringify({
      level: "info",
      message: `ClientSphere API listening on port ${env.PORT}`,
    })
  );
});

async function shutdown(signal: string) {
  console.log(JSON.stringify({ level: "info", message: `Received ${signal}, shutting down` }));
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
