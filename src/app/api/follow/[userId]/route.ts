import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ userId: string }> }
) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = await params;
  const { searchParams } = new URL(request.url);
  const type = searchParams.get("type"); // "followers" | "following"
  const search = searchParams.get("search") || "";

  const [followersCount, followingCount, existingFollow] = await Promise.all([
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
    prisma.follow.findUnique({
      where: {
        followerId_followingId: {
          followerId: session.user.id,
          followingId: userId,
        },
      },
    }),
  ]);

  const result: {
    followersCount: number;
    followingCount: number;
    isFollowing: boolean;
    users?: { id: string; name: string | null; image: string | null; role: string; institution: string | null; profileId: string | null; studentProfileId: string | null }[];
  } = {
    followersCount,
    followingCount,
    isFollowing: !!existingFollow,
  };

  if (type === "followers" || type === "following") {
    const nameFilter = search
      ? { contains: search, mode: "insensitive" as const }
      : undefined;

    if (type === "followers") {
      // Users who follow this userId
      const follows = await prisma.follow.findMany({
        where: {
          followingId: userId,
          ...(nameFilter && { follower: { name: nameFilter } }),
        },
        include: {
          follower: {
            select: {
              id: true,
              name: true,
              image: true,
              role: true,
              researcherProfile: {
                select: {
                  id: true,
                  currentInstitute: { select: { name: true } },
                },
              },
              studentProfile: {
                select: {
                  id: true,
                  currentInstitute: { select: { name: true } },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      result.users = follows.map((f) => ({
        id: f.follower.id,
        name: f.follower.name,
        image: f.follower.image,
        role: f.follower.role,
        institution: f.follower.researcherProfile?.currentInstitute?.name
          ?? f.follower.studentProfile?.currentInstitute?.name
          ?? null,
        profileId: f.follower.researcherProfile?.id ?? null,
        studentProfileId: f.follower.studentProfile?.id ?? null,
      }));
    } else {
      // Users that this userId follows
      const follows = await prisma.follow.findMany({
        where: {
          followerId: userId,
          ...(nameFilter && { following: { name: nameFilter } }),
        },
        include: {
          following: {
            select: {
              id: true,
              name: true,
              image: true,
              role: true,
              researcherProfile: {
                select: {
                  id: true,
                  currentInstitute: { select: { name: true } },
                },
              },
              studentProfile: {
                select: {
                  id: true,
                  currentInstitute: { select: { name: true } },
                },
              },
            },
          },
        },
        orderBy: { createdAt: "desc" },
        take: 50,
      });

      result.users = follows.map((f) => ({
        id: f.following.id,
        name: f.following.name,
        image: f.following.image,
        role: f.following.role,
        institution: f.following.researcherProfile?.currentInstitute?.name
          ?? f.following.studentProfile?.currentInstitute?.name
          ?? null,
        profileId: f.following.researcherProfile?.id ?? null,
        studentProfileId: f.following.studentProfile?.id ?? null,
      }));
    }
  }

  return NextResponse.json(result);
}
