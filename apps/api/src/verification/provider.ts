import crypto from "node:crypto";
import type { AppConfig, SafeUser, VerificationSession } from "../contracts.js";

export interface VerificationProvider {
  start(user: SafeUser): Promise<VerificationSession>;
}

class MockVerificationProvider implements VerificationProvider {
  async start(_user: SafeUser): Promise<VerificationSession> {
    return {
      provider: "mock",
      inquiryId: `mock_${crypto.randomUUID()}`,
      mode: "simulated",
      launchUrl: null,
    };
  }
}

class HostedPlaceholderVerificationProvider implements VerificationProvider {
  constructor(private readonly provider: VerificationSession["provider"]) {}

  async start(user: SafeUser): Promise<VerificationSession> {
    return {
      provider: this.provider,
      inquiryId: `${this.provider}_${crypto.randomUUID()}`,
      mode: "hosted_link",
      launchUrl: `https://example.invalid/${this.provider}/verify?user=${encodeURIComponent(user.id)}`,
    };
  }
}

export function createVerificationProvider(config: AppConfig): VerificationProvider {
  if (config.verificationProvider === "persona") {
    return new HostedPlaceholderVerificationProvider("persona");
  }

  if (config.verificationProvider === "stripe_identity") {
    return new HostedPlaceholderVerificationProvider("stripe_identity");
  }

  return new MockVerificationProvider();
}
