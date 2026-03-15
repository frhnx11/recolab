import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { InstituteDetail } from "@/components/institute/institute-detail";

export default async function InstituteDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  const institute = await prisma.institute.findUnique({
    where: { id },
    include: {
      accountProfile: true,
      _count: {
        select: {
          currentResearchers: true,
          currentStudents: true,
        },
      },
    },
  });

  if (!institute) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-zinc-900">
          Institute Not Found
        </h1>
        <p className="mt-2 text-zinc-600">
          The institute you are looking for does not exist.
        </p>
      </div>
    );
  }

  return (
    <InstituteDetail
      institute={{
        id: institute.id,
        name: institute.name,
        openAlexId: institute.openAlexId,
        ror: institute.ror,
        countryCode: institute.countryCode,
        type: institute.type,
        city: institute.city,
        website: institute.website,
        logoUrl: institute.logoUrl,
        professorCount: institute._count.currentResearchers,
        studentCount: institute._count.currentStudents,
        profile: institute.accountProfile
          ? {
              description: institute.accountProfile.description,
              foundedYear: institute.accountProfile.foundedYear,
              contactEmail: institute.accountProfile.contactEmail,
              contactPhone: institute.accountProfile.contactPhone,
              address: institute.accountProfile.address,
              logoUrl: institute.accountProfile.logoUrl,
              bannerUrl: institute.accountProfile.bannerUrl,
              linkedinUrl: institute.accountProfile.linkedinUrl,
              twitterUrl: institute.accountProfile.twitterUrl,
              website: institute.accountProfile.website,
            }
          : null,
      }}
    />
  );
}
