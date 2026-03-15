import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";

    if (query.length < 2) {
      return NextResponse.json({ topics: [] });
    }

    const topics = await prisma.researchTopic.findMany({
      where: {
        name: {
          contains: query,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        name: true,
        field: true,
        domain: true,
      },
      orderBy: {
        name: "asc",
      },
      take: 10,
    });

    return NextResponse.json({ topics });
  } catch (error) {
    console.error("Topic search error:", error);
    return NextResponse.json(
      { error: "Failed to search topics" },
      { status: 500 }
    );
  }
}
