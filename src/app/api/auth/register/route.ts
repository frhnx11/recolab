import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/utils/password";
import {
  studentSignupSchema,
  researcherSignupSchema,
  instituteSignupSchema,
  type StudentSignupInput,
  type ResearcherSignupInput,
  type InstituteSignupInput,
} from "@/lib/validations/auth";
import { z } from "zod";

async function createStudentUser(data: StudentSignupInput) {
  const { email, password, name, confirmPassword, ...profileData } = data;
  const hashedPassword = await hashPassword(password);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        password: hashedPassword,
        role: "STUDENT",
        status: "PENDING_VERIFICATION",
      },
    });

    await tx.studentProfile.create({
      data: {
        userId: user.id,
        currentInstituteId: profileData.instituteId || null,
        university: profileData.instituteName || null,
        department: profileData.department || null,
        degree: profileData.degree || null,
        yearOfStudy: profileData.yearOfStudy || null,
        researchInterests: profileData.topicNames || [],
      },
    });

    return user;
  });
}

async function createResearcherUser(data: ResearcherSignupInput) {
  const { email, password, name, confirmPassword, ...profileData } = data;
  const hashedPassword = await hashPassword(password);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        password: hashedPassword,
        role: "RESEARCHER",
        status: "PENDING_VERIFICATION",
      },
    });

    await tx.researcherProfile.create({
      data: {
        userId: user.id,
        institution: profileData.institution,
        department: profileData.department,
        title: profileData.title,
        orcidId: profileData.orcidId,
      },
    });

    return user;
  });
}

async function createInstituteUser(data: InstituteSignupInput) {
  const { email, password, name, confirmPassword, ...profileData } = data;
  const hashedPassword = await hashPassword(password);

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: email.toLowerCase(),
        name,
        password: hashedPassword,
        role: "INSTITUTE",
        status: "PENDING_VERIFICATION",
      },
    });

    await tx.instituteProfile.create({
      data: {
        userId: user.id,
        institutionName: profileData.institutionName,
        institutionType: profileData.institutionType,
        country: profileData.country,
        website: profileData.website || null,
      },
    });

    return user;
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { role, ...data } = body;

    const email = data.email?.toLowerCase();
    if (email) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return NextResponse.json(
          { error: "An account with this email already exists" },
          { status: 409 }
        );
      }
    }

    let user;
    switch (role) {
      case "STUDENT": {
        const validatedData = studentSignupSchema.parse(data);
        user = await createStudentUser(validatedData);
        break;
      }
      case "RESEARCHER": {
        const validatedData = researcherSignupSchema.parse(data);
        user = await createResearcherUser(validatedData);
        break;
      }
      case "INSTITUTE": {
        const validatedData = instituteSignupSchema.parse(data);
        user = await createInstituteUser(validatedData);
        break;
      }
      default:
        return NextResponse.json(
          { error: "Invalid role specified" },
          { status: 400 }
        );
    }

    return NextResponse.json(
      {
        message: "Account created successfully",
        userId: user.id,
      },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation failed", details: error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    console.error("Registration error:", error);
    return NextResponse.json(
      { error: "An unexpected error occurred" },
      { status: 500 }
    );
  }
}
