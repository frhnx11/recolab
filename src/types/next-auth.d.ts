import { UserRole, AccountStatus } from "@/generated/prisma/client";
import type { DefaultSession, DefaultUser } from "next-auth";
import type { JWT as DefaultJWT } from "next-auth/jwt";

declare module "next-auth" {
  interface User extends DefaultUser {
    role: UserRole;
    status: AccountStatus;
    emailVerified: Date | null;
  }

  interface Session extends DefaultSession {
    user: {
      id: string;
      role: UserRole;
      status: AccountStatus;
      emailVerified: Date | null;
    } & DefaultSession["user"];
  }
}

declare module "next-auth/jwt" {
  interface JWT extends DefaultJWT {
    id: string;
    role: UserRole;
    status: AccountStatus;
    emailVerified: Date | null;
  }
}
