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

    if (session.user.role !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";
    const topicIds = searchParams.get("topicIds")?.split(",").filter(Boolean) || [];
    const instituteIds = searchParams.get("instituteIds")?.split(",").filter(Boolean) || [];
    const countries = searchParams.get("countries")?.split(",").filter(Boolean) || [];
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(Math.max(1, parseInt(searchParams.get("limit") || "20")), 50);

    const where: Prisma.ResearcherProfileWhereInput = {};

    if (query.length >= 2) {
      where.user = {
        name: {
          contains: query,
          mode: "insensitive",
        },
      };
    }

    if (topicIds.length > 0) {
      where.researcherTopics = {
        some: {
          topicId: { in: topicIds },
        },
      };
    }

    if (instituteIds.length > 0) {
      where.currentInstituteId = { in: instituteIds };
    }

    if (countries.length > 0) {
      where.currentInstitute = {
        countryCode: { in: countries },
      };
    }

    const [professors, total] = await Promise.all([
      prisma.researcherProfile.findMany({
        where,
        include: {
          user: {
            select: {
              name: true,
              email: true,
              image: true,
              status: true,
              createdAt: true,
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
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.researcherProfile.count({ where }),
    ]);

    const formattedProfessors = professors.map((prof) => ({
      id: prof.id,
      userId: prof.userId,
      name: prof.user.name,
      email: prof.user.email,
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
      status: prof.user.status,
      createdAt: prof.user.createdAt,
    }));

    return NextResponse.json({
      professors: formattedProfessors,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin professor search error:", error);
    return NextResponse.json(
      { error: "Failed to search professors" },
      { status: 500 }
    );
  }
}
