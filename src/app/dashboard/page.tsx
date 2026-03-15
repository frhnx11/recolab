import { redirect } from "next/navigation";
import { auth } from "@/auth";

export default async function DashboardPage() {
  const session = await auth();

  if (session?.user?.role === "ADMIN") {
    redirect("/dashboard/admin");
  }

  if (session?.user?.role === "INSTITUTE") {
    redirect("/dashboard/institute");
  }

  redirect("/dashboard/home");
}
