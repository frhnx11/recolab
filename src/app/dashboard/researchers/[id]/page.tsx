import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProfileClient } from "@/components/profile/profile-client";

export default async function ResearcherProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  const profile = await prisma.researcherProfile.findUnique({
    where: { id },
    include: {
      publications: {
        orderBy: { citedByCount: "desc" },
      },
      affiliationHistory: {
        include: {
          institute: true,
        },
      },
      researcherTopics: {
        include: {
          topic: true,
        },
        orderBy: { worksCount: "desc" },
      },
      currentInstitute: {
        select: {
          id: true,
          name: true,
        },
      },
      user: {
        select: {
          id: true,
          name: true,
          image: true,
        },
      },
    },
  });

  if (!profile) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-zinc-900">
          Researcher Not Found
        </h1>
        <p className="mt-2 text-zinc-600">
          The researcher profile you are looking for does not exist.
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
    topics:
      (pub.topics as { name: string; field: string; score: number }[]) || [],
    abstract: pub.abstract,
  }));

  // Transform affiliations to the expected format
  const affiliations = profile.affiliationHistory.map((aff) => ({
    id: aff.id,
    institutionName:
      aff.institute?.name ?? aff.institutionName ?? "Unknown Institution",
    countryCode: aff.institute?.countryCode ?? aff.countryCode,
    type: aff.institute?.type ?? aff.type,
    years: aff.years,
  }));

  // Transform research topics from database
  const researchTopics = profile.researcherTopics.map((rt) => ({
    id: rt.topic.id,
    displayName: rt.topic.name,
    count: rt.worksCount,
    field: rt.topic.field ?? "",
    subfield: rt.topic.subfield ?? "",
    domain: rt.topic.domain ?? "",
  }));

  // Get follow data for this researcher
  const targetUserId = profile.user.id;
  const isOwnProfile = targetUserId === session.user.id;

  const [followersCount, followingCount, existingFollow] = await Promise.all([
    prisma.follow.count({ where: { followingId: targetUserId } }),
    prisma.follow.count({ where: { followerId: targetUserId } }),
    isOwnProfile
      ? Promise.resolve(null)
      : prisma.follow.findUnique({
          where: {
            followerId_followingId: {
              followerId: session.user.id,
              followingId: targetUserId,
            },
          },
        }),
  ]);

  return (
    <ProfileClient
      user={{
        id: profile.user.id,
        name: profile.user.name,
        image: profile.user.image,
      }}
      profile={{
        institution: profile.institution,
        department: profile.department,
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
        currentInstitute: profile.currentInstitute,
      }}
      publications={publications}
      affiliations={affiliations}
      researchTopics={researchTopics}
      showEditButton={false}
      followersCount={followersCount}
      followingCount={followingCount}
      isFollowing={!!existingFollow}
      showFollowButton={!isOwnProfile}
    />
  );
}
