import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { requireUser } from "../auth.js";
import { createVerificationProvider } from "../verification/provider.js";

const completeVerificationSchema = z.object({
  ageBand: z.string().min(2).max(20),
});

export const verificationRoutes: FastifyPluginAsync = async (app) => {
  const provider = createVerificationProvider(app.appConfig);

  app.get("/api/verification/status", async (request, reply) => {
    const user = await requireUser(request, reply);

    if (!user) {
      return;
    }

    return {
      verification: {
        status: user.verificationStatus,
        provider: user.verificationProvider,
        inquiryId: user.verificationInquiryId,
        startedAt: user.verificationStartedAt,
        verifiedAt: user.verifiedAt,
      },
    };
  });

  app.post("/api/verification/start", async (request, reply) => {
    const user = await requireUser(request, reply);

    if (!user) {
      return;
    }

    const session = await provider.start(user);

    const next = await app.stores.users.updateUser(user.id, (current) => ({
      ...current,
      verificationStatus: current.verificationStatus === "verified" ? "verified" : "pending",
      verificationProvider: session.provider,
      verificationInquiryId: session.inquiryId,
      verificationStartedAt: current.verificationStartedAt ?? new Date().toISOString(),
    }));

    return {
      verification: {
        status: next?.verificationStatus ?? "pending",
        provider: session.provider,
        inquiryId: session.inquiryId,
        mode: session.mode,
        launchUrl: session.launchUrl,
      },
    };
  });

  app.post("/api/verification/complete", async (request, reply) => {
    const user = await requireUser(request, reply);

    if (!user) {
      return;
    }

    const parsed = completeVerificationSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: "INVALID_INPUT",
        message: "Verification completion payload is invalid.",
        issues: parsed.error.flatten(),
      });
    }

    const next = await app.stores.users.updateUser(user.id, (current) => ({
      ...current,
      verificationStatus: "verified",
      ageBand: parsed.data.ageBand,
      verificationStartedAt: current.verificationStartedAt ?? new Date().toISOString(),
      verifiedAt: new Date().toISOString(),
    }));

    return {
      user: next,
    };
  });
};
