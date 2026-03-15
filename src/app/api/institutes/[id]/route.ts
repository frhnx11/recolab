import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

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

    const institute = await prisma.institute.findUnique({
      where: { id },
      include: {
        accountProfile: true,
        _count: {
          select: {
            currentResearchers: true,
            currentStudents: true,
          },
        },
      },
    });

    if (!institute) {
      return NextResponse.json(
        { error: "Institute not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({
      institute: {
        id: institute.id,
        name: institute.name,
        openAlexId: institute.openAlexId,
        ror: institute.ror,
        countryCode: institute.countryCode,
        type: institute.type,
        city: institute.city,
        website: institute.website,
        logoUrl: institute.logoUrl,
        professorCount: institute._count.currentResearchers,
        studentCount: institute._count.currentStudents,
        profile: institute.accountProfile
          ? {
              description: institute.accountProfile.description,
              foundedYear: institute.accountProfile.foundedYear,
              contactEmail: institute.accountProfile.contactEmail,
              contactPhone: institute.accountProfile.contactPhone,
              address: institute.accountProfile.address,
              logoUrl: institute.accountProfile.logoUrl,
              bannerUrl: institute.accountProfile.bannerUrl,
              linkedinUrl: institute.accountProfile.linkedinUrl,
              twitterUrl: institute.accountProfile.twitterUrl,
              website: institute.accountProfile.website,
            }
          : null,
      },
    });
  } catch (error) {
    console.error("Institute detail error:", error);
    return NextResponse.json(
      { error: "Failed to fetch institute" },
      { status: 500 }
    );
  }
}
