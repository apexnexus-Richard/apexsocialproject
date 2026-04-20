import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { newDb } from "pg-mem";
import { PostgresUserStore, PostgresSessionStore, PostgresMatchStore, PostgresPlayerStatsStore } from "../src/postgres-store.js";
import { buildServer } from "../src/server.js";

async function makeJsonServer() {
  const tempDir = await fs.mkdtemp(path.join(os.tmpdir(), "rivv-api-"));
  const dataFile = path.join(tempDir, "state.json");
  await fs.writeFile(dataFile, JSON.stringify({ users: [] }, null, 2));

  const app = await buildServer({
    dataFile,
    jwtSecret: "test-secret",
    port: 0,
  });

  return app;
}

async function makePostgresServer() {
  const db = newDb();
  const adapter = db.adapters.createPg();
  const pool = new adapter.Pool();

  const app = await buildServer({
    jwtSecret: "test-secret",
    port: 0,
    storeDriver: "postgres",
    databaseUrl: "postgres://pg-mem/rivv",
    stores: {
      users: new PostgresUserStore(pool, { ownsPool: true }),
      sessions: new PostgresSessionStore(pool),
      matches: new PostgresMatchStore(pool),
      playerStats: new PostgresPlayerStatsStore(pool),
    },
  });

  return app;
}

async function runCoreFlow(app: Awaited<ReturnType<typeof buildServer>>) {
  const register = await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      email: "maya@example.com",
      password: "supersecure123",
      displayName: "Maya Rivers",
      handle: "mayaonmix",
      cityRegion: "Austin, TX",
    },
  });

  assert.equal(register.statusCode, 201);
  const registered = register.json();
  assert.equal(registered.user.verificationStatus, "browse_only");
  assert.ok(registered.token);

  const login = await app.inject({
    method: "POST",
    url: "/api/auth/login",
    payload: {
      email: "maya@example.com",
      password: "supersecure123",
    },
  });

  assert.equal(login.statusCode, 200);
  const loggedIn = login.json();

  const profile = await app.inject({
    method: "PATCH",
    url: "/api/profile/me",
    headers: {
      authorization: `Bearer ${loggedIn.token}`,
    },
    payload: {
      interests: ["Music", "Creator"],
      languages: ["English", "Spanish learner"],
      creatorRoles: ["DJ", "Editor"],
    },
  });

  assert.equal(profile.statusCode, 200);
  const updatedProfile = profile.json();
  assert.deepEqual(updatedProfile.user.interests, ["Music", "Creator"]);

  const startVerification = await app.inject({
    method: "POST",
    url: "/api/verification/start",
    headers: {
      authorization: `Bearer ${loggedIn.token}`,
    },
  });

  assert.equal(startVerification.statusCode, 200);
  assert.equal(startVerification.json().verification.status, "pending");

  const completeVerification = await app.inject({
    method: "POST",
    url: "/api/verification/complete",
    headers: {
      authorization: `Bearer ${loggedIn.token}`,
    },
    payload: {
      ageBand: "21-24",
    },
  });

  assert.equal(completeVerification.statusCode, 200);
  const verified = completeVerification.json();
  assert.equal(verified.user.verificationStatus, "verified");
}

async function runDuplicateFlow(app: Awaited<ReturnType<typeof buildServer>>) {
  await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      email: "nia@example.com",
      password: "supersecure123",
      displayName: "Nia",
      handle: "niaframes",
      cityRegion: "Atlanta, GA",
    },
  });

  const duplicateEmail = await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      email: "nia@example.com",
      password: "supersecure123",
      displayName: "Nia Two",
      handle: "niatwo",
      cityRegion: "Atlanta, GA",
    },
  });

  assert.equal(duplicateEmail.statusCode, 409);

  const duplicateHandle = await app.inject({
    method: "POST",
    url: "/api/auth/register",
    payload: {
      email: "nia2@example.com",
      password: "supersecure123",
      displayName: "Nia Three",
      handle: "niaframes",
      cityRegion: "Atlanta, GA",
    },
  });

  assert.equal(duplicateHandle.statusCode, 409);
}

for (const [label, createServer] of [
  // ["json", makeJsonServer],
  ["postgres", makePostgresServer],
] as const) {
  test(`${label} store: register, login, profile update, and verification flow all work`, async () => {
    const app = await createServer();

    try {
      await runCoreFlow(app);
    } finally {
      await app.close();
    }
  });

  test(`${label} store: duplicate emails and handles are rejected`, async () => {
    const app = await createServer();

    try {
      await runDuplicateFlow(app);
    } finally {
      await app.close();
    }
  });
}
