/**
 * Migration script to move existing AffiliationHistory data to new Institute model
 *
 * Run with: npx tsx scripts/migrate-affiliations-to-institutes.ts
 */

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const connectionString = process.env.DATABASE_URL!;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Starting migration of affiliations to institutes...");

  // 1. Get all unique institutions from AffiliationHistory
  const affiliations = await prisma.affiliationHistory.findMany({
    where: {
      instituteId: null, // Only unmigrated records
      institutionOpenAlexId: { not: null },
    },
    select: {
      id: true,
      institutionName: true,
      institutionOpenAlexId: true,
      ror: true,
      countryCode: true,
      type: true,
    },
  });

  console.log(`Found ${affiliations.length} affiliations to migrate`);

  // Extract unique institutions by openAlexId
  const uniqueInstitutions = new Map<
    string,
    {
      institutionName: string | null;
      institutionOpenAlexId: string;
      ror: string | null;
      countryCode: string | null;
      type: string | null;
    }
  >();

  for (const aff of affiliations) {
    if (aff.institutionOpenAlexId && !uniqueInstitutions.has(aff.institutionOpenAlexId)) {
      uniqueInstitutions.set(aff.institutionOpenAlexId, {
        institutionName: aff.institutionName,
        institutionOpenAlexId: aff.institutionOpenAlexId,
        ror: aff.ror,
        countryCode: aff.countryCode,
        type: aff.type,
      });
    }
  }

  console.log(`Found ${uniqueInstitutions.size} unique institutions`);

  // 2. Create Institute for each unique institution
  let institutesCreated = 0;
  for (const inst of uniqueInstitutions.values()) {
    try {
      await prisma.institute.upsert({
        where: { openAlexId: inst.institutionOpenAlexId },
        update: {}, // Don't update existing
        create: {
          name: inst.institutionName || "Unknown Institution",
          openAlexId: inst.institutionOpenAlexId,
          ror: inst.ror,
          countryCode: inst.countryCode,
          type: inst.type,
        },
      });
      institutesCreated++;
    } catch (error) {
      console.error(`Error creating institute for ${inst.institutionOpenAlexId}:`, error);
    }
  }

  console.log(`Created/verified ${institutesCreated} institutes`);

  // 3. Update AffiliationHistory with instituteId
  let affiliationsUpdated = 0;
  for (const aff of affiliations) {
    if (!aff.institutionOpenAlexId) continue;

    const institute = await prisma.institute.findUnique({
      where: { openAlexId: aff.institutionOpenAlexId },
    });

    if (institute) {
      await prisma.affiliationHistory.update({
        where: { id: aff.id },
        data: { instituteId: institute.id },
      });
      affiliationsUpdated++;
    }
  }

  console.log(`Updated ${affiliationsUpdated} affiliation records with instituteId`);

  // 4. Handle affiliations without openAlexId (create institutes by name)
  const affiliationsWithoutOpenAlexId = await prisma.affiliationHistory.findMany({
    where: {
      instituteId: null,
      institutionOpenAlexId: null,
      institutionName: { not: null },
    },
    select: {
      id: true,
      institutionName: true,
      ror: true,
      countryCode: true,
      type: true,
    },
  });

  console.log(`Found ${affiliationsWithoutOpenAlexId.length} affiliations without OpenAlex ID`);

  for (const aff of affiliationsWithoutOpenAlexId) {
    if (!aff.institutionName) continue;

    // Try to find by ROR if available, otherwise create new
    let institute = aff.ror
      ? await prisma.institute.findUnique({ where: { ror: aff.ror } })
      : null;

    if (!institute) {
      // Find by name (case-insensitive match)
      institute = await prisma.institute.findFirst({
        where: { name: aff.institutionName },
      });
    }

    if (!institute) {
      // Create new institute
      institute = await prisma.institute.create({
        data: {
          name: aff.institutionName,
          ror: aff.ror,
          countryCode: aff.countryCode,
          type: aff.type,
        },
      });
      institutesCreated++;
    }

    await prisma.affiliationHistory.update({
      where: { id: aff.id },
      data: { instituteId: institute.id },
    });
    affiliationsUpdated++;
  }

  console.log("\nMigration Summary:");
  console.log(`- Institutes created/verified: ${institutesCreated}`);
  console.log(`- Affiliations updated: ${affiliationsUpdated}`);

  // Verify migration
  const unmigrated = await prisma.affiliationHistory.count({
    where: { instituteId: null },
  });

  if (unmigrated > 0) {
    console.warn(`\nWarning: ${unmigrated} affiliations still have no instituteId`);
  } else {
    console.log("\nAll affiliations have been migrated successfully!");
  }
}

main()
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
