import crypto from "node:crypto";
import { Pool, type Pool as PgPool } from "pg";
import type { CreateUserInput, SafeUser, UserRecord, SessionRecord, MatchRecord, PlayerStatsRecord } from "./contracts.js";
import { sanitizeUser, type UserStore, type SessionStore, type MatchStore, type PlayerStatsStore } from "./store.js";

type PersistedUserRow = {
  id: string;
  email: string;
  password_hash: string;
  display_name: string;
  handle: string;
  city_region: string;
  bio: string;
  interests: string[] | null;
  languages: string[] | null;
  creator_roles: string[] | null;
  expertise_tags: string[] | null;
  verification_status: UserRecord["verificationStatus"];
  verification_provider: UserRecord["verificationProvider"];
  verification_inquiry_id: string | null;
  age_band: string | null;
  reputation_state: UserRecord["reputationState"];
  verification_started_at: Date | string | null;
  verified_at: Date | string | null;
  created_at: Date | string;
  updated_at: Date | string;
};

const USER_COLUMNS = `
  id,
  email,
  password_hash,
  display_name,
  handle,
  city_region,
  bio,
  interests,
  languages,
  creator_roles,
  expertise_tags,
  verification_status,
  verification_provider,
  verification_inquiry_id,
  age_band,
  reputation_state,
  verification_started_at,
  verified_at,
  created_at,
  updated_at
`;

const BOOTSTRAP_SQL = `
  create table if not exists users (
    id text primary key,
    email text not null unique,
    password_hash text not null,
    display_name text not null,
    handle text not null unique,
    city_region text not null,
    bio text not null default '',
    interests text[] not null default '{}'::text[],
    languages text[] not null default '{}'::text[],
    creator_roles text[] not null default '{}'::text[],
    expertise_tags text[] not null default '{}'::text[],
    verification_status text not null,
    verification_provider text,
    verification_inquiry_id text,
    age_band text,
    reputation_state text not null,
    verification_started_at timestamptz,
    verified_at timestamptz,
    created_at timestamptz not null,
    updated_at timestamptz not null
  );

  create index if not exists idx_users_email on users(email);
  create index if not exists idx_users_handle on users(handle);

  create table if not exists sessions (
    id text primary key,
    user_id text not null references users(id) on delete cascade,
    created_at timestamptz not null,
    expires_at timestamptz not null,
    revoked_at timestamptz
  );

  create index if not exists idx_sessions_user_id on sessions(user_id);
  create index if not exists idx_sessions_expires_at on sessions(expires_at);

  create table if not exists matches (
    id text primary key,
    tournament_id text not null,
    user_id text not null references users(id) on delete cascade,
    opponent_id text references users(id) on delete set null,
    status text not null check (status in ('pending', 'in_progress', 'completed')),
    result text check (result in ('win', 'loss', 'draw')),
    created_at timestamptz not null,
    completed_at timestamptz
  );

  create index if not exists idx_matches_user_id on matches(user_id);
  create index if not exists idx_matches_tournament_id on matches(tournament_id);
  create index if not exists idx_matches_status on matches(status);

  create table if not exists player_stats (
    user_id text primary key references users(id) on delete cascade,
    matches_played int default 0,
    wins int default 0,
    losses int default 0,
    rating numeric default 1200,
    updated_at timestamptz not null
  );
`;

function toIso(value: Date | string | null) {
  if (!value) {
    return null;
  }

  if (typeof value === "string") {
    return value;
  }

  return value.toISOString();
}

function mapUser(row: PersistedUserRow): UserRecord {
  return {
    id: row.id,
    email: row.email,
    passwordHash: row.password_hash,
    displayName: row.display_name,
    handle: row.handle,
    cityRegion: row.city_region,
    bio: row.bio,
    interests: row.interests ?? [],
    languages: row.languages ?? [],
    creatorRoles: row.creator_roles ?? [],
    expertiseTags: row.expertise_tags ?? [],
    verificationStatus: row.verification_status,
    verificationProvider: row.verification_provider,
    verificationInquiryId: row.verification_inquiry_id,
    ageBand: row.age_band,
    reputationState: row.reputation_state,
    verificationStartedAt: toIso(row.verification_started_at),
    verifiedAt: toIso(row.verified_at),
    createdAt: toIso(row.created_at) ?? new Date().toISOString(),
    updatedAt: toIso(row.updated_at) ?? new Date().toISOString(),
  };
}

