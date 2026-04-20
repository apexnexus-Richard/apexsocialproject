import type { AppConfig } from "./contracts.js";
import { PostgresUserStore, PostgresSessionStore, PostgresMatchStore, PostgresPlayerStatsStore } from "./postgres-store.js";
import { JsonFileStore, type UserStore, type SessionStore, type MatchStore, type PlayerStatsStore } from "./store.js";

export interface Stores {
  users: UserStore;
  sessions: SessionStore;
  matches: MatchStore;
  playerStats: PlayerStatsStore;
}

export async function createStores(config: AppConfig): Promise<Stores> {
  if (config.storeDriver === "postgres") {
    return createPostgresStores(config);
  } else {
    return createJsonStores(config);
  }
}

function createPostgresStores(config: AppConfig): Stores {
  if (!config.databaseUrl) {
    throw new Error("RIVV_STORE_DRIVER is set to postgres, but DATABASE_URL is missing.");
  }

  const userStore = PostgresUserStore.fromConnectionString(config.databaseUrl);
  const pool = (userStore as any).pool; // Access the pool

  return {
    users: userStore,
    sessions: new PostgresSessionStore(pool),
    matches: new PostgresMatchStore(pool),
    playerStats: new PostgresPlayerStatsStore(pool),
  };
}

function createJsonStores(config: AppConfig): Stores {
  // For now, return mock stores that throw errors for JSON driver
  // In future, could implement JSON versions if needed
  const notImplemented = () => { throw new Error("Store not implemented for JSON driver"); };

  return {
    users: new JsonFileStore(config.dataFile),
    sessions: {
      createSession: notImplemented,
      findSessionById: notImplemented,
      revokeSession: notImplemented,
      cleanupExpiredSessions: notImplemented,
    } as SessionStore,
    matches: {
      createMatch: notImplemented,
      findMatchById: notImplemented,
      updateMatch: notImplemented,
      findPendingMatches: notImplemented,
      findUserMatches: notImplemented,
    } as MatchStore,
    playerStats: {
      getStats: notImplemented,
      updateStats: notImplemented,
      getLeaderboard: notImplemented,
    } as PlayerStatsStore,
  };
}
