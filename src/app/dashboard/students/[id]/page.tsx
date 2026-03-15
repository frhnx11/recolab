import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { StudentProfile } from "@/components/student/student-profile";

export default async function StudentProfilePage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;

  const profile = await prisma.studentProfile.findUnique({
    where: { id },
    include: {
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
          Student Not Found
        </h1>
        <p className="mt-2 text-zinc-600">
          The student profile you are looking for does not exist.
        </p>
      </div>
    );
  }

  // Get follow data for this student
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
    <StudentProfile
      user={{
        id: profile.user.id,
        name: profile.user.name,
        image: profile.user.image,
      }}
      profile={{
        university: profile.university,
        department: profile.department,
        major: profile.major,
        degree: profile.degree,
        yearOfStudy: profile.yearOfStudy,
        enrollmentYear: profile.enrollmentYear,
        expectedGraduation: profile.expectedGraduation,
        researchInterests: profile.researchInterests,
        skills: profile.skills,
        bio: profile.bio,
        linkedinUrl: profile.linkedinUrl,
        githubUrl: profile.githubUrl,
        portfolioUrl: profile.portfolioUrl,
        isVerified: profile.isVerified,
        currentInstitute: profile.currentInstitute,
      }}
      followersCount={followersCount}
      followingCount={followingCount}
      showEditButton={false}
      showFollowButton={!isOwnProfile}
      isFollowing={!!existingFollow}
    />
  );
}
