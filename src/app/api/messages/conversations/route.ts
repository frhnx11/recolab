import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const tab = searchParams.get("tab"); // "professors" | "students"

  const myId = session.user.id;

  // Find all conversations where current user is a participant
  const participants = await prisma.conversationParticipant.findMany({
    where: { userId: myId },
    include: {
      conversation: {
        include: {
          participants: {
            where: { userId: { not: myId } },
            include: {
              user: {
                select: {
                  id: true,
                  name: true,
                  image: true,
                  role: true,
                  researcherProfile: { select: { id: true } },
                  studentProfile: { select: { id: true } },
                },
              },
            },
          },
          messages: {
            orderBy: { createdAt: "desc" },
            take: 1,
            select: { content: true, senderId: true, createdAt: true },
          },
        },
      },
    },
  });

  let conversations = participants.map((p) => {
    const otherParticipant = p.conversation.participants[0];
    const otherUser = otherParticipant?.user;
    const lastMessage = p.conversation.messages[0] || null;

    return {
      id: p.conversation.id,
      otherUser: otherUser
        ? {
            id: otherUser.id,
            name: otherUser.name,
            image: otherUser.image,
            role: otherUser.role,
            profileId: otherUser.researcherProfile?.id ?? null,
            studentProfileId: otherUser.studentProfile?.id ?? null,
          }
        : null,
      lastMessage: lastMessage
        ? {
            content: lastMessage.content,
            senderId: lastMessage.senderId,
            createdAt: lastMessage.createdAt,
          }
        : null,
      unreadCount: 0, // Will be calculated below
      lastReadAt: p.lastReadAt,
      updatedAt: p.conversation.updatedAt,
    };
  });

  // Filter out conversations where other user doesn't exist
  conversations = conversations.filter((c) => c.otherUser !== null);

  // Filter by tab
  if (tab === "professors") {
    conversations = conversations.filter((c) => c.otherUser!.role === "RESEARCHER");
  } else if (tab === "students") {
    conversations = conversations.filter((c) => c.otherUser!.role === "STUDENT");
  }

  // Calculate unread counts
  const unreadCounts = await Promise.all(
    conversations.map((c) =>
      prisma.message.count({
        where: {
          conversationId: c.id,
          senderId: { not: myId },
          createdAt: { gt: c.lastReadAt },
        },
      })
    )
  );

  conversations.forEach((c, i) => {
    c.unreadCount = unreadCounts[i];
  });

  // Sort by updatedAt desc
  conversations.sort(
    (a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );

  // Remove lastReadAt from response
  const response = conversations.map(({ lastReadAt, ...rest }) => rest);

  return NextResponse.json({ conversations: response });
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { userId } = await request.json();

  if (!userId || typeof userId !== "string") {
    return NextResponse.json({ error: "Invalid userId" }, { status: 400 });
  }

  if (userId === session.user.id) {
    return NextResponse.json({ error: "Cannot message yourself" }, { status: 400 });
  }

  // Validate target user exists and is STUDENT or RESEARCHER
  const targetUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, role: true },
  });

  if (!targetUser) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  if (targetUser.role !== "STUDENT" && targetUser.role !== "RESEARCHER") {
    return NextResponse.json({ error: "Cannot message this user" }, { status: 400 });
  }

  // Check if a 1:1 conversation already exists between the two users
  const existing = await prisma.conversation.findFirst({
    where: {
      AND: [
        { participants: { some: { userId: session.user.id } } },
        { participants: { some: { userId } } },
      ],
    },
    select: { id: true },
  });

  if (existing) {
    return NextResponse.json({ conversationId: existing.id });
  }

  // Create new conversation with both participants
  const conversation = await prisma.$transaction(async (tx) => {
    const conv = await tx.conversation.create({ data: {} });
    await tx.conversationParticipant.createMany({
      data: [
        { conversationId: conv.id, userId: session.user!.id! },
        { conversationId: conv.id, userId },
      ],
    });
    return conv;
  });

  return NextResponse.json({ conversationId: conversation.id });
}
