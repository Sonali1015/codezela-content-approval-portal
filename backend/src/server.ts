import { app } from "./app";
import { env } from "./config/env";
import { prisma } from "./config/prisma";

const server = app.listen(env.PORT, () => {
  console.log(
    `Codezela Portal Backend running on http://localhost:${env.PORT} (${env.NODE_ENV})`
  );
});

server.on("error", async (err: NodeJS.ErrnoException) => {
  if (err.code === "EADDRINUSE") {
    console.error(
      `Port ${env.PORT} is already in use. Stop the existing process or change PORT in backend/.env.`
    );
    await prisma.$disconnect();
    process.exit(1);
  }
  throw err;
});

async function shutdown(signal: string) {
  console.log(`\n${signal} received. Closing server and database connections...`);
  server.close(async () => {
    await prisma.$disconnect();
    process.exit(0);
  });
}

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));
