import fs from "node:fs/promises";
import path from "node:path";
import crypto from "node:crypto";
import type { AppState, CreateUserInput, SafeUser, UserRecord, SessionRecord, MatchRecord, PlayerStatsRecord } from "./contracts.js";

const EMPTY_STATE: AppState = { users: [], sessions: [], matches: [], playerStats: [] };

export function sanitizeUser(user: UserRecord | SafeUser): SafeUser {
  if (!("passwordHash" in user)) {
    return user;
  }

  const { passwordHash: _passwordHash, ...safeUser } = user;
  return safeUser;
}

export interface UserStore {
  ensureReady(): Promise<void>;
  close(): Promise<void>;
  findUserByEmail(email: string): Promise<UserRecord | null>;
  findUserByHandle(handle: string): Promise<UserRecord | null>;
  findUserById(id: string): Promise<UserRecord | null>;
  createUser(input: CreateUserInput): Promise<SafeUser>;
  updateUser(id: string, updater: (user: UserRecord) => UserRecord): Promise<SafeUser | null>;
  sanitize(user: UserRecord | SafeUser): SafeUser;
}

export interface SessionStore {
  createSession(userId: string, expiresAt: Date): Promise<SessionRecord>;
  findSessionById(id: string): Promise<SessionRecord | null>;
  revokeSession(id: string): Promise<boolean>;
  cleanupExpiredSessions(): Promise<number>;
}

export interface MatchStore {
  createMatch(tournamentId: string, userId: string): Promise<MatchRecord>;
  findMatchById(id: string): Promise<MatchRecord | null>;
  updateMatch(id: string, updates: Partial<Pick<MatchRecord, 'opponentId' | 'status' | 'result' | 'completedAt'>>): Promise<MatchRecord | null>;
  findPendingMatches(tournamentId: string): Promise<MatchRecord[]>;
  findUserMatches(userId: string, limit?: number): Promise<MatchRecord[]>;
}

export interface PlayerStatsStore {
  getStats(userId: string): Promise<PlayerStatsRecord | null>;
  updateStats(userId: string, updates: Partial<Pick<PlayerStatsRecord, 'matchesPlayed' | 'wins' | 'losses' | 'rating'>>): Promise<PlayerStatsRecord>;
  getLeaderboard(limit?: number): Promise<PlayerStatsRecord[]>;
}

export class JsonFileStore implements UserStore {
  private writeChain: Promise<unknown> = Promise.resolve();

  constructor(private readonly filePath: string) {}

  async ensureReady() {
    await fs.mkdir(path.dirname(this.filePath), { recursive: true });

    try {
      await fs.access(this.filePath);
    } catch {
      await fs.writeFile(this.filePath, JSON.stringify(EMPTY_STATE, null, 2));
    }
  }

  async close() {}

  private async readState() {
    await this.ensureReady();
    const raw = await fs.readFile(this.filePath, "utf8");

    if (!raw.trim()) {
      return structuredClone(EMPTY_STATE);
    }

    const parsed = JSON.parse(raw) as AppState;
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
    };
  }

  private async writeState(state: AppState) {
    await fs.writeFile(this.filePath, JSON.stringify(state, null, 2));
  }

  private async mutate<T>(mutator: (state: AppState) => Promise<T> | T) {
    const operation = this.writeChain.then(async () => {
      const state = await this.readState();
      const result = await mutator(state);
      await this.writeState(state);
      return result;
    });

    this.writeChain = operation.then(
      () => undefined,
      () => undefined,
    );

    return operation;
  }

  private async settledRead() {
    await this.writeChain;
    return this.readState();
  }

  async findUserByEmail(email: string) {
    const state = await this.settledRead();
    return state.users.find((user) => user.email === email.toLowerCase()) ?? null;
  }

  async findUserByHandle(handle: string) {
    const state = await this.settledRead();
    return state.users.find((user) => user.handle === handle.toLowerCase()) ?? null;
  }

  async findUserById(id: string) {
    const state = await this.settledRead();
    return state.users.find((user) => user.id === id) ?? null;
  }

  async createUser(input: CreateUserInput) {
    return this.mutate(async (state) => {
      const now = new Date().toISOString();
      const user: UserRecord = {
        ...input,
        id: crypto.randomUUID(),
        createdAt: now,
        updatedAt: now,
      };

      state.users.push(user);
      return sanitizeUser(user);
    });
  }

  async updateUser(id: string, updater: (user: UserRecord) => UserRecord) {
    return this.mutate(async (state) => {
      const index = state.users.findIndex((user) => user.id === id);

      if (index === -1) {
        return null;
      }

      const current = state.users[index];
      const next = {
        ...updater(current),
        id: current.id,
        email: current.email,
        passwordHash: current.passwordHash,
        createdAt: current.createdAt,
        updatedAt: new Date().toISOString(),
      };

      state.users[index] = next;
      return sanitizeUser(next);
    });
  }

  sanitize(user: UserRecord | SafeUser) {
    return sanitizeUser(user);
  }
}
