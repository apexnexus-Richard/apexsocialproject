export type VerificationStatus = "browse_only" | "pending" | "verified";

export type ReputationState = "good_standing" | "cooldown" | "banned";

export type VerificationProviderKey = "mock" | "persona" | "stripe_identity";
export type StoreDriver = "json" | "postgres";

export type UserRecord = {
  id: string;
  email: string;
  passwordHash: string;
  displayName: string;
  handle: string;
  cityRegion: string;
  bio: string;
  interests: string[];
  languages: string[];
  creatorRoles: string[];
  expertiseTags: string[];
  verificationStatus: VerificationStatus;
  verificationProvider: VerificationProviderKey | null;
  verificationInquiryId: string | null;
  ageBand: string | null;
  reputationState: ReputationState;
  verificationStartedAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type SafeUser = Omit<UserRecord, "passwordHash">;

export type CreateUserInput = Omit<UserRecord, "id" | "createdAt" | "updatedAt">;

export type AppState = {
  users: UserRecord[];
  sessions: SessionRecord[];
  matches: MatchRecord[];
  playerStats: PlayerStatsRecord[];
};

export type AppConfig = {
  host: string;
  port: number;
  jwtSecret: string;
  dataFile: string;
  databaseUrl: string | null;
  storeDriver: StoreDriver;
  verificationProvider: VerificationProviderKey;
};

export type AuthTokenPayload = {
  sub: string;
  email: string;
};

export type VerificationSession = {
  provider: VerificationProviderKey;
  inquiryId: string;
  mode: "simulated" | "hosted_link";
  launchUrl: string | null;
};

export type SessionRecord = {
  id: string;
  userId: string;
  createdAt: string;
  expiresAt: string;
  revokedAt: string | null;
};

export type MatchStatus = "pending" | "in_progress" | "completed";
export type MatchResult = "win" | "loss" | "draw" | null;

export type MatchRecord = {
  id: string;
  tournamentId: string;
  userId: string;
  opponentId: string | null;
  status: MatchStatus;
  result: MatchResult;
  createdAt: string;
  completedAt: string | null;
};

export type PlayerStatsRecord = {
  userId: string;
  matchesPlayed: number;
  wins: number;
  losses: number;
  rating: number;
  updatedAt: string;
};
