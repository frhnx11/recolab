import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const query = searchParams.get("q")?.trim() || "";

    if (query.length < 2) {
      return NextResponse.json({ institutes: [] });
    }

    const institutes = await prisma.institute.findMany({
      where: {
        name: {
          contains: query,
          mode: "insensitive",
        },
      },
      select: {
        id: true,
        name: true,
        countryCode: true,
        type: true,
        city: true,
      },
      orderBy: {
        name: "asc",
      },
      take: 10,
    });

    return NextResponse.json({ institutes });
  } catch (error) {
    console.error("Institute search error:", error);
    return NextResponse.json(
      { error: "Failed to search institutes" },
      { status: 500 }
    );
  }
}
