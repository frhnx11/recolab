import NextAuth from "next-auth";
import { prisma } from "@/lib/prisma";
import { credentialsProvider } from "@/lib/auth/credentials";
import { jwtCallback, sessionCallback } from "@/lib/auth/callbacks";

export const { handlers, auth, signIn, signOut } = NextAuth({
  // Note: Adapter removed for credentials-only auth
  // PrismaAdapter expects standard User fields, but we have custom role/status
  // We handle user creation ourselves in the registration API
  providers: [credentialsProvider],
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60,
    updateAge: 24 * 60 * 60,
  },
  pages: {
    signIn: "/login",
    signOut: "/login",
    error: "/login",
  },
  callbacks: {
    jwt: jwtCallback,
    session: sessionCallback,
  },
  events: {
    signIn: async ({ user }) => {
      if (user.id) {
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLoginAt: new Date() },
        });
      }
    },
  },
});