function getMutableValues(user: UserRecord) {
  return [
    user.displayName,
    user.handle,
    user.cityRegion,
    user.bio,
    user.interests,
    user.languages,
    user.creatorRoles,
    user.expertiseTags,
    user.verificationStatus,
    user.verificationProvider,
    user.verificationInquiryId,
    user.ageBand,
    user.reputationState,
    user.verificationStartedAt,
    user.verifiedAt,
    user.updatedAt,
    user.id,
  ];
}

export class PostgresUserStore implements UserStore {
  constructor(
    private readonly pool: PgPool,
    private readonly options: {
      ownsPool?: boolean;
    } = {},
  ) {}

  static fromConnectionString(databaseUrl: string) {
    const pool = new Pool({
      connectionString: databaseUrl,
    });

    return new PostgresUserStore(pool, { ownsPool: true });
  }

  get pool() {
    return this.pool;
  }

  async ensureReady() {
    await this.pool.query(BOOTSTRAP_SQL);
  }

  async close() {
    if (this.options.ownsPool) {
      await this.pool.end();
    }
  }

  async findUserByEmail(email: string) {
    const result = await this.pool.query<PersistedUserRow>(
      `select ${USER_COLUMNS} from users where email = $1 limit 1`,
      [email.toLowerCase()],
    );

    return result.rows[0] ? mapUser(result.rows[0]) : null;
  }

  async findUserByHandle(handle: string) {
    const result = await this.pool.query<PersistedUserRow>(
      `select ${USER_COLUMNS} from users where handle = $1 limit 1`,
      [handle.toLowerCase()],
    );

    return result.rows[0] ? mapUser(result.rows[0]) : null;
  }

  async findUserById(id: string) {
    const result = await this.pool.query<PersistedUserRow>(
      `select ${USER_COLUMNS} from users where id = $1 limit 1`,
      [id],
    );

    return result.rows[0] ? mapUser(result.rows[0]) : null;
  }

  async createUser(input: CreateUserInput) {
    const now = new Date().toISOString();
    const user: UserRecord = {
      ...input,
      id: crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };

    await this.pool.query(
      `
        insert into users (
          id,
          email,
          password_hash,
          display_name,
          handle,
          city_region,
          bio,
          interests,
          languages,
          creator_roles,
          expertise_tags,
          verification_status,
          verification_provider,
          verification_inquiry_id,
          age_band,
          reputation_state,
          verification_started_at,
          verified_at,
          created_at,
          updated_at
        ) values (
          $1, $2, $3, $4, $5, $6, $7, $8, $9, $10,
          $11, $12, $13, $14, $15, $16, $17, $18, $19, $20
        )
      `,
      [
        user.id,
        user.email,
        user.passwordHash,
        user.displayName,
        user.handle,
        user.cityRegion,
        user.bio,
        user.interests,
        user.languages,
        user.creatorRoles,
        user.expertiseTags,
        user.verificationStatus,
        user.verificationProvider,
        user.verificationInquiryId,
        user.ageBand,
        user.reputationState,
        user.verificationStartedAt,
        user.verifiedAt,
        user.createdAt,
        user.updatedAt,
      ],
    );

    return sanitizeUser(user);
  }

  async updateUser(id: string, updater: (user: UserRecord) => UserRecord) {
    const client = await this.pool.connect();

    try {
      await client.query("begin");

      const existing = await client.query<PersistedUserRow>(
        `select ${USER_COLUMNS} from users where id = $1 limit 1 for update`,
        [id],
      );

      if (!existing.rows[0]) {
        await client.query("rollback");
        return null;
      }

      const current = mapUser(existing.rows[0]);
      const next: UserRecord = {
        ...updater(current),
        id: current.id,
        email: current.email,
        passwordHash: current.passwordHash,
        createdAt: current.createdAt,
        updatedAt: new Date().toISOString(),
      };

      await client.query(
        `
          update users
          set
            display_name = $1,
            handle = $2,
            city_region = $3,
            bio = $4,
            interests = $5,
            languages = $6,
            creator_roles = $7,
            expertise_tags = $8,
            verification_status = $9,
            verification_provider = $10,
            verification_inquiry_id = $11,
            age_band = $12,
            reputation_state = $13,
            verification_started_at = $14,
            verified_at = $15,
            updated_at = $16
          where id = $17
        `,
        getMutableValues(next),
      );

      await client.query("commit");
      return sanitizeUser(next);
    } catch (error) {
      await client.query("rollback");
      throw error;
    } finally {
      client.release();
    }
  }

