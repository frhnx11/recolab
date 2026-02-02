import type { JWT } from "next-auth/jwt";
import type { Session, User } from "next-auth";

export async function jwtCallback({
  token,
  user,
  trigger,
  session,
}: {
  token: JWT;
  user?: User;
  trigger?: "signIn" | "signUp" | "update";
  session?: Session;
}) {
  if (user && user.id) {
    token.id = user.id;
    token.email = user.email ?? null;
    token.name = user.name ?? null;
    token.role = user.role;
    token.status = user.status;
    token.emailVerified = user.emailVerified ?? null;
  }

  if (trigger === "update" && session) {
    token.name = session.user.name ?? token.name;
    token.image = session.user.image ?? token.image;
  }

  return token;
}

export async function sessionCallback({
  session,
  token,
}: {
  session: Session;
  token: JWT;
}) {
  if (token && session.user) {
    session.user.id = token.id as string;
    session.user.role = token.role;
    session.user.status = token.status;
    session.user.emailVerified = token.emailVerified;
  }

  return session;
}
