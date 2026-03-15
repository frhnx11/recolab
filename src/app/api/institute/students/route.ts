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

    const where: Prisma.StudentProfileWhereInput = {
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

    const [students, total] = await Promise.all([
      prisma.studentProfile.findMany({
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
        },
        orderBy: { createdAt: "desc" },
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.studentProfile.count({ where }),
    ]);

    const formattedStudents = students.map((student) => ({
      id: student.id,
      userId: student.userId,
      name: student.user.name,
      email: student.user.email,
      image: student.user.image,
      department: student.department,
      degree: student.degree,
      major: student.major,
      researchInterests: student.researchInterests,
      status: student.user.status,
      createdAt: student.user.createdAt,
    }));

    return NextResponse.json({
      students: formattedStudents,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Institute student search error:", error);
    return NextResponse.json(
      { error: "Failed to search students" },
      { status: 500 }
    );
  }
}
