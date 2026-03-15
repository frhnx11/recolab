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

    const where: Prisma.StudentProfileWhereInput = {
      currentInstituteId: id,
      ...(query.length >= 2
        ? {
            user: {
              name: { contains: query, mode: "insensitive" },
            },
          }
        : {}),
    };

    const [students, total] = await Promise.all([
      prisma.studentProfile.findMany({
        where,
        select: {
          id: true,
          university: true,
          department: true,
          degree: true,
          major: true,
          user: {
            select: {
              name: true,
              image: true,
            },
          },
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.studentProfile.count({ where }),
    ]);

    const formatted = students.map((s) => ({
      id: s.id,
      name: s.user.name || "Unknown",
      image: s.user.image,
      institution: s.university,
      department: s.department,
      degree: s.degree,
      major: s.major,
    }));

    return NextResponse.json({
      students: formatted,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Institute students error:", error);
    return NextResponse.json(
      { error: "Failed to fetch students" },
      { status: 500 }
    );
  }
}
