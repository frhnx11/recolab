import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ProfileClient } from "@/components/profile/profile-client";
import { StudentProfile } from "@/components/student/student-profile";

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

  // Route to student profile if student
  if (user.role === "STUDENT") {
    return renderStudentProfile(user.id, user.name, user.image);
  }

  // Researcher profile (existing logic)
  const profile = await prisma.researcherProfile.findUnique({
    where: { userId: session.user.id },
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

  // Transform affiliations to the expected format (use institute data when available)
  const affiliations = profile.affiliationHistory.map((aff) => ({
    id: aff.id,
    institutionName: aff.institute?.name ?? aff.institutionName ?? "Unknown Institution",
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

  // Get follow counts for own profile
  const [followersCount, followingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId: user.id } }),
    prisma.follow.count({ where: { followerId: user.id } }),
  ]);

  return (
    <ProfileClient
      user={{
        id: user.id,
        name: user.name,
        image: user.image,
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
      followersCount={followersCount}
      followingCount={followingCount}
    />
  );
}

async function renderStudentProfile(userId: string, name: string | null, image: string | null) {
  const studentProfile = await prisma.studentProfile.findUnique({
    where: { userId },
    include: {
      currentInstitute: {
        select: {
          id: true,
          name: true,
        },
      },
    },
  });

  if (!studentProfile) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-zinc-900">Profile Not Found</h1>
        <p className="mt-2 text-zinc-600">
          Your student profile has not been set up yet.
        </p>
      </div>
    );
  }

  const [followersCount, followingCount] = await Promise.all([
    prisma.follow.count({ where: { followingId: userId } }),
    prisma.follow.count({ where: { followerId: userId } }),
  ]);

  return (
    <StudentProfile
      user={{ id: userId, name, image }}
      profile={{
        university: studentProfile.university,
        department: studentProfile.department,
        major: studentProfile.major,
        degree: studentProfile.degree,
        yearOfStudy: studentProfile.yearOfStudy,
        enrollmentYear: studentProfile.enrollmentYear,
        expectedGraduation: studentProfile.expectedGraduation,
        researchInterests: studentProfile.researchInterests,
        skills: studentProfile.skills,
        bio: studentProfile.bio,
        linkedinUrl: studentProfile.linkedinUrl,
        githubUrl: studentProfile.githubUrl,
        portfolioUrl: studentProfile.portfolioUrl,
        isVerified: studentProfile.isVerified,
        currentInstitute: studentProfile.currentInstitute,
      }}
      followersCount={followersCount}
      followingCount={followingCount}
      showEditButton={true}
    />
  );
}
