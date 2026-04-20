import type { FastifyPluginAsync } from "fastify";
import {
  brand,
  channels,
  dailyDrops,
  featuredPrizeEvent,
  tournaments,
} from "rivv-core";

export const metaRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/health", async () => ({
    ok: true,
    service: "rivv-api",
    storeDriver: app.appConfig.storeDriver,
    time: new Date().toISOString(),
  }));

  app.get("/api/meta/bootstrap", async () => ({
    brand,
    channels,
    dailyDrops,
    tournaments,
    featuredPrizeEvent,
    rules: {
      liveRequiresVerification: true,
      sponsorPrizeCapPerDay: 1,
    },
  }));
};
