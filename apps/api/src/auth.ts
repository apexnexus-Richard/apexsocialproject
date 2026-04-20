import type { FastifyReply, FastifyRequest } from "fastify";
import type { AuthTokenPayload, SafeUser, UserRecord } from "./contracts.js";

export async function requireUser(request: FastifyRequest, reply: FastifyReply): Promise<SafeUser | null> {
  try {
    const payload = await request.jwtVerify<AuthTokenPayload>();
    const user = await request.server.stores.users.findUserById(payload.sub);

    if (!user) {
      reply.code(401).send({ error: "SESSION_INVALID", message: "This session no longer maps to a user." });
      return null;
    }

    return request.server.stores.users.sanitize(user);
  } catch {
    reply.code(401).send({ error: "UNAUTHORIZED", message: "A valid bearer token is required." });
    return null;
  }
}

export async function issueToken(request: FastifyRequest, user: UserRecord | SafeUser) {
  return request.server.jwt.sign({
    sub: user.id,
    email: user.email,
  });
}
