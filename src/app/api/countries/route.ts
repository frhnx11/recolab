import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Get distinct country codes from institutes that have researchers
    const countries = await prisma.institute.findMany({
      where: {
        countryCode: { not: null },
        currentResearchers: { some: {} },
      },
      select: {
        countryCode: true,
      },
      distinct: ["countryCode"],
      orderBy: {
        countryCode: "asc",
      },
    });

    const countryCodes = countries
      .map((c) => c.countryCode)
      .filter((code): code is string => code !== null);

    return NextResponse.json({ countries: countryCodes });
  } catch (error) {
    console.error("Countries fetch error:", error);
    return NextResponse.json(
      { error: "Failed to fetch countries" },
      { status: 500 }
    );
  }
}
