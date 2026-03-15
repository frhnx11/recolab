import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { Prisma } from "@/generated/prisma/client";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(
      Math.max(1, parseInt(searchParams.get("limit") || "20")),
      50
    );

    const where: Prisma.ResearcherProfileWhereInput = {
      currentInstituteId: id,
      ...(query.length >= 2
        ? {
            user: {
              name: { contains: query, mode: "insensitive" },
            },
          }
        : {}),
    };

    const [professors, total] = await Promise.all([
      prisma.researcherProfile.findMany({
        where,
        select: {
          id: true,
          institution: true,
          department: true,
          worksCount: true,
          citedByCount: true,
          user: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: [{ citedByCount: "desc" }, { worksCount: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.researcherProfile.count({ where }),
    ]);

    const formatted = professors.map((p) => ({
      id: p.id,
      name: p.user.name || "Unknown",
      image: p.user.image,
      institution: p.institution,
      department: p.department,
      worksCount: p.worksCount,
      citedByCount: p.citedByCount,
    }));

    return NextResponse.json({
      professors: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Institute professors error:", error);
    return NextResponse.json(
      { error: "Failed to fetch professors" },
      { status: 500 }
    );
  }
}
