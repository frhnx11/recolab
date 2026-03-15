import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { followingId } = await request.json();

  if (!followingId || typeof followingId !== "string") {
    return NextResponse.json({ error: "Invalid followingId" }, { status: 400 });
  }

  if (followingId === session.user.id) {
    return NextResponse.json({ error: "Cannot follow yourself" }, { status: 400 });
  }

  // Check if target user exists
  const targetUser = await prisma.user.findUnique({
    where: { id: followingId },
    select: { id: true },
  });

  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  // Check if already following
  const existingFollow = await prisma.follow.findUnique({
    where: {
      followerId_followingId: {
        followerId: session.user.id,
        followingId,
      },
    },
  });

  let following: boolean;

  if (existingFollow) {
    await prisma.follow.delete({ where: { id: existingFollow.id } });
    following = false;
  } else {
    await prisma.follow.create({
      data: {
        followerId: session.user.id,
        followingId,
      },
    });
    following = true;
  }

  const [followersCount, followingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId } }),
    prisma.follow.count({ where: { followerId: followingId } }),
  ]);

  return NextResponse.json({ following, followersCount, followingCount });
}
