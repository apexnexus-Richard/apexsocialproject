export type Brand = {
  name: string;
  promise: string;
  voice: string;
  colors: Record<string, string>;
  sponsorRule: string;
};

export type Channel = {
  slug: string;
  name: string;
  tagline: string;
  topics: string[];
  accent: string;
};

export type QuickMatchSample = {
  name: string;
  ageBand: string;
  city: string;
  channel: string;
  tags: string[];
  opener: string;
};

export type DailyDrop = {
  time: string;
  label: string;
  detail: string;
};

export type TournamentCard = {
  id: string;
  name: string;
  type: string;
  time: string;
  bracketSize: number;
  topic: string;
  status: string;
  prizeMode: string;
};

export type PrizeEvent = {
  date: string;
  title: string;
  sponsor: string;
  prize: string;
  rules: string[];
  topic: string;
};

export type LeaderboardEntry = {
  rank: number;
  handle: string;
  wins: number;
  streak: number;
  title: string;
};

export type WatchHighlight = {
  title: string;
  detail: string;
};

export type ThreadPreview = {
  handle: string;
  context: string;
  lastMessage: string;
  unread: number;
};

export type QuestionAnswer = {
  question: string;
  answer: string;
};

export type SupportLane = {
  title: string;
  detail: string;
};

export type ProfileSnapshot = {
  displayName: string;
  handle: string;
  city: string;
  verification: string;
  interests: string[];
  languages: string[];
  creatorRoles: string[];
  achievements: string[];
};

export type Metric = {
  label: string;
  value: string;
};

export const brand: Brand;
export const channels: Channel[];
export const quickMatchSamples: QuickMatchSample[];
export const dailyDrops: DailyDrop[];
export const tournaments: TournamentCard[];
export const featuredPrizeEvent: PrizeEvent;
export const leaderboard: LeaderboardEntry[];
export const watchHighlights: WatchHighlight[];
export const inboxThreads: ThreadPreview[];
export const faq: QuestionAnswer[];
export const supportLanes: SupportLane[];
export const profileSnapshot: ProfileSnapshot;
export const launchMetrics: Metric[];
