import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const myId = session.user.id;

  // Get all conversations the user participates in
  const participants = await prisma.conversationParticipant.findMany({
    where: { userId: myId },
    select: { conversationId: true, lastReadAt: true },
  });

  if (participants.length === 0) {
    return NextResponse.json({ unreadCount: 0 });
  }

  // Count unread messages across all conversations
  let totalUnread = 0;
  const counts = await Promise.all(
    participants.map((p) =>
      prisma.message.count({
        where: {
          conversationId: p.conversationId,
          senderId: { not: myId },
          createdAt: { gt: p.lastReadAt },
        },
      })
    )
  );

  totalUnread = counts.reduce((sum, count) => sum + count, 0);

  return NextResponse.json({ unreadCount: totalUnread });
}
