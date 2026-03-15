import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.researcherProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Researcher profile required" }, { status: 403 });
    }

    const projects = await prisma.project.findMany({
      where: {
        OR: [
          { createdById: profile.id },
          { collaborators: { some: { researcherId: profile.id } } },
        ],
      },
      include: {
        collaborators: {
          include: {
            researcher: {
              include: {
                user: {
                  select: { name: true, image: true },
                },
              },
            },
          },
        },
        createdBy: {
          include: {
            user: {
              select: { name: true, image: true },
            },
          },
        },
      },
      orderBy: { updatedAt: "desc" },
    });

    return NextResponse.json({ projects });
  } catch (error) {
    console.error("Failed to fetch projects:", error);
    return NextResponse.json({ error: "Failed to fetch projects" }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const profile = await prisma.researcherProfile.findUnique({
      where: { userId: session.user.id },
      select: { id: true },
    });

    if (!profile) {
      return NextResponse.json({ error: "Researcher profile required" }, { status: 403 });
    }

    const body = await request.json();
    const {
      title,
      description,
      status,
      startDate,
      endDate,
      fundingSource,
      fundingAmount,
      fundingCurrency,
      repositoryUrl,
      paperUrl,
      websiteUrl,
      tags,
      collaboratorIds,
    } = body;

    if (!title || typeof title !== "string" || title.trim().length === 0) {
      return NextResponse.json({ error: "Title is required" }, { status: 400 });
    }

    const validStatuses = ["PLANNING", "ACTIVE", "COMPLETED", "ON_HOLD"];
    const projectStatus = validStatuses.includes(status) ? status : "PLANNING";

    const project = await prisma.project.create({
      data: {
        createdById: profile.id,
        title: title.trim(),
        description: description?.trim() || null,
        status: projectStatus,
        startDate: startDate ? new Date(startDate) : null,
        endDate: endDate ? new Date(endDate) : null,
        fundingSource: fundingSource?.trim() || null,
        fundingAmount: fundingAmount ? parseFloat(fundingAmount) : null,
        fundingCurrency: fundingCurrency || "USD",
        repositoryUrl: repositoryUrl?.trim() || null,
        paperUrl: paperUrl?.trim() || null,
        websiteUrl: websiteUrl?.trim() || null,
        tags: Array.isArray(tags) ? tags.filter((t: string) => t.trim()) : [],
        collaborators: {
          create: [
            { researcherId: profile.id, role: "OWNER" },
            ...(Array.isArray(collaboratorIds)
              ? collaboratorIds
                  .filter((id: string) => id !== profile.id)
                  .map((id: string) => ({
                    researcherId: id,
                    role: "COLLABORATOR",
                  }))
              : []),
          ],
        },
      },
      include: {
        collaborators: {
          include: {
            researcher: {
              include: {
                user: {
                  select: { name: true, image: true },
                },
              },
            },
          },
        },
        createdBy: {
          include: {
            user: {
              select: { name: true, image: true },
            },
          },
        },
      },
    });

    return NextResponse.json({ project }, { status: 201 });
  } catch (error) {
    console.error("Failed to create project:", error);
    return NextResponse.json({ error: "Failed to create project" }, { status: 500 });
  }
}
