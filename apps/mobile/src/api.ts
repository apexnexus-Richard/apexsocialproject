import { API_BASE_URL } from "./config";

export type MobileUser = {
  id: string;
  email: string;
  displayName: string;
  handle: string;
  cityRegion: string;
  bio: string;
  interests: string[];
  languages: string[];
  creatorRoles: string[];
  expertiseTags: string[];
  verificationStatus: "browse_only" | "pending" | "verified";
  verificationProvider: "mock" | "persona" | "stripe_identity" | null;
  verificationInquiryId: string | null;
  ageBand: string | null;
  reputationState: "good_standing" | "cooldown" | "banned";
  verificationStartedAt: string | null;
  verifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
};

export type VerificationResponse = {
  verification: {
    status: MobileUser["verificationStatus"];
    provider: MobileUser["verificationProvider"];
    inquiryId: string | null;
    mode?: "simulated" | "hosted_link";
    launchUrl?: string | null;
    startedAt?: string | null;
    verifiedAt?: string | null;
  };
};

type RequestOptions = {
  method?: string;
  token?: string | null;
  body?: unknown;
};

async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    method: options.method ?? "GET",
    headers: {
      "Content-Type": "application/json",
      ...(options.token ? { Authorization: `Bearer ${options.token}` } : {}),
    },
    body: options.body ? JSON.stringify(options.body) : undefined,
  });

  if (!response.ok) {
    let message = `Request failed with status ${response.status}`;

    try {
      const data = (await response.json()) as { message?: string };
      if (data.message) {
        message = data.message;
      }
    } catch {
      // Ignore body parse issues and keep the default message.
    }

    throw new Error(message);
  }

  return (await response.json()) as T;
}

export async function register(payload: {
  email: string;
  password: string;
  displayName: string;
  handle: string;
  cityRegion: string;
}) {
  return apiRequest<{ token: string; user: MobileUser }>("/api/auth/register", {
    method: "POST",
    body: payload,
  });
}

export async function login(payload: { email: string; password: string }) {
  return apiRequest<{ token: string; user: MobileUser }>("/api/auth/login", {
    method: "POST",
    body: payload,
  });
}

export async function getSession(token: string) {
  return apiRequest<{ user: MobileUser }>("/api/auth/session", { token });
}

export async function getVerificationStatus(token: string) {
  return apiRequest<VerificationResponse>("/api/verification/status", { token });
}

export async function updateProfile(
  token: string,
  payload: {
    displayName?: string;
    cityRegion?: string;
    bio?: string;
    interests?: string[];
    languages?: string[];
    creatorRoles?: string[];
    expertiseTags?: string[];
  },
) {
  return apiRequest<{ user: MobileUser }>("/api/profile/me", {
    method: "PATCH",
    token,
    body: payload,
  });
}

export async function startVerification(token: string) {
  return apiRequest<VerificationResponse>("/api/verification/start", {
    method: "POST",
    token,
  });
}

export async function completeVerification(token: string, ageBand: string) {
  return apiRequest<{ user: MobileUser }>("/api/verification/complete", {
    method: "POST",
    token,
    body: { ageBand },
  });
}
