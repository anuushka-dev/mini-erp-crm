import app from "./app";
import { env } from "./config/env";

const server = app.listen(env.PORT, "0.0.0.0", () => {
  console.log(
    `Mini-ERP API running on port ${env.PORT}`,
  );
});

process.on("SIGINT", () => {
  server.close(() => {
    process.exit(0);
  });
});