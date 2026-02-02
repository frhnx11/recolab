import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProfileClient } from "@/components/profile/profile-client";

interface OpenAlexTopic {
  id: string;
  display_name: string;
  count: number;
  field: {
    display_name: string;
  };
  subfield: {
    display_name: string;
  };
  domain: {
    display_name: string;
  };
}

export default async function ProfilePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user) {
    redirect("/login");
  }

  const profile = await prisma.researcherProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      publications: {
        orderBy: { citedByCount: "desc" },
      },
      affiliationHistory: true,
    },
  });

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-zinc-900">Profile Not Found</h1>
        <p className="mt-2 text-zinc-600">
          Your researcher profile has not been set up yet.
        </p>
      </div>
    );
  }

  // Transform publications to the expected format
  const publications = profile.publications.map((pub) => ({
    id: pub.id,
    title: pub.title,
    doi: pub.doi,
    publicationYear: pub.publicationYear,
    journalName: pub.journalName,
    type: pub.type,
    citedByCount: pub.citedByCount,
    isOpenAccess: pub.isOpenAccess,
    oaUrl: pub.oaUrl,
    topics: (pub.topics as { name: string; field: string; score: number }[]) || [],
    abstract: pub.abstract,
  }));

  // Transform affiliations to the expected format
  const affiliations = profile.affiliationHistory.map((aff) => ({
    id: aff.id,
    institutionName: aff.institutionName,
    countryCode: aff.countryCode,
    type: aff.type,
    years: aff.years,
  }));

  // Extract research topics from openAlexData
  const openAlexData = profile.openAlexData as { topics?: OpenAlexTopic[] } | null;
  const researchTopics = (openAlexData?.topics || []).map((topic) => ({
    id: topic.id,
    displayName: topic.display_name,
    count: topic.count,
    field: topic.field.display_name,
    subfield: topic.subfield.display_name,
    domain: topic.domain.display_name,
  }));

  return (
    <ProfileClient
      user={{
        id: user.id,
        name: user.name,
        image: user.image,
      }}
      profile={{
        institution: profile.institution,
        title: profile.title,
        isVerified: profile.isVerified,
        orcidId: profile.orcidId,
        worksCount: profile.worksCount,
        citedByCount: profile.citedByCount,
        hIndex: profile.hIndex,
        i10Index: profile.i10Index,
        bio: profile.bio,
        researchAreas: profile.researchAreas,
        website: profile.website,
        linkedinUrl: profile.linkedinUrl,
        twitterUrl: profile.twitterUrl,
        googleScholarId: profile.googleScholarId,
      }}
      publications={publications}
      affiliations={affiliations}
      researchTopics={researchTopics}
    />
  );
}
