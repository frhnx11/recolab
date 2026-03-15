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

    const limit = Math.min(parseInt(searchParams.get("limit") || "20"), 50);

    // Get current user's student profile to exclude from results
    const currentProfile = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    // Build where clause with all filters
    const where: Prisma.StudentProfileWhereInput = {};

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

    // Topic filter: convert topicIds to topic names, then match against researchInterests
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

    const students = await prisma.studentProfile.findMany({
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
      },
      orderBy: { createdAt: "desc" },
      take: limit,
    });

    // Format the response
    const formattedStudents = students.map((student) => ({
      id: student.id,
      userId: student.userId,
      name: student.user.name,
      image: student.user.image,
      institution: student.currentInstitute?.name || student.university,
      department: student.department,
      country: student.currentInstitute?.countryCode,
      degree: student.degree,
      major: student.major,
      researchInterests: student.researchInterests,
    }));

    return NextResponse.json({ students: formattedStudents });
  } catch (error) {
    console.error("Student search error:", error);
    return NextResponse.json(
      { error: "Failed to search students" },
      { status: 500 }
    );
  }
}
