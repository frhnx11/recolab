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

    const where: Prisma.StudentProfileWhereInput = {};

    if (query.length >= 2) {
      where.user = {
        name: {
          contains: query,
          mode: "insensitive",
        },
      };
    }

    if (topicIds.length > 0) {
      const topics = await prisma.researchTopic.findMany({
        where: { id: { in: topicIds } },
        select: { name: true },
      });
      const topicNames = topics.map((t) => t.name);
      if (topicNames.length > 0) {
        where.researchInterests = { hasSome: topicNames };
      }
    }

    if (instituteIds.length > 0) {
      where.currentInstituteId = { in: instituteIds };
    }

    if (countries.length > 0) {
      where.currentInstitute = {
        countryCode: { in: countries },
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
          currentInstitute: {
            select: {
              name: true,
              countryCode: true,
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
      institution: student.currentInstitute?.name || student.university,
      department: student.department,
      country: student.currentInstitute?.countryCode,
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
    console.error("Admin student search error:", error);
    return NextResponse.json(
      { error: "Failed to search students" },
      { status: 500 }
    );
  }
}
