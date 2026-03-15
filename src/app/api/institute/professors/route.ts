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

    if (session.user.role !== "INSTITUTE") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const profile = await prisma.instituteProfile.findUnique({
      where: { userId: session.user.id },
      select: { instituteId: true },
    });

    if (!profile?.instituteId) {
      return NextResponse.json(
        { error: "Institute not linked" },
        { status: 400 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(Math.max(1, parseInt(searchParams.get("limit") || "20")), 50);

    const where: Prisma.ResearcherProfileWhereInput = {
      currentInstituteId: profile.instituteId,
    };

    if (query.length >= 2) {
      where.user = {
        name: {
          contains: query,
          mode: "insensitive",
        },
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
      department: prof.department,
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
    console.error("Institute professor search error:", error);
    return NextResponse.json(
      { error: "Failed to search professors" },
      { status: 500 }
    );
  }
}