  sanitize(user: UserRecord | SafeUser) {
    return sanitizeUser(user);
  }
}

export class PostgresSessionStore implements SessionStore {
  constructor(private readonly pool: PgPool) {}

  async createSession(userId: string, expiresAt: Date): Promise<SessionRecord> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await this.pool.query(
      `insert into sessions (id, user_id, created_at, expires_at) values ($1, $2, $3, $4)`,
      [id, userId, createdAt, expiresAt.toISOString()]
    );

    return {
      id,
      userId,
      createdAt,
      expiresAt: expiresAt.toISOString(),
      revokedAt: null,
    };
  }

  async findSessionById(id: string): Promise<SessionRecord | null> {
    const result = await this.pool.query(
      `select id, user_id, created_at, expires_at, revoked_at from sessions where id = $1 limit 1`,
      [id]
    );

    if (!result.rows[0]) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      userId: row.user_id,
      createdAt: toIso(row.created_at),
      expiresAt: toIso(row.expires_at),
      revokedAt: toIso(row.revoked_at),
    };
  }

  async revokeSession(id: string): Promise<boolean> {
    const result = await this.pool.query(
      `update sessions set revoked_at = $1 where id = $2 and revoked_at is null`,
      [new Date().toISOString(), id]
    );

    return result.rowCount > 0;
  }

  async cleanupExpiredSessions(): Promise<number> {
    const result = await this.pool.query(
      `delete from sessions where expires_at < $1 or (revoked_at is not null and revoked_at < $1)`,
      [new Date().toISOString()]
    );

    return result.rowCount;
  }
}

export class PostgresMatchStore implements MatchStore {
  constructor(private readonly pool: PgPool) {}

  async createMatch(tournamentId: string, userId: string): Promise<MatchRecord> {
    const id = crypto.randomUUID();
    const createdAt = new Date().toISOString();

    await this.pool.query(
      `insert into matches (id, tournament_id, user_id, status, created_at) values ($1, $2, $3, 'pending', $4)`,
      [id, tournamentId, userId, createdAt]
    );

    return {
      id,
      tournamentId,
      userId,
      opponentId: null,
      status: 'pending',
      result: null,
      createdAt,
      completedAt: null,
    };
  }

  async findMatchById(id: string): Promise<MatchRecord | null> {
    const result = await this.pool.query(
      `select id, tournament_id, user_id, opponent_id, status, result, created_at, completed_at from matches where id = $1 limit 1`,
      [id]
    );

    if (!result.rows[0]) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      tournamentId: row.tournament_id,
      userId: row.user_id,
      opponentId: row.opponent_id,
      status: row.status,
      result: row.result,
      createdAt: toIso(row.created_at),
      completedAt: toIso(row.completed_at),
    };
  }

  async updateMatch(id: string, updates: Partial<Pick<MatchRecord, 'opponentId' | 'status' | 'result' | 'completedAt'>>): Promise<MatchRecord | null> {
    const setParts: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;

    if (updates.opponentId !== undefined) {
      setParts.push(`opponent_id = $${paramIndex++}`);
      values.push(updates.opponentId);
    }
    if (updates.status !== undefined) {
      setParts.push(`status = $${paramIndex++}`);
      values.push(updates.status);
    }
    if (updates.result !== undefined) {
      setParts.push(`result = $${paramIndex++}`);
      values.push(updates.result);
    }
    if (updates.completedAt !== undefined) {
      setParts.push(`completed_at = $${paramIndex++}`);
      values.push(updates.completedAt);
    }

    if (setParts.length === 0) return this.findMatchById(id);

    const query = `update matches set ${setParts.join(', ')} where id = $${paramIndex} returning id, tournament_id, user_id, opponent_id, status, result, created_at, completed_at`;
    values.push(id);

    const result = await this.pool.query(query, values);

    if (!result.rows[0]) return null;

    const row = result.rows[0];
    return {
      id: row.id,
      tournamentId: row.tournament_id,
      userId: row.user_id,
      opponentId: row.opponent_id,
      status: row.status,
      result: row.result,
      createdAt: toIso(row.created_at),
      completedAt: toIso(row.completed_at),
    };
  }

  async findPendingMatches(tournamentId: string): Promise<MatchRecord[]> {
    const result = await this.pool.query(
      `select id, tournament_id, user_id, opponent_id, status, result, created_at, completed_at from matches where tournament_id = $1 and status = 'pending' order by created_at asc`,
      [tournamentId]
    );

    return result.rows.map(row => ({
      id: row.id,
      tournamentId: row.tournament_id,
      userId: row.user_id,
      opponentId: row.opponent_id,
      status: row.status,
      result: row.result,
      createdAt: toIso(row.created_at),
      completedAt: toIso(row.completed_at),
    }));
  }

  async findUserMatches(userId: string, limit = 50): Promise<MatchRecord[]> {
    const result = await this.pool.query(
      `select id, tournament_id, user_id, opponent_id, status, result, created_at, completed_at from matches where user_id = $1 order by created_at desc limit $2`,
      [userId, limit]
    );

    return result.rows.map(row => ({
      id: row.id,
      tournamentId: row.tournament_id,
      userId: row.user_id,
      opponentId: row.opponent_id,
      status: row.status,
      result: row.result,
      createdAt: toIso(row.created_at),
      completedAt: toIso(row.completed_at),
    }));
  }
}

