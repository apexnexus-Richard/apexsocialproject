import { fileURLToPath } from "node:url";
import path from "node:path";
import type { AppConfig, StoreDriver, VerificationProviderKey } from "./contracts.js";

const dataFileFromModule = fileURLToPath(new URL("../data/state.json", import.meta.url));

function resolveDataFile(value: string | undefined) {
  if (!value || value.trim().length === 0) {
    return dataFileFromModule;
  }

  if (path.isAbsolute(value)) {
    return value;
  }

  return path.resolve(process.cwd(), value);
}

function resolveStoreDriver(value: string | undefined, databaseUrl: string | null): StoreDriver {
  if (value === "json" || value === "postgres") {
    return value;
  }

  return databaseUrl ? "postgres" : "json";
}

export function loadConfig(overrides: Partial<AppConfig> = {}): AppConfig {
  const verificationProvider = (overrides.verificationProvider ??
    process.env.RIVV_VERIFICATION_PROVIDER ??
    "mock") as VerificationProviderKey;
  const databaseUrl = overrides.databaseUrl ?? process.env.DATABASE_URL ?? null;
  const storeDriver = resolveStoreDriver(overrides.storeDriver ?? process.env.RIVV_STORE_DRIVER, databaseUrl);

  return {
    host: overrides.host ?? process.env.HOST ?? "0.0.0.0",
    port: overrides.port ?? Number(process.env.PORT ?? 4000),
    jwtSecret: overrides.jwtSecret ?? process.env.RIVV_JWT_SECRET ?? "dev-rivv-secret-change-me",
    dataFile: overrides.dataFile ?? resolveDataFile(process.env.RIVV_DATA_FILE),
    databaseUrl,
    storeDriver,
    verificationProvider,
  };
}
