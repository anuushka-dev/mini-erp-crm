import app from "./app";
import { env } from "./config/env";

const server = app.listen(env.PORT, () => {
  console.log(`Mini-ERP API running on http://localhost:${env.PORT}`);
});

process.on("SIGINT", async () => {
  server.close(() => {
    process.exit(0);
  });
});