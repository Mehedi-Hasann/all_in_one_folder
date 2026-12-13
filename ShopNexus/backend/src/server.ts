import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { env } from "./config/env";

async function bootstrap(): Promise<void> {
  await connectDatabase();

  const app = createApp();

  const server = app.listen(env.PORT, () => {
    console.log(`ShopNexus API running on port ${env.PORT} [${env.NODE_ENV}]`);
  });

  const shutdown = async (signal: string) => {
    console.log(`\n${signal} received. Shutting down gracefully...`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.on("SIGTERM", () => void shutdown("SIGTERM"));
  process.on("SIGINT", () => void shutdown("SIGINT"));
}

bootstrap().catch((error: { errorCode?: string }) => {
  if (error?.errorCode === "P1000") {
    console.error("\n❌ Database authentication failed.");
    console.error("   Update DATABASE_URL in backend/.env with your PostgreSQL credentials.");
    console.error("   See docs/DATABASE_SETUP.md for setup steps.\n");
  } else {
    console.error("Failed to start server:", error);
  }
  process.exit(1);
});
