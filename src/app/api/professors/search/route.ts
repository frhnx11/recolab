import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";

    // Support both single and multi-select params (comma-separated)
    const topicIds = searchParams.get("topicIds")?.split(",").filter(Boolean) || [];
    const instituteIds = searchParams.get("instituteIds")?.split(",").filter(Boolean) || [];
    const countries = searchParams.get("countries")?.split(",").filter(Boolean) || [];

    // Legacy single-value params (for backwards compatibility)
    const legacyTopicId = searchParams.get("topicId");
    const legacyInstituteId = searchParams.get("instituteId");
    const legacyCountry = searchParams.get("country");

    if (legacyTopicId && topicIds.length === 0) topicIds.push(legacyTopicId);
    if (legacyInstituteId && instituteIds.length === 0) instituteIds.push(legacyInstituteId);
    if (legacyCountry && countries.length === 0) countries.push(legacyCountry);

    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);

    // Get current user's researcher profile to exclude from results
    const currentProfile = await prisma.researcherProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    // Build where clause with all filters
    const where: Prisma.ResearcherProfileWhereInput = {};

    // Exclude current user
    if (currentProfile) {
      where.id = { not: currentProfile.id };
    }

    // Name search (searches user.name)
    if (query.length >= 2) {
      where.user = {
        name: {
          contains: query,
          mode: "insensitive",
        },
      };
    }

    // Topic filter (OR logic - match ANY of the selected topics)
    if (topicIds.length > 0) {
      where.researcherTopics = {
        some: {
          topicId: { in: topicIds },
        },
      };
    }

    // Institute filter (OR logic - match ANY of the selected institutes)
    if (instituteIds.length > 0) {
      where.currentInstituteId = { in: instituteIds };
    }

    // Country filter (OR logic - match ANY of the selected countries)
    if (countries.length > 0) {
      where.currentInstitute = {
        countryCode: { in: countries },
      };
    }

    const professors = await prisma.researcherProfile.findMany({
      where,
      include: {
        user: {
          select: {
            name: true,
            image: true,
          },
        },
        currentInstitute: {
          select: {
            name: true,
            countryCode: true,
          },
        },
        researcherTopics: {
          include: {
            topic: {
              select: {
                id: true,
                name: true,
              },
            },
          },
          take: 3,
          orderBy: {
            worksCount: "desc",
          },
        },
      },
      orderBy: [
        { citedByCount: "desc" },
        { worksCount: "desc" },
      ],
      take: limit,
    });

    // Format the response
    const formattedProfessors = professors.map((prof) => ({
      id: prof.id,
      name: prof.user.name,
      image: prof.user.image,
      institution: prof.currentInstitute?.name || prof.institution,
      department: prof.department,
      country: prof.currentInstitute?.countryCode,
      topics: prof.researcherTopics.map((rt) => ({
        id: rt.topic.id,
        name: rt.topic.name,
      })),
      worksCount: prof.worksCount,
      citedByCount: prof.citedByCount,
    }));

    return NextResponse.json({ professors: formattedProfessors });
  } catch (error) {
    console.error("Professor search error:", error);
    return NextResponse.json(
      { error: "Failed to search professors" },
      { status: 500 }
    );
  }
}
