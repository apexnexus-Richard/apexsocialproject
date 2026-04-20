import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { config as loadDotenv } from "dotenv";

let loaded = false;

export function loadEnvironment() {
  if (loaded) {
    return;
  }

  const explicitPath = process.env.RIVV_ENV_FILE;
  const moduleDir = path.dirname(fileURLToPath(import.meta.url));
  const candidatePaths = [
    explicitPath,
    path.resolve(process.cwd(), ".env"),
    path.resolve(moduleDir, "../.env"),
  ].filter((value): value is string => Boolean(value && value.trim().length > 0));

  for (const candidate of candidatePaths) {
    if (!fs.existsSync(candidate)) {
      continue;
    }

    loadDotenv({ path: candidate });
    break;
  }

  loaded = true;
}