export class PostgresPlayerStatsStore implements PlayerStatsStore {
  constructor(private readonly pool: PgPool) {}

  async getStats(userId: string): Promise<PlayerStatsRecord | null> {
    const result = await this.pool.query(
      `select user_id, matches_played, wins, losses, rating, updated_at from player_stats where user_id = $1 limit 1`,
      [userId]
    );

    if (!result.rows[0]) return null;

    const row = result.rows[0];
    return {
      userId: row.user_id,
      matchesPlayed: row.matches_played,
      wins: row.wins,
      losses: row.losses,
      rating: parseFloat(row.rating),
      updatedAt: toIso(row.updated_at),
    };
  }

  async updateStats(userId: string, updates: Partial<Pick<PlayerStatsRecord, 'matchesPlayed' | 'wins' | 'losses' | 'rating'>>): Promise<PlayerStatsRecord> {
    const now = new Date().toISOString();
    const setParts: string[] = ['updated_at = $1'];
    const values: any[] = [now];
    let paramIndex = 2;

    if (updates.matchesPlayed !== undefined) {
      setParts.push(`matches_played = $${paramIndex++}`);
      values.push(updates.matchesPlayed);
    }
    if (updates.wins !== undefined) {
      setParts.push(`wins = $${paramIndex++}`);
      values.push(updates.wins);
    }
    if (updates.losses !== undefined) {
      setParts.push(`losses = $${paramIndex++}`);
      values.push(updates.losses);
    }
    if (updates.rating !== undefined) {
      setParts.push(`rating = $${paramIndex++}`);
      values.push(updates.rating);
    }

    const query = `
      insert into player_stats (user_id, matches_played, wins, losses, rating, updated_at)
      values ($2, 0, 0, 0, 1200, $1)
      on conflict (user_id) do update set ${setParts.join(', ')}
      returning user_id, matches_played, wins, losses, rating, updated_at
    `;
    values.splice(1, 0, userId); // Insert userId at position 1

    const result = await this.pool.query(query, values);
    const row = result.rows[0];

    return {
      userId: row.user_id,
      matchesPlayed: row.matches_played,
      wins: row.wins,
      losses: row.losses,
      rating: parseFloat(row.rating),
      updatedAt: toIso(row.updated_at),
    };
  }

  async getLeaderboard(limit = 100): Promise<PlayerStatsRecord[]> {
    const result = await this.pool.query(
      `select user_id, matches_played, wins, losses, rating, updated_at from player_stats order by rating desc, wins desc limit $1`,
      [limit]
    );

    return result.rows.map(row => ({
      userId: row.user_id,
      matchesPlayed: row.matches_played,
      wins: row.wins,
      losses: row.losses,
      rating: parseFloat(row.rating),
      updatedAt: toIso(row.updated_at),
    }));
  }
}
