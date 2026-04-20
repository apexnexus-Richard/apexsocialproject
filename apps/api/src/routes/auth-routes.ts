import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { issueToken, requireUser } from "../auth.js";
import { hashPassword, verifyPassword } from "../security.js";

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
  displayName: z.string().min(2).max(60),
  handle: z.string().min(3).max(24).regex(/^[a-zA-Z0-9_]+$/),
  cityRegion: z.string().min(2).max(80),
});

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).max(128),
});

export const authRoutes: FastifyPluginAsync = async (app) => {
  app.post("/api/auth/register", async (request, reply) => {
    const parsed = registerSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: "INVALID_INPUT",
        message: "Registration payload is invalid.",
        issues: parsed.error.flatten(),
      });
    }

    const email = parsed.data.email.toLowerCase();
    const handle = parsed.data.handle.toLowerCase();

    const [existingEmail, existingHandle] = await Promise.all([
      app.stores.users.findUserByEmail(email),
      app.stores.users.findUserByHandle(handle),
    ]);

    if (existingEmail) {
      return reply.code(409).send({ error: "EMAIL_TAKEN", message: "That email already has an account." });
    }

    if (existingHandle) {
      return reply.code(409).send({ error: "HANDLE_TAKEN", message: "That handle is already in use." });
    }

    const user = await app.stores.users.createUser({
      email,
      passwordHash: hashPassword(parsed.data.password),
      displayName: parsed.data.displayName.trim(),
      handle,
      cityRegion: parsed.data.cityRegion.trim(),
      bio: "",
      interests: [],
      languages: [],
      creatorRoles: [],
      expertiseTags: [],
      verificationStatus: "browse_only",
      verificationProvider: null,
      verificationInquiryId: null,
      ageBand: null,
      reputationState: "good_standing",
      verificationStartedAt: null,
      verifiedAt: null,
    });

    const token = await issueToken(request, user);

    return reply.code(201).send({
      token,
      user,
    });
  });

  app.post("/api/auth/login", async (request, reply) => {
    const parsed = loginSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: "INVALID_INPUT",
        message: "Login payload is invalid.",
        issues: parsed.error.flatten(),
      });
    }

    const user = await app.stores.users.findUserByEmail(parsed.data.email.toLowerCase());

    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      return reply.code(401).send({
        error: "INVALID_CREDENTIALS",
        message: "Email or password did not match.",
      });
    }

    const token = await issueToken(request, user);

    return {
      token,
      user: app.stores.users.sanitize(user),
    };
  });

  app.get("/api/auth/session", async (request, reply) => {
    const user = await requireUser(request, reply);

    if (!user) {
      return;
    }

    return {
      user,
    };
  });
};
