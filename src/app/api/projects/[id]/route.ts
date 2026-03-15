import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const project = await prisma.project.findUnique({
      where: { id },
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

    if (!project) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Failed to fetch project:", error);
    return NextResponse.json({ error: "Failed to fetch project" }, { status: 500 });
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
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

    const { id } = await params;

    // Verify ownership
    const existing = await prisma.project.findUnique({
      where: { id },
      select: { createdById: true },
    });

    if (!existing) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    if (existing.createdById !== profile.id) {
      return NextResponse.json({ error: "Only the project creator can edit" }, { status: 403 });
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

    if (title !== undefined && (typeof title !== "string" || title.trim().length === 0)) {
      return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
    }

    const validStatuses = ["PLANNING", "ACTIVE", "COMPLETED", "ON_HOLD"];

    const updateData: Record<string, unknown> = {};
    if (title !== undefined) updateData.title = title.trim();
    if (description !== undefined) updateData.description = description?.trim() || null;
    if (status !== undefined && validStatuses.includes(status)) updateData.status = status;
    if (startDate !== undefined) updateData.startDate = startDate ? new Date(startDate) : null;
    if (endDate !== undefined) updateData.endDate = endDate ? new Date(endDate) : null;
    if (fundingSource !== undefined) updateData.fundingSource = fundingSource?.trim() || null;
    if (fundingAmount !== undefined) updateData.fundingAmount = fundingAmount ? parseFloat(fundingAmount) : null;
    if (fundingCurrency !== undefined) updateData.fundingCurrency = fundingCurrency || "USD";
    if (repositoryUrl !== undefined) updateData.repositoryUrl = repositoryUrl?.trim() || null;
    if (paperUrl !== undefined) updateData.paperUrl = paperUrl?.trim() || null;
    if (websiteUrl !== undefined) updateData.websiteUrl = websiteUrl?.trim() || null;
    if (tags !== undefined) updateData.tags = Array.isArray(tags) ? tags.filter((t: string) => t.trim()) : [];

    // Update collaborators if provided
    if (Array.isArray(collaboratorIds)) {
      // Remove all non-owner collaborators, then re-add
      await prisma.projectCollaborator.deleteMany({
        where: { projectId: id, role: "COLLABORATOR" },
      });

      const newCollabs = collaboratorIds
        .filter((cId: string) => cId !== profile.id)
        .map((cId: string) => ({
          projectId: id,
          researcherId: cId,
          role: "COLLABORATOR",
        }));

      if (newCollabs.length > 0) {
        await prisma.projectCollaborator.createMany({ data: newCollabs });
      }
    }

    const project = await prisma.project.update({
      where: { id },
      data: updateData,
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

    return NextResponse.json({ project });
  } catch (error) {
    console.error("Failed to update project:", error);
    return NextResponse.json({ error: "Failed to update project" }, { status: 500 });
  }
}
