import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getAuthor, getAllAuthorWorks } from "@/lib/openalex/client";
import {
  transformAuthorData,
  transformAffiliations,
  transformWorks,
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

      // Create affiliation history
      if (affiliations.length > 0) {
        await tx.affiliationHistory.createMany({
          data: affiliations.map((aff) => ({
            researcherId: profile.id,
            institutionName: aff.institutionName,
            institutionOpenAlexId: aff.institutionOpenAlexId,
            ror: aff.ror,
            countryCode: aff.countryCode,
            type: aff.type,
            years: aff.years,
          })),
        });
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

      return newUser;
    });

    return NextResponse.json(
      {
        message: "Account created successfully",
        userId: user.id,
        stats: {
          publicationsImported: publications.length,
          affiliationsImported: affiliations.length,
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
