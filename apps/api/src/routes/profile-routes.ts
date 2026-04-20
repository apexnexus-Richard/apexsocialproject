import type { FastifyPluginAsync } from "fastify";
import { z } from "zod";
import { requireUser } from "../auth.js";

const updateProfileSchema = z.object({
  displayName: z.string().min(2).max(60).optional(),
  cityRegion: z.string().min(2).max(80).optional(),
  bio: z.string().max(280).optional(),
  interests: z.array(z.string().min(1).max(40)).max(12).optional(),
  languages: z.array(z.string().min(1).max(40)).max(8).optional(),
  creatorRoles: z.array(z.string().min(1).max(40)).max(8).optional(),
  expertiseTags: z.array(z.string().min(1).max(40)).max(10).optional(),
});

export const profileRoutes: FastifyPluginAsync = async (app) => {
  app.get("/api/profile/me", async (request, reply) => {
    const user = await requireUser(request, reply);

    if (!user) {
      return;
    }

    return { user };
  });

  app.patch("/api/profile/me", async (request, reply) => {
    const user = await requireUser(request, reply);

    if (!user) {
      return;
    }

    const parsed = updateProfileSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.code(400).send({
        error: "INVALID_INPUT",
        message: "Profile update payload is invalid.",
        issues: parsed.error.flatten(),
      });
    }

    const next = await app.stores.users.updateUser(user.id, (current) => ({
      ...current,
      displayName: parsed.data.displayName?.trim() ?? current.displayName,
      cityRegion: parsed.data.cityRegion?.trim() ?? current.cityRegion,
      bio: parsed.data.bio?.trim() ?? current.bio,
      interests: parsed.data.interests ?? current.interests,
      languages: parsed.data.languages ?? current.languages,
      creatorRoles: parsed.data.creatorRoles ?? current.creatorRoles,
      expertiseTags: parsed.data.expertiseTags ?? current.expertiseTags,
    }));

    return { user: next };
  });
};
