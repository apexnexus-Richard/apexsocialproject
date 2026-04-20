import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import { loadConfig } from "./config.js";
import type { AppConfig } from "./contracts.js";
import { authRoutes } from "./routes/auth-routes.js";
import { metaRoutes } from "./routes/meta.js";
import { profileRoutes } from "./routes/profile-routes.js";
import { verificationRoutes } from "./routes/verification-routes.js";
import { createStores, type Stores } from "./store-factory.js";
import type { UserStore } from "./store.js";

export type BuildServerOptions = Partial<AppConfig> & {
  stores?: Stores;
};

export async function buildServer(overrides: BuildServerOptions = {}) {
  const appConfig = loadConfig(overrides);
  const app = Fastify({
    logger: overrides.port !== 0,
  });

  const stores = overrides.stores ?? (await createStores(appConfig));
  await stores.users.ensureReady();

  app.decorate("appConfig", appConfig);
  app.decorate("stores", stores);

  await app.register(cors, {
    origin: true,
    credentials: true,
  });

  await app.register(jwt, {
    secret: appConfig.jwtSecret,
  });

  await app.register(metaRoutes);
  await app.register(authRoutes);
  await app.register(profileRoutes);
  await app.register(verificationRoutes);

  app.addHook("onClose", async () => {
    await stores.users.close();
  });

  return app;
}
