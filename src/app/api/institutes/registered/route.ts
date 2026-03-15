import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(Math.max(1, parseInt(searchParams.get("limit") || "20")), 50);

    const where = {
      ...(query.length >= 2
        ? { name: { contains: query, mode: "insensitive" as const } }
        : {}),
    };

    const allInstitutes = await prisma.institute.findMany({
      where,
      select: {
        id: true,
        name: true,
        countryCode: true,
        type: true,
        city: true,
        website: true,
        logoUrl: true,
        _count: {
          select: {
            currentResearchers: true,
            currentStudents: true,
          },
        },
      },
    });

    const total = allInstitutes.length;

    // Sort by total members (professors + students) descending, then alphabetically
    allInstitutes.sort((a, b) => {
      const totalA = a._count.currentResearchers + a._count.currentStudents;
      const totalB = b._count.currentResearchers + b._count.currentStudents;
      if (totalB !== totalA) return totalB - totalA;
      return a.name.localeCompare(b.name);
    });

    const paginated = allInstitutes.slice((page - 1) * limit, page * limit);

    const formattedInstitutes = paginated.map((inst) => ({
      id: inst.id,
      name: inst.name,
      countryCode: inst.countryCode,
      type: inst.type,
      city: inst.city,
      website: inst.website,
      logoUrl: inst.logoUrl,
      professorCount: inst._count.currentResearchers,
      studentCount: inst._count.currentStudents,
    }));

    return NextResponse.json({
      institutes: formattedInstitutes,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Registered institutes error:", error);
    return NextResponse.json(
      { error: "Failed to fetch registered institutes" },
      { status: 500 }
    );
  }
}
