import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/utils/password";

export async function GET(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as { role?: string }).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const q = searchParams.get("q")?.trim() || "";
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") || "20")));
    const skip = (page - 1) * limit;

    const where = q
      ? { name: { contains: q, mode: "insensitive" as const } }
      : {};

    const [institutes, total] = await Promise.all([
      prisma.institute.findMany({
        where,
        select: {
          id: true,
          name: true,
          countryCode: true,
          city: true,
          type: true,
          _count: {
            select: {
              currentResearchers: true,
              currentStudents: true,
            },
          },
          accountProfile: {
            select: {
              id: true,
              user: {
                select: {
                  email: true,
                },
              },
            },
          },
        },
        orderBy: { name: "asc" },
        skip,
        take: limit,
      }),
      prisma.institute.count({ where }),
    ]);

    const mapped = institutes.map((inst) => ({
      id: inst.id,
      name: inst.name,
      countryCode: inst.countryCode,
      city: inst.city,
      type: inst.type,
      researcherCount: inst._count.currentResearchers,
      studentCount: inst._count.currentStudents,
      hasAccount: !!inst.accountProfile,
      accountEmail: inst.accountProfile?.user?.email || undefined,
    }));

    return NextResponse.json({
      institutes: mapped,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Admin institutes GET error:", error);
    return NextResponse.json(
      { error: "Failed to fetch institutes" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id || (session.user as { role?: string }).role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
    }

    const body = await request.json();
    const { instituteId, email, password, confirmPassword } = body;

    // Validate required fields
    if (!instituteId || !email || !password || !confirmPassword) {
      return NextResponse.json(
        { error: "All fields are required" },
        { status: 400 }
      );
    }

    if (password !== confirmPassword) {
      return NextResponse.json(
        { error: "Passwords do not match" },
        { status: 400 }
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: "Password must be at least 8 characters" },
        { status: 400 }
      );
    }

    // Check institute exists
    const institute = await prisma.institute.findUnique({
      where: { id: instituteId },
      include: {
        accountProfile: true,
      },
    });

    if (!institute) {
      return NextResponse.json(
        { error: "Institute not found" },
        { status: 404 }
      );
    }

    // Check if institute already has an account
    if (institute.accountProfile) {
      return NextResponse.json(
        { error: "This institute already has an account" },
        { status: 409 }
      );
    }

    // Check if email is taken
    const existingUser = await prisma.user.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "An account with this email already exists" },
        { status: 409 }
      );
    }

    // Create user and institute profile in a transaction
    const hashedPassword = await hashPassword(password);

    const user = await prisma.$transaction(async (tx) => {
      const newUser = await tx.user.create({
        data: {
          email: email.toLowerCase(),
          name: institute.name,
          password: hashedPassword,
          role: "INSTITUTE",
          status: "ACTIVE",
        },
      });

      await tx.instituteProfile.create({
        data: {
          userId: newUser.id,
          instituteId: institute.id,
          institutionName: institute.name,
          institutionType: institute.type,
          country: institute.countryCode,
          city: institute.city,
          website: institute.website,
        },
      });

      return newUser;
    });

    return NextResponse.json(
      { message: "Institute account created successfully", userId: user.id },
      { status: 201 }
    );
  } catch (error) {
    console.error("Admin institutes POST error:", error);
    return NextResponse.json(
      { error: "Failed to create institute account" },
      { status: 500 }
    );
  }
}
