import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { hashPassword } from "../src/lib/utils/password";

async function main() {
  const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
  const adapter = new PrismaPg(pool);
  const prisma = new PrismaClient({ adapter });

  const hashedPassword = await hashPassword("123456");

  const admin = await prisma.user.upsert({
    where: { email: "admin@recolab.com" },
    update: {
      password: hashedPassword,
      role: "ADMIN",
      status: "ACTIVE",
      name: "Admin",
    },
    create: {
      email: "admin@recolab.com",
      password: hashedPassword,
      role: "ADMIN",
      status: "ACTIVE",
      name: "Admin",
    },
  });

  console.log("Admin user seeded:", admin.email, admin.id);

  await prisma.$disconnect();
  await pool.end();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
