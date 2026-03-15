/**
 * Migration script to move existing topics from openAlexData to ResearchTopic model
 *
 * Run with: npx tsx scripts/migrate-topics-to-research-topics.ts
 */

import "dotenv/config";
import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";

const connectionString = process.env.DATABASE_URL!;
const pool = new pg.Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

interface OpenAlexTopic {
  id: string;
  display_name: string;
  count: number;
  subfield: {
    id: string;
    display_name: string;
  };
  field: {
    id: string;
    display_name: string;
  };
  domain: {
    id: string;
    display_name: string;
  };
}

interface OpenAlexData {
  topics?: OpenAlexTopic[];
}

async function main() {
  console.log("Starting migration of topics to ResearchTopic model...");

  // Get all researcher profiles with openAlexData
  const profiles = await prisma.researcherProfile.findMany({
    where: {
      openAlexData: { not: undefined },
    },
    select: {
      id: true,
      openAlexData: true,
    },
  });

  console.log(`Found ${profiles.length} researcher profiles to process`);

  let topicsCreated = 0;
  let researcherTopicsCreated = 0;

  for (const profile of profiles) {
    const openAlexData = profile.openAlexData as OpenAlexData | null;
    const topics = openAlexData?.topics || [];

    if (topics.length === 0) {
      continue;
    }

    // Check if this researcher already has topics migrated
    const existingResearcherTopics = await prisma.researcherTopic.count({
      where: { researcherId: profile.id },
    });

    if (existingResearcherTopics > 0) {
      console.log(`Skipping profile ${profile.id} - already has ${existingResearcherTopics} topics`);
      continue;
    }

    console.log(`Processing profile ${profile.id} with ${topics.length} topics`);

    for (const topic of topics) {
      try {
        // Upsert ResearchTopic
        const researchTopic = await prisma.researchTopic.upsert({
          where: { openAlexId: topic.id },
          update: {},
          create: {
            name: topic.display_name,
            openAlexId: topic.id,
            subfield: topic.subfield.display_name,
            subfieldId: topic.subfield.id,
            field: topic.field.display_name,
            fieldId: topic.field.id,
            domain: topic.domain.display_name,
            domainId: topic.domain.id,
          },
        });

        // Check if ResearcherTopic already exists
        const existingLink = await prisma.researcherTopic.findUnique({
          where: {
            researcherId_topicId: {
              researcherId: profile.id,
              topicId: researchTopic.id,
            },
          },
        });

        if (!existingLink) {
          await prisma.researcherTopic.create({
            data: {
              researcherId: profile.id,
              topicId: researchTopic.id,
              worksCount: topic.count,
            },
          });
          researcherTopicsCreated++;
        }

        topicsCreated++;
      } catch (error) {
        console.error(`Error creating topic ${topic.id}:`, error);
      }
    }
  }

  console.log("\nMigration Summary:");
  console.log(`- Research topics created/verified: ${topicsCreated}`);
  console.log(`- Researcher-topic links created: ${researcherTopicsCreated}`);

  // Verify
  const totalTopics = await prisma.researchTopic.count();
  const totalLinks = await prisma.researcherTopic.count();
  console.log(`\nTotal in database:`);
  console.log(`- ResearchTopic records: ${totalTopics}`);
  console.log(`- ResearcherTopic links: ${totalLinks}`);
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
