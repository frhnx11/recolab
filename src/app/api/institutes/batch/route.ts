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
    const idsParam = searchParams.get("ids") || "";
    const ids = idsParam.split(",").filter(Boolean);

    if (ids.length === 0) {
      return NextResponse.json({ institutes: [] });
    }

    const institutes = await prisma.institute.findMany({
      where: {
        id: { in: ids },
      },
      select: {
        id: true,
        name: true,
        countryCode: true,
        city: true,
      },
    });

    return NextResponse.json({ institutes });
  } catch (error) {
    console.error("Institute batch fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch institutes" },
      { status: 500 }
    );
  }
}
