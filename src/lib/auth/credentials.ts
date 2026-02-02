import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import { verifyPassword } from "@/lib/utils/password";
import { loginSchema } from "@/lib/validations/auth";

export const credentialsProvider = Credentials({
  id: "credentials",
  name: "credentials",
  credentials: {
    email: { label: "Email", type: "email" },
    password: { label: "Password", type: "password" },
  },
  async authorize(credentials) {
    try {
      const validated = loginSchema.safeParse(credentials);
      if (!validated.success) {
        return null;
      }

      const { email, password } = validated.data;

      const user = await prisma.user.findUnique({
        where: { email: email.toLowerCase().trim() },
        include: {
          studentProfile: true,
          researcherProfile: true,
          instituteProfile: true,
        },
      });

      if (!user || !user.password) {
        return null;
      }

      if (user.status === "SUSPENDED" || user.status === "DEACTIVATED") {
        return null;
      }

      const isValidPassword = await verifyPassword(password, user.password);
      if (!isValidPassword) {
        return null;
      }

      return {
        id: user.id,
        email: user.email,
        name: user.name,
        image: user.image,
        role: user.role,
        status: user.status,
        emailVerified: user.emailVerified,
      };
    } catch (error) {
      console.error("Auth error:", error);
      return null;
    }
  },
});
