"use client";

import { useState } from "react";
import { BadgeCheck, GraduationCap, Building2, BookOpen, Globe, Linkedin, Github, Pencil } from "lucide-react";
import { EditStudentProfileModal } from "./edit-student-profile-modal";
import { FollowButton } from "@/components/profile/follow-button";
import { MessageButton } from "@/components/messages/message-button";
import { FollowersModal } from "@/components/profile/followers-modal";

interface StudentProfileProps {
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  profile: {
    university: string | null;
    department: string | null;
    major: string | null;
    degree: string | null;
    yearOfStudy: string | null;
    enrollmentYear: number | null;
    expectedGraduation: number | null;
    researchInterests: string[];
    skills: string[];
    bio: string | null;
    linkedinUrl: string | null;
    githubUrl: string | null;
    portfolioUrl: string | null;
    isVerified: boolean;
    currentInstitute: {
      id: string;
      name: string;
    } | null;
  };
  followersCount: number;
  followingCount: number;
  showEditButton?: boolean;
  showFollowButton?: boolean;
  isFollowing?: boolean;
}

export function StudentProfile({ user, profile, followersCount, followingCount, showEditButton, showFollowButton, isFollowing }: StudentProfileProps) {
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [followersModalOpen, setFollowersModalOpen] = useState(false);
  const [followersModalTab, setFollowersModalTab] = useState<"followers" | "following">("followers");
  const [currentFollowersCount, setCurrentFollowersCount] = useState(followersCount);
  const [currentFollowingCount, setCurrentFollowingCount] = useState(followingCount);

  const handleFollowChange = (following: boolean, newFollowersCount: number, newFollowingCount: number) => {
    setCurrentFollowersCount(newFollowersCount);
    setCurrentFollowingCount(newFollowingCount);
  };
  const initials = (user.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const institutionName = profile.currentInstitute?.name ?? profile.university;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header Card */}
      <div className="relative bg-white rounded-2xl border border-zinc-200/80 shadow-sm overflow-hidden">
        <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-br from-zinc-100 via-zinc-50 to-white" />

        {showEditButton && (
          <button
            onClick={() => setIsEditModalOpen(true)}
            className="absolute top-6 right-6 z-10 inline-flex items-center gap-2 px-4 py-2.5 bg-zinc-900 text-white rounded-xl text-sm font-medium hover:bg-zinc-800 active:bg-zinc-950 shadow-sm hover:shadow-md transition-all duration-200"
          >
            <Pencil className="h-4 w-4" />
            Edit Profile
          </button>
        )}

        {showFollowButton && !showEditButton && (
          <div className="absolute top-6 right-6 z-10 flex items-center gap-2">
            <MessageButton targetUserId={user.id} targetUserRole="STUDENT" />
            <FollowButton
              targetUserId={user.id}
              initialIsFollowing={isFollowing ?? false}
              onFollowChange={handleFollowChange}
            />
          </div>
        )}

        <div className="relative px-6 pt-8 pb-6">
          <div className="flex items-start gap-6">
            {/* Avatar */}
            <div className="relative flex-shrink-0">
              <div className="h-28 w-28 rounded-full p-1 bg-gradient-to-br from-zinc-300 via-zinc-200 to-zinc-100 shadow-lg">
                <div className="h-full w-full rounded-full bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center overflow-hidden">
                  {user.image ? (
                    <img
                      src={user.image}
                      alt={user.name || "Student"}
                      className="h-full w-full rounded-full object-cover"
                    />
                  ) : (
                    <span className="text-3xl font-bold text-white tracking-tight">
                      {initials}
                    </span>
                  )}
                </div>
              </div>
              {profile.isVerified && (
                <div className="absolute -bottom-1 -right-1 h-8 w-8 rounded-full bg-white shadow-md flex items-center justify-center">
                  <BadgeCheck className="h-5 w-5 text-zinc-800" />
                </div>
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0 pt-2">
              <h1 className="text-2xl font-bold text-zinc-900 tracking-tight truncate">
                {user.name || "Student"}
              </h1>

              {(institutionName || profile.department || profile.degree) && (
                <p className="mt-2 text-base text-zinc-600 font-medium">
                  {profile.degree && <span>{profile.degree}</span>}
                  {profile.degree && profile.major && <span> in {profile.major}</span>}
                  {(profile.degree || profile.major) && (profile.department || institutionName) && (
                    <span> &middot; </span>
                  )}
                  {profile.department && <span>{profile.department}</span>}
                  {profile.department && institutionName && <span>, </span>}
                  {!profile.department && (profile.degree || profile.major) && institutionName && <span> at </span>}
                  {institutionName && <span>{institutionName}</span>}
                </p>
              )}

              {/* Badges */}
              <div className="mt-4 flex flex-wrap items-center gap-3">
                {profile.isVerified && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 text-white text-sm font-medium">
                    <BadgeCheck className="h-4 w-4" />
                    Verified Student
                  </span>
                )}
                {profile.yearOfStudy && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium">
                    <GraduationCap className="h-4 w-4" />
                    Year {profile.yearOfStudy}
                  </span>
                )}
                {profile.expectedGraduation && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium">
                    Expected {profile.expectedGraduation}
                  </span>
                )}
                <button
                  onClick={() => { setFollowersModalTab("followers"); setFollowersModalOpen(true); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium hover:bg-zinc-200 transition-all duration-200"
                >
                  <span className="font-semibold">{currentFollowersCount}</span> Followers
                </button>
                <button
                  onClick={() => { setFollowersModalTab("following"); setFollowersModalOpen(true); }}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium hover:bg-zinc-200 transition-all duration-200"
                >
                  <span className="font-semibold">{currentFollowingCount}</span> Following
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Content Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Bio */}
        {profile.bio && (
          <div className="md:col-span-2 bg-white rounded-2xl border border-zinc-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-zinc-900 mb-3">About</h2>
            <p className="text-zinc-600 leading-relaxed whitespace-pre-wrap">{profile.bio}</p>
          </div>
        )}

        {/* Research Interests */}
        {profile.researchInterests.length > 0 && (
          <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-zinc-900 mb-3 flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-zinc-500" />
              Research Interests
            </h2>
            <div className="flex flex-wrap gap-2">
              {profile.researchInterests.map((interest) => (
                <span
                  key={interest}
                  className="px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium"
                >
                  {interest}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Skills */}
        {profile.skills.length > 0 && (
          <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-zinc-900 mb-3">Skills</h2>
            <div className="flex flex-wrap gap-2">
              {profile.skills.map((skill) => (
                <span
                  key={skill}
                  className="px-3 py-1.5 rounded-full bg-zinc-900 text-white text-sm font-medium"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Links */}
        {(profile.linkedinUrl || profile.githubUrl || profile.portfolioUrl) && (
          <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm p-6">
            <h2 className="text-lg font-semibold text-zinc-900 mb-3">Links</h2>
            <div className="space-y-3">
              {profile.linkedinUrl && (
                <a
                  href={profile.linkedinUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <Linkedin className="h-5 w-5" />
                  <span className="text-sm">LinkedIn</span>
                </a>
              )}
              {profile.githubUrl && (
                <a
                  href={profile.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <Github className="h-5 w-5" />
                  <span className="text-sm">GitHub</span>
                </a>
              )}
              {profile.portfolioUrl && (
                <a
                  href={profile.portfolioUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3 text-zinc-600 hover:text-zinc-900 transition-colors"
                >
                  <Globe className="h-5 w-5" />
                  <span className="text-sm">Portfolio</span>
                </a>
              )}
            </div>
          </div>
        )}

        {/* Academic Details */}
        <div className="bg-white rounded-2xl border border-zinc-200/80 shadow-sm p-6">
          <h2 className="text-lg font-semibold text-zinc-900 mb-3 flex items-center gap-2">
            <Building2 className="h-5 w-5 text-zinc-500" />
            Academic Details
          </h2>
          <dl className="space-y-3">
            {institutionName && (
              <div>
                <dt className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Institution</dt>
                <dd className="text-sm text-zinc-900 mt-0.5">{institutionName}</dd>
              </div>
            )}
            {profile.department && (
              <div>
                <dt className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Department</dt>
                <dd className="text-sm text-zinc-900 mt-0.5">{profile.department}</dd>
              </div>
            )}
            {profile.major && (
              <div>
                <dt className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Major</dt>
                <dd className="text-sm text-zinc-900 mt-0.5">{profile.major}</dd>
              </div>
            )}
            {profile.degree && (
              <div>
                <dt className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Degree</dt>
                <dd className="text-sm text-zinc-900 mt-0.5">{profile.degree}</dd>
              </div>
            )}
            {profile.enrollmentYear && (
              <div>
                <dt className="text-xs font-medium text-zinc-400 uppercase tracking-wider">Enrolled</dt>
                <dd className="text-sm text-zinc-900 mt-0.5">{profile.enrollmentYear}</dd>
              </div>
            )}
          </dl>
        </div>
      </div>

      {showEditButton && (
        <EditStudentProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={user}
          profile={profile}
        />
      )}

      <FollowersModal
        userId={user.id}
        isOpen={followersModalOpen}
        onClose={() => setFollowersModalOpen(false)}
        initialTab={followersModalTab}
        followersCount={currentFollowersCount}
        followingCount={currentFollowingCount}
      />
    </div>
  );
}
