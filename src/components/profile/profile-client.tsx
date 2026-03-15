"use client";

import { useState } from "react";
import { ProfileHeader } from "./profile-header";
import { StatsBar } from "./stats-bar";
import { ProfileTabs } from "./profile-tabs";
import { EditProfileModal } from "./edit-profile-modal";
import { FollowersModal } from "./followers-modal";

interface Publication {
  id: string;
  title: string;
  doi: string | null;
  publicationYear: number | null;
  journalName: string | null;
  type: string | null;
  citedByCount: number;
  isOpenAccess: boolean;
  oaUrl: string | null;
  topics: { name: string; field: string; score: number }[];
  abstract: string | null;
}

interface Affiliation {
  id: string;
  institutionName: string;
  countryCode: string | null;
  type: string | null;
  years: number[];
}

interface ResearchTopic {
  id: string;
  displayName: string;
  count: number;
  field: string;
  subfield: string;
  domain: string;
}

interface ProfileClientProps {
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  profile: {
    institution: string | null;
    department: string | null;
    title: string | null;
    isVerified: boolean;
    orcidId: string | null;
    worksCount: number;
    citedByCount: number;
    hIndex: number | null;
    i10Index: number | null;
    bio: string | null;
    researchAreas: string[];
    website: string | null;
    linkedinUrl: string | null;
    twitterUrl: string | null;
    googleScholarId: string | null;
    currentInstitute: {
      id: string;
      name: string;
    } | null;
  };
  publications: Publication[];
  affiliations: Affiliation[];
  researchTopics: ResearchTopic[];
  showEditButton?: boolean;
  followersCount?: number;
  followingCount?: number;
  isFollowing?: boolean;
  showFollowButton?: boolean;
}

export function ProfileClient({
  user,
  profile,
  publications,
  affiliations,
  researchTopics,
  showEditButton = true,
  followersCount: initialFollowersCount = 0,
  followingCount: initialFollowingCount = 0,
  isFollowing: initialIsFollowing = false,
  showFollowButton = false,
}: ProfileClientProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [followersModalOpen, setFollowersModalOpen] = useState(false);
  const [followersModalTab, setFollowersModalTab] = useState<"followers" | "following">("followers");
  const [followersCount, setFollowersCount] = useState(initialFollowersCount);
  const [followingCount, setFollowingCount] = useState(initialFollowingCount);

  const handleFollowChange = (following: boolean, newFollowersCount: number, newFollowingCount: number) => {
    setFollowersCount(newFollowersCount);
    setFollowingCount(newFollowingCount);
  };

  return (
    <>
      <div className="max-w-4xl mx-auto space-y-8">
        {/* Profile Header */}
        <ProfileHeader
          name={user.name || "Unknown"}
          institution={profile.currentInstitute?.name ?? profile.institution}
          department={profile.department}
          title={profile.title}
          isVerified={profile.isVerified}
          orcidId={profile.orcidId}
          image={user.image}
          showEditButton={showEditButton}
          onEditClick={() => setIsEditModalOpen(true)}
          followersCount={followersCount}
          followingCount={followingCount}
          showFollowButton={showFollowButton}
          targetUserId={user.id}
          initialIsFollowing={initialIsFollowing}
          onFollowersClick={() => {
            setFollowersModalTab("followers");
            setFollowersModalOpen(true);
          }}
          onFollowingClick={() => {
            setFollowersModalTab("following");
            setFollowersModalOpen(true);
          }}
          onFollowChange={handleFollowChange}
        />

        {/* Stats Bar */}
        <StatsBar
          worksCount={profile.worksCount}
          citedByCount={profile.citedByCount}
          hIndex={profile.hIndex}
          i10Index={profile.i10Index}
        />

        {/* Tabs */}
        <ProfileTabs
          bio={profile.bio}
          researchAreas={profile.researchAreas}
          website={profile.website}
          linkedinUrl={profile.linkedinUrl}
          twitterUrl={profile.twitterUrl}
          googleScholarId={profile.googleScholarId}
          publications={publications}
          affiliations={affiliations}
          researchTopics={researchTopics}
        />
      </div>

      {/* Edit Profile Modal */}
      {showEditButton && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={user}
          currentInstitute={profile.currentInstitute}
          department={profile.department}
        />
      )}

      {/* Followers/Following Modal */}
      <FollowersModal
        userId={user.id}
        isOpen={followersModalOpen}
        onClose={() => setFollowersModalOpen(false)}
        initialTab={followersModalTab}
        followersCount={followersCount}
        followingCount={followingCount}
      />
    </>
  );
}
