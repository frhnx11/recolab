import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AdminProfessorsContent } from "@/components/admin/admin-professors-content";

export default async function AdminProfessorsPage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (session.user.role !== "ADMIN") {
    redirect("/dashboard");
  }

  const countriesData = await prisma.institute.findMany({
    where: {
      countryCode: { not: null },
      OR: [
        { currentResearchers: { some: {} } },
        { currentStudents: { some: {} } },
      ],
    },
    select: {
      countryCode: true,
    },
    distinct: ["countryCode"],
    orderBy: {
      countryCode: "asc",
    },
  });

  const countries = countriesData
    .map((c) => c.countryCode)
    .filter((code): code is string => code !== null);

  return <AdminProfessorsContent countries={countries} />;
}
