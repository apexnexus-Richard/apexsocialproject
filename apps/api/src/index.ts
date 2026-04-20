import { loadEnvironment } from "./env.js";
import { buildServer } from "./server.js";

loadEnvironment();

const app = await buildServer();

try {
  await app.listen({
    host: app.appConfig.host,
    port: app.appConfig.port,
  });
} catch (error) {
  app.log.error(error);
  process.exit(1);
}
