import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { InstituteStudentsContent } from "@/components/institute/institute-students-content";

export default async function InstituteStudentsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "INSTITUTE") {
    redirect("/dashboard");
  }

  return <InstituteStudentsContent />;
}
