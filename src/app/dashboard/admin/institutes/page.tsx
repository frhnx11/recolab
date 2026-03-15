import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { AdminInstitutesContent } from "@/components/admin/admin-institutes-content";

export default async function AdminInstitutesPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  return <AdminInstitutesContent />;
}
