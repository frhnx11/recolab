import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthor, getAllAuthorWorks } from "@/lib/openalex/client";
import {
  transformAuthorData,
  transformAffiliations,
  transformWorks,
  transformTopics,
} from "@/lib/openalex/import";
import { hashPassword } from "@/lib/utils/password";
import { z } from "zod";

const importSchema = z.object({
  openAlexId: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(1),
  name: z.string().min(1),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validated = importSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email: validated.email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Check if OpenAlex ID is already linked
    const existingProfile = await prisma.researcherProfile.findUnique({
      where: { openAlexId: validated.openAlexId },
    });

    if (existingProfile) {
      return NextResponse.json(
        { error: "This OpenAlex profile is already linked to an account" },
        { status: 409 }
      );
    }

    // Fetch author data from OpenAlex
    const author = await getAuthor(validated.openAlexId);
    const authorData = transformAuthorData(author);
    const affiliations = transformAffiliations(author);
    const topics = transformTopics(author);

    // Fetch publications (limit to 200 for initial import)
    const works = await getAllAuthorWorks(validated.openAlexId, 200);
    const publications = transformWorks(works);

    // Hash password
    const hashedPassword = await hashPassword(validated.password);

    // Create user and profile in transaction
    const user = await prisma.$transaction(async (tx) => {
      // Create user
      const newUser = await tx.user.create({
        data: {
          email: validated.email.toLowerCase(),
          name: validated.name,
          password: hashedPassword,
          role: "RESEARCHER",
          status: "ACTIVE", // Active since verified via OpenAlex
        },
      });

      // Create researcher profile
      const profile = await tx.researcherProfile.create({
        data: {
          userId: newUser.id,
          openAlexId: authorData.openAlexId,
          openAlexData: JSON.parse(JSON.stringify(authorData.openAlexData)),
          openAlexSyncedAt: new Date(),
          institution: authorData.institution,
          orcidId: authorData.orcidId,
          scopusId: authorData.scopusId,
          worksCount: authorData.worksCount,
          citedByCount: authorData.citedByCount,
          hIndex: authorData.hIndex,
          i10Index: authorData.i10Index,
          twoYearMeanCitedness: authorData.twoYearMeanCitedness,
          isVerified: true,
          verifiedAt: new Date(),
          verificationMethod: "openalex",
        },
      });

      // Create affiliation history with Institute references
      if (affiliations.length > 0) {
        for (const aff of affiliations) {
          // Upsert Institute - check by openAlexId first, then by ror
          let institute = null;

          if (aff.institutionOpenAlexId) {
            institute = await tx.institute.upsert({
              where: { openAlexId: aff.institutionOpenAlexId },
              update: {}, // Don't update existing institutes
              create: {
                name: aff.institutionName,
                openAlexId: aff.institutionOpenAlexId,
                ror: aff.ror,
                countryCode: aff.countryCode,
                type: aff.type,
              },
            });
          } else if (aff.ror) {
            institute = await tx.institute.upsert({
              where: { ror: aff.ror },
              update: {},
              create: {
                name: aff.institutionName,
                ror: aff.ror,
                countryCode: aff.countryCode,
                type: aff.type,
              },
            });
          } else {
            // No unique identifier, create new institute
            institute = await tx.institute.create({
              data: {
                name: aff.institutionName,
                countryCode: aff.countryCode,
                type: aff.type,
              },
            });
          }

          // Create AffiliationHistory linking to Institute
          await tx.affiliationHistory.create({
            data: {
              researcherId: profile.id,
              instituteId: institute.id,
              years: aff.years,
              // Keep legacy fields for now (can be removed in future migration)
              institutionName: aff.institutionName,
              institutionOpenAlexId: aff.institutionOpenAlexId,
              ror: aff.ror,
              countryCode: aff.countryCode,
              type: aff.type,
            },
          });
        }
      }

      // Create publications
      if (publications.length > 0) {
        await tx.publication.createMany({
          data: publications.map((pub) => ({
            researcherId: profile.id,
            openAlexId: pub.openAlexId,
            doi: pub.doi,
            title: pub.title,
            abstract: pub.abstract,
            publicationDate: pub.publicationDate,
            publicationYear: pub.publicationYear,
            type: pub.type,
            citedByCount: pub.citedByCount,
            fwci: pub.fwci,
            journalName: pub.journalName,
            journalOpenAlexId: pub.journalOpenAlexId,
            isOpenAccess: pub.isOpenAccess,
            oaUrl: pub.oaUrl,
            topics: pub.topics,
            keywords: pub.keywords,
            coauthors: pub.coauthors,
          })),
        });
      }

      // Create research topics with ResearcherTopic junction
      if (topics.length > 0) {
        for (const topic of topics) {
          // Upsert ResearchTopic
          const researchTopic = await tx.researchTopic.upsert({
            where: { openAlexId: topic.openAlexId },
            update: {}, // Don't update existing topics
            create: {
              name: topic.name,
              openAlexId: topic.openAlexId,
              subfield: topic.subfield,
              subfieldId: topic.subfieldId,
              field: topic.field,
              fieldId: topic.fieldId,
              domain: topic.domain,
              domainId: topic.domainId,
            },
          });

          // Create ResearcherTopic junction with works count
          await tx.researcherTopic.create({
            data: {
              researcherId: profile.id,
              topicId: researchTopic.id,
              worksCount: topic.count,
            },
          });
        }
      }

      return newUser;
    });

    return NextResponse.json(
      {
        message: "Account created successfully",
        userId: user.id,
        stats: {
          publicationsImported: publications.length,
          affiliationsImported: affiliations.length,
          topicsImported: topics.length,
        },
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    console.error("OpenAlex import error:", error);
    return NextResponse.json(
      { error: "Failed to import from OpenAlex" },
      { status: 500 }
    );
  }
}
