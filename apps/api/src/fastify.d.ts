import type { AppConfig } from "./contracts.js";
import type { UserStore } from "./store.js";

declare module "fastify" {
  interface FastifyInstance {
    appConfig: AppConfig;
    store: UserStore;
  }
}

export {};
