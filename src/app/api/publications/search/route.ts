import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

interface PublicationTopic {
  name: string;
  field: string;
  score: number;
}

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";
    const topicIds = searchParams.get("topicIds")?.split(",").filter(Boolean) || [];
    const instituteIds = searchParams.get("instituteIds")?.split(",").filter(Boolean) || [];
    const countries = searchParams.get("countries")?.split(",").filter(Boolean) || [];
    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);

    // Get current user's researcher profile to exclude own publications
    const currentProfile = await prisma.researcherProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    // Build where clause on Publication model, filtering through researcher relation
    const where: Prisma.PublicationWhereInput = {};

    // Exclude current user's publications
    if (currentProfile) {
      where.researcher = { id: { not: currentProfile.id } };
    }

    // Title search (case-insensitive contains)
    if (query.length >= 2) {
      where.title = {
        contains: query,
        mode: "insensitive",
      };
    }

    // Topic filter - publications by researchers who have those topics
    if (topicIds.length > 0) {
      where.researcher = {
        ...((where.researcher as Prisma.ResearcherProfileWhereInput) || {}),
        researcherTopics: {
          some: {
            topicId: { in: topicIds },
          },
        },
      };
    }

    // Institute filter - by researcher's currentInstituteId
    if (instituteIds.length > 0) {
      where.researcher = {
        ...((where.researcher as Prisma.ResearcherProfileWhereInput) || {}),
        currentInstituteId: { in: instituteIds },
      };
    }

    // Country filter - by researcher's currentInstitute.countryCode
    if (countries.length > 0) {
      where.researcher = {
        ...((where.researcher as Prisma.ResearcherProfileWhereInput) || {}),
        currentInstitute: {
          countryCode: { in: countries },
        },
      };
    }

    const publications = await prisma.publication.findMany({
      where,
      orderBy: { publicationDate: "desc" },
      take: limit,
      include: {
        researcher: {
          include: {
            user: { select: { name: true } },
            currentInstitute: { select: { name: true } },
          },
        },
      },
    });

    const formattedPublications = publications.map((pub) => {
      const topicsData = (pub.topics as PublicationTopic[] | null) || [];
      return {
        id: pub.id,
        title: pub.title,
        doi: pub.doi,
        publicationYear: pub.publicationYear,
        journalName: pub.journalName,
        type: pub.type,
        citedByCount: pub.citedByCount,
        isOpenAccess: pub.isOpenAccess,
        oaUrl: pub.oaUrl,
        topics: topicsData.slice(0, 3),
        authorName: pub.researcher.user.name,
        authorInstitution: pub.researcher.currentInstitute?.name || null,
        researcherProfileId: pub.researcher.id,
      };
    });

    return NextResponse.json({ publications: formattedPublications });
  } catch (error) {
    console.error("Publication search error:", error);
    return NextResponse.json(
      { error: "Failed to search publications" },
      { status: 500 }
    );
  }
}
