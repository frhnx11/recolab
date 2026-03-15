import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProjectsContent } from "@/components/projects/projects-content";

export default async function ProjectsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { role: true },
  });

  if (!user || user.role !== "RESEARCHER") {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-zinc-900">Projects</h1>
        <p className="mt-2 text-zinc-600">
          Project management is only available for researchers.
        </p>
      </div>
    );
  }

  const profile = await prisma.researcherProfile.findUnique({
    where: { userId: session.user.id },
    select: { id: true },
  });

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-zinc-900">Projects</h1>
        <p className="mt-2 text-zinc-600">
          Please complete your researcher profile first.
        </p>
      </div>
    );
  }

  return <ProjectsContent currentResearcherId={profile.id} />;
}
