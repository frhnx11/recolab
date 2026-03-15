import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { InstituteProfessorsContent } from "@/components/institute/institute-professors-content";

export default async function InstituteProfessorsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "INSTITUTE") {
    redirect("/dashboard");
  }

  return <InstituteProfessorsContent />;
}
