import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { MessagesPageClient } from "@/components/messages/messages-page-client";

export default async function MessagesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "STUDENT" && session.user.role !== "RESEARCHER") {
    redirect("/dashboard");
  }

  return (
    <MessagesPageClient
      currentUserId={session.user.id}
      currentUserRole={session.user.role}
    />
  );
}
