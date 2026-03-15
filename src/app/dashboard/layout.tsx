import { ReactNode } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { Header } from "@/components/dashboard/header";
import { Sidebar } from "@/components/dashboard/sidebar";

interface DashboardLayoutProps {
  children: ReactNode;
}

export default async function DashboardLayout({ children }: DashboardLayoutProps) {
  const session = await auth();

  if (!session?.user) {
    redirect("/login");
  }

  const user = {
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
    role: (session.user as { role?: string }).role || "RESEARCHER",
  };

  return (
    <div className="flex h-screen overflow-hidden">
      {/* Sidebar - fixed on desktop */}
      <Sidebar user={user} />

      {/* Main content area */}
      <div className="flex flex-1 flex-col lg:ml-16">
        <Header user={user} />

        {/* Page content */}
        <main className="flex-1 overflow-y-auto bg-white p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
