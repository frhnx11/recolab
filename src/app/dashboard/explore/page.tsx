import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { ExploreContent } from "@/components/explore/explore-content";

export default async function ExplorePage() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/login");
  }

  // Fetch countries for the filter dropdown (shared for all roles)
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

  // Students: fetch profile and compute recommendations from researchInterests
  if (session.user.role === "STUDENT") {
    const studentProfile = await prisma.studentProfile.findUnique({
      where: { userId: session.user.id },
      include: {
        currentInstitute: { select: { id: true, name: true } },
      },
    });

    if (!studentProfile) {
      return (
        <ExploreContent
          countries={countries}
          initialProfessorsInField={[]}
          initialProfessorsInInstitute={[]}
          initialPublicationsInField={[]}
          initialPublicationsInInstitute={[]}
          initialStudentsInField={[]}
          initialStudentsInInstitute={[]}
          hasProfile={false}
          hasTopics={false}
          hasInstitute={false}
          currentInstituteName={null}
        />
      );
    }

    // Match student's plain-text research interests to ResearchTopic records
    const matchedTopics = studentProfile.researchInterests.length > 0
      ? await prisma.researchTopic.findMany({
          where: {
            name: { in: studentProfile.researchInterests, mode: "insensitive" },
          },
          select: { id: true },
        })
      : [];
    const studentTopicIds = matchedTopics.map((t) => t.id);

    // Find professors with matching topics
    const studentProfsInFieldRaw = studentTopicIds.length > 0
      ? await prisma.researcherProfile.findMany({
          where: {
            researcherTopics: { some: { topicId: { in: studentTopicIds } } },
          },
          include: {
            user: { select: { name: true, image: true } },
            researcherTopics: {
              where: { topicId: { in: studentTopicIds } },
              include: { topic: { select: { id: true, name: true } } },
              take: 1,
            },
            currentInstitute: { select: { name: true, countryCode: true } },
          },
          take: 10,
        })
      : [];

    // Find professors in same institute
    const studentProfsInInstituteRaw = studentProfile.currentInstituteId
      ? await prisma.researcherProfile.findMany({
          where: {
            currentInstituteId: studentProfile.currentInstituteId,
          },
          include: {
            user: { select: { name: true, image: true } },
            currentInstitute: { select: { name: true, countryCode: true } },
            researcherTopics: {
              include: { topic: { select: { id: true, name: true } } },
              take: 1,
            },
          },
          take: 10,
        })
      : [];

    // Find publications by researchers with matching topics
    const studentPubsInFieldRaw = studentTopicIds.length > 0
      ? await prisma.publication.findMany({
          where: {
            researcher: {
              researcherTopics: { some: { topicId: { in: studentTopicIds } } },
            },
          },
          orderBy: { publicationDate: "desc" },
          take: 10,
          include: {
            researcher: {
              include: {
                user: { select: { name: true } },
                currentInstitute: { select: { name: true } },
              },
            },
          },
        })
      : [];

    // Find publications by researchers in same institute
    const studentPubsInInstituteRaw = studentProfile.currentInstituteId
      ? await prisma.publication.findMany({
          where: {
            researcher: {
              currentInstituteId: studentProfile.currentInstituteId,
            },
          },
          orderBy: { publicationDate: "desc" },
          take: 10,
          include: {
            researcher: {
              include: {
                user: { select: { name: true } },
                currentInstitute: { select: { name: true } },
              },
            },
          },
        })
      : [];

    const formatStudentPub = (pub: typeof studentPubsInFieldRaw[number]) => {
      const topicsData = (pub.topics as { name: string; field: string; score: number }[] | null) || [];
      return {
        id: pub.id,
        title: pub.title,
        doi: pub.doi,
        publicationYear: pub.publicationYear,
        journalName: pub.journalName,
        type: pub.type,
        citedByCount: pub.citedByCount,
        isOpenAccess: pub.isOpenAccess,
        oaUrl: pub.oaUrl,
        topics: topicsData.slice(0, 3),
        authorName: pub.researcher.user.name,
        authorInstitution: pub.researcher.currentInstitute?.name || null,
        researcherProfileId: pub.researcher.id,
      };
    };

    const formatStudentProf = (prof: typeof studentProfsInFieldRaw[number]) => ({
      id: prof.id,
      name: prof.user.name,
      image: prof.user.image,
      institution: prof.currentInstitute?.name || prof.institution,
      department: prof.department,
      country: prof.currentInstitute?.countryCode || null,
      topics: prof.researcherTopics.map((rt) => ({
        id: rt.topic.id,
        name: rt.topic.name,
      })),
      worksCount: prof.worksCount,
      citedByCount: prof.citedByCount,
    });

    // Find students with matching research interests (student-student matching)
    const studentsInFieldRaw = studentProfile.researchInterests.length > 0
      ? await prisma.studentProfile.findMany({
          where: {
            id: { not: studentProfile.id },
            researchInterests: { hasSome: studentProfile.researchInterests },
          },
          include: {
            user: { select: { id: true, name: true, image: true } },
            currentInstitute: { select: { name: true, countryCode: true } },
          },
          take: 10,
        })
      : [];

    // Find students in same institute
    const studentsInInstituteRaw = studentProfile.currentInstituteId
      ? await prisma.studentProfile.findMany({
          where: {
            id: { not: studentProfile.id },
            currentInstituteId: studentProfile.currentInstituteId,
          },
          include: {
            user: { select: { id: true, name: true, image: true } },
            currentInstitute: { select: { name: true, countryCode: true } },
          },
          take: 10,
        })
      : [];

    const formatStudentRec = (s: typeof studentsInFieldRaw[number]) => {
      const userInterests = studentProfile.researchInterests.map((i) => i.toLowerCase());
      const match = s.researchInterests.find((i) =>
        userInterests.includes(i.toLowerCase())
      );
      return {
        id: s.id,
        userId: s.userId,
        name: s.user.name,
        image: s.user.image,
        institution: s.currentInstitute?.name || s.university,
        department: s.department,
        degree: s.degree,
        major: s.major,
        country: s.currentInstitute?.countryCode || null,
        researchInterests: s.researchInterests,
        matchingInterest: match || null,
      };
    };

    return (
      <ExploreContent
        countries={countries}
        initialProfessorsInField={studentProfsInFieldRaw.map(formatStudentProf)}
        initialProfessorsInInstitute={studentProfsInInstituteRaw.map(formatStudentProf)}
        initialPublicationsInField={studentPubsInFieldRaw.map(formatStudentPub)}
        initialPublicationsInInstitute={studentPubsInInstituteRaw.map(formatStudentPub)}
        initialStudentsInField={studentsInFieldRaw.map(formatStudentRec)}
        initialStudentsInInstitute={studentsInInstituteRaw.map(formatStudentRec)}
        hasProfile={true}
        hasTopics={studentTopicIds.length > 0}
        hasInstitute={!!studentProfile.currentInstituteId}
        currentInstituteName={studentProfile.currentInstitute?.name || null}
      />
    );
  }

  // Researcher: get personalized recommendations
  const currentProfile = await prisma.researcherProfile.findUnique({
    where: { userId: session.user.id },
    include: {
      researcherTopics: {
        select: {
          topicId: true,
          topic: { select: { name: true } },
        },
      },
      currentInstitute: {
        select: { id: true, name: true },
      },
    },
  });

  // If no researcher profile, pass empty data
  if (!currentProfile) {
    return (
      <ExploreContent
        countries={countries}
        initialProfessorsInField={[]}
        initialProfessorsInInstitute={[]}
        initialPublicationsInField={[]}
        initialPublicationsInInstitute={[]}
        initialStudentsInField={[]}
        initialStudentsInInstitute={[]}
        hasProfile={false}
        hasTopics={false}
        hasInstitute={false}
        currentInstituteName={null}
      />
    );
  }

  const topicIds = currentProfile.researcherTopics.map((rt) => rt.topicId);

  // Find professors with matching topics (excluding self)
  const professorsInFieldRaw = topicIds.length > 0
    ? await prisma.researcherProfile.findMany({
        where: {
          id: { not: currentProfile.id },
          researcherTopics: { some: { topicId: { in: topicIds } } },
        },
        include: {
          user: { select: { name: true, image: true } },
          researcherTopics: {
            where: { topicId: { in: topicIds } },
            include: { topic: { select: { id: true, name: true } } },
            take: 1,
          },
          currentInstitute: { select: { name: true, countryCode: true } },
        },
        take: 10,
      })
    : [];

  // Find professors in same institute (excluding self)
  const professorsInInstituteRaw = currentProfile.currentInstituteId
    ? await prisma.researcherProfile.findMany({
        where: {
          id: { not: currentProfile.id },
          currentInstituteId: currentProfile.currentInstituteId,
        },
        include: {
          user: { select: { name: true, image: true } },
          currentInstitute: { select: { name: true, countryCode: true } },
          researcherTopics: {
            include: { topic: { select: { id: true, name: true } } },
            take: 1,
          },
        },
        take: 10,
      })
    : [];

  // Find publications by researchers with matching topics (excluding self)
  const publicationsInFieldRaw = topicIds.length > 0
    ? await prisma.publication.findMany({
        where: {
          researcher: {
            id: { not: currentProfile.id },
            researcherTopics: { some: { topicId: { in: topicIds } } },
          },
        },
        orderBy: { publicationDate: "desc" },
        take: 10,
        include: {
          researcher: {
            include: {
              user: { select: { name: true } },
              currentInstitute: { select: { name: true } },
            },
          },
        },
      })
    : [];

  // Find publications by researchers in same institute (excluding self)
  const publicationsInInstituteRaw = currentProfile.currentInstituteId
    ? await prisma.publication.findMany({
        where: {
          researcher: {
            id: { not: currentProfile.id },
            currentInstituteId: currentProfile.currentInstituteId,
          },
        },
        orderBy: { publicationDate: "desc" },
        take: 10,
        include: {
          researcher: {
            include: {
              user: { select: { name: true } },
              currentInstitute: { select: { name: true } },
            },
          },
        },
      })
    : [];

  // Format publications for the client component
  const formatPublication = (pub: typeof publicationsInFieldRaw[number]) => {
    const topicsData = (pub.topics as { name: string; field: string; score: number }[] | null) || [];
    return {
      id: pub.id,
      title: pub.title,
      doi: pub.doi,
      publicationYear: pub.publicationYear,
      journalName: pub.journalName,
      type: pub.type,
      citedByCount: pub.citedByCount,
      isOpenAccess: pub.isOpenAccess,
      oaUrl: pub.oaUrl,
      topics: topicsData.slice(0, 3),
      authorName: pub.researcher.user.name,
      authorInstitution: pub.researcher.currentInstitute?.name || null,
      researcherProfileId: pub.researcher.id,
    };
  };

  const initialPublicationsInField = publicationsInFieldRaw.map(formatPublication);
  const initialPublicationsInInstitute = publicationsInInstituteRaw.map(formatPublication);

  // Format for the client component
  const initialProfessorsInField = professorsInFieldRaw.map((prof) => ({
    id: prof.id,
    name: prof.user.name,
    image: prof.user.image,
    institution: prof.currentInstitute?.name || prof.institution,
    department: prof.department,
    country: prof.currentInstitute?.countryCode || null,
    topics: prof.researcherTopics.map((rt) => ({
      id: rt.topic.id,
      name: rt.topic.name,
    })),
    worksCount: prof.worksCount,
    citedByCount: prof.citedByCount,
  }));

  const initialProfessorsInInstitute = professorsInInstituteRaw.map((prof) => ({
    id: prof.id,
    name: prof.user.name,
    image: prof.user.image,
    institution: prof.currentInstitute?.name || prof.institution,
    department: prof.department,
    country: prof.currentInstitute?.countryCode || null,
    topics: prof.researcherTopics.map((rt) => ({
      id: rt.topic.id,
      name: rt.topic.name,
    })),
    worksCount: prof.worksCount,
    citedByCount: prof.citedByCount,
  }));

  // Find students matching researcher's topics (convert topic names to match researchInterests)
  const topicNames = currentProfile.researcherTopics.map((rt) => rt.topic.name);

  const resStudentsInFieldRaw = topicNames.length > 0
    ? await prisma.studentProfile.findMany({
        where: {
          researchInterests: { hasSome: topicNames },
        },
        include: {
          user: { select: { id: true, name: true, image: true } },
          currentInstitute: { select: { name: true, countryCode: true } },
        },
        take: 10,
      })
    : [];

  // Find students in same institute
  const resStudentsInInstituteRaw = currentProfile.currentInstituteId
    ? await prisma.studentProfile.findMany({
        where: {
          currentInstituteId: currentProfile.currentInstituteId,
        },
        include: {
          user: { select: { id: true, name: true, image: true } },
          currentInstitute: { select: { name: true, countryCode: true } },
        },
        take: 10,
      })
    : [];

  const formatStudentForResearcher = (s: typeof resStudentsInFieldRaw[number]) => {
    const lowerTopicNames = topicNames.map((n) => n.toLowerCase());
    const match = s.researchInterests.find((i) =>
      lowerTopicNames.includes(i.toLowerCase())
    );
    return {
      id: s.id,
      userId: s.userId,
      name: s.user.name,
      image: s.user.image,
      institution: s.currentInstitute?.name || s.university,
      department: s.department,
      degree: s.degree,
      major: s.major,
      country: s.currentInstitute?.countryCode || null,
      researchInterests: s.researchInterests,
      matchingInterest: match || null,
    };
  };

  return (
    <ExploreContent
      countries={countries}
      initialProfessorsInField={initialProfessorsInField}
      initialProfessorsInInstitute={initialProfessorsInInstitute}
      initialPublicationsInField={initialPublicationsInField}
      initialPublicationsInInstitute={initialPublicationsInInstitute}
      initialStudentsInField={resStudentsInFieldRaw.map(formatStudentForResearcher)}
      initialStudentsInInstitute={resStudentsInInstituteRaw.map(formatStudentForResearcher)}
      hasProfile={true}
      hasTopics={topicIds.length > 0}
      hasInstitute={!!currentProfile.currentInstituteId}
      currentInstituteName={currentProfile.currentInstitute?.name || null}
    />
  );
}
