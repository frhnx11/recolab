import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { hashPassword, verifyPassword } from "@/lib/utils/password";
import { z } from "zod";

const updateSchema = z.object({
  name: z.string().min(1, "Name is required").optional(),
  currentPassword: z.string().optional(),
  newPassword: z.string().min(1, "Password is required").optional(),
  currentInstituteId: z.string().nullable().optional(),
  department: z.string().nullable().optional(),
  // Student-specific fields
  degree: z.string().nullable().optional(),
  yearOfStudy: z.string().nullable().optional(),
  major: z.string().nullable().optional(),
  expectedGraduation: z.number().int().nullable().optional(),
  bio: z.string().nullable().optional(),
  researchInterests: z.array(z.string()).optional(),
  skills: z.array(z.string()).optional(),
  linkedinUrl: z.string().nullable().optional(),
  githubUrl: z.string().nullable().optional(),
  portfolioUrl: z.string().nullable().optional(),
});

export async function PATCH(request: NextRequest) {
  try {
    const session = await auth();

    if (!session?.user?.id) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const validated = updateSchema.parse(body);

    // Get current user
    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
    });

    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const updates: { name?: string; password?: string } = {};

    // Update name if provided
    if (validated.name) {
      updates.name = validated.name;
    }

    // Update password if provided
    if (validated.newPassword) {
      // Verify current password
      if (!validated.currentPassword) {
        return NextResponse.json(
          { error: "Current password is required" },
          { status: 400 }
        );
      }

      if (!user.password) {
        return NextResponse.json(
          { error: "Cannot change password for this account type" },
          { status: 400 }
        );
      }

      const isValid = await verifyPassword(
        validated.currentPassword,
        user.password
      );

      if (!isValid) {
        return NextResponse.json(
          { error: "Current password is incorrect" },
          { status: 400 }
        );
      }

      updates.password = await hashPassword(validated.newPassword);
    }

    // Update user
    if (Object.keys(updates).length > 0) {
      await prisma.user.update({
        where: { id: session.user.id },
        data: updates,
      });
    }

    // Validate institute if provided
    if (validated.currentInstituteId !== undefined && validated.currentInstituteId) {
      const institute = await prisma.institute.findUnique({
        where: { id: validated.currentInstituteId },
      });
      if (!institute) {
        return NextResponse.json(
          { error: "Institute not found" },
          { status: 404 }
        );
      }
    }

    // Role-based profile update
    if (user.role === "STUDENT") {
      const studentUpdates: Record<string, unknown> = {};

      if (validated.currentInstituteId !== undefined) {
        studentUpdates.currentInstituteId = validated.currentInstituteId;
      }
      if (validated.department !== undefined) {
        studentUpdates.department = validated.department;
      }
      if (validated.degree !== undefined) {
        studentUpdates.degree = validated.degree;
      }
      if (validated.yearOfStudy !== undefined) {
        studentUpdates.yearOfStudy = validated.yearOfStudy;
      }
      if (validated.major !== undefined) {
        studentUpdates.major = validated.major;
      }
      if (validated.expectedGraduation !== undefined) {
        studentUpdates.expectedGraduation = validated.expectedGraduation;
      }
      if (validated.bio !== undefined) {
        studentUpdates.bio = validated.bio;
      }
      if (validated.researchInterests !== undefined) {
        studentUpdates.researchInterests = validated.researchInterests;
      }
      if (validated.skills !== undefined) {
        studentUpdates.skills = validated.skills;
      }
      if (validated.linkedinUrl !== undefined) {
        studentUpdates.linkedinUrl = validated.linkedinUrl;
      }
      if (validated.githubUrl !== undefined) {
        studentUpdates.githubUrl = validated.githubUrl;
      }
      if (validated.portfolioUrl !== undefined) {
        studentUpdates.portfolioUrl = validated.portfolioUrl;
      }

      if (Object.keys(studentUpdates).length > 0) {
        await prisma.studentProfile.update({
          where: { userId: session.user.id },
          data: studentUpdates,
        });
      }
    } else {
      // Researcher profile update (existing logic)
      const profileUpdates: { currentInstituteId?: string | null; department?: string | null } = {};

      if (validated.currentInstituteId !== undefined) {
        profileUpdates.currentInstituteId = validated.currentInstituteId;
      }
      if (validated.department !== undefined) {
        profileUpdates.department = validated.department;
      }

      if (Object.keys(profileUpdates).length > 0) {
        await prisma.researcherProfile.update({
          where: { userId: session.user.id },
          data: profileUpdates,
        });
      }
    }

    return NextResponse.json({ message: "Profile updated successfully" });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    console.error("Profile update error:", error);
    return NextResponse.json(
      { error: "Failed to update profile" },
      { status: 500 }
    );
  }
}
