"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  Camera,
  Loader2,
  X,
  Check,
  AlertCircle,
  User,
  Lock,
  Eye,
  EyeOff,
  Building2,
  Search,
  GraduationCap,
  ChevronDown,
  Plus,
  Linkedin,
  Github,
  Globe,
  BookOpen,
  Wrench,
} from "lucide-react";
import { DEPARTMENTS } from "@/lib/constants/departments";
import { DEGREES, YEARS_OF_STUDY } from "@/lib/constants/student";
import { cn } from "@/lib/utils";

interface Institute {
  id: string;
  name: string;
  countryCode: string | null;
  type: string | null;
  city: string | null;
}

interface EditStudentProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: {
    id: string;
    name: string | null;
    image: string | null;
  };
  profile: {
    department: string | null;
    degree: string | null;
    yearOfStudy: string | null;
    major: string | null;
    expectedGraduation: number | null;
    bio: string | null;
    researchInterests: string[];
    skills: string[];
    linkedinUrl: string | null;
    githubUrl: string | null;
    portfolioUrl: string | null;
    currentInstitute: {
      id: string;
      name: string;
    } | null;
  };
}

export function EditStudentProfileModal({
  isOpen,
  onClose,
  user,
  profile,
}: EditStudentProfileModalProps) {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const instituteSearchRef = useRef<HTMLDivElement>(null);

  const [name, setName] = useState(user.name || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [avatarPreview, setAvatarPreview] = useState<string | null>(user.image);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);

  // Institute search state
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(
    profile.currentInstitute
      ? { ...profile.currentInstitute, countryCode: null, type: null, city: null }
      : null
  );
  const [instituteQuery, setInstituteQuery] = useState("");
  const [instituteResults, setInstituteResults] = useState<Institute[]>([]);
  const [isSearchingInstitutes, setIsSearchingInstitutes] = useState(false);
  const [showInstituteDropdown, setShowInstituteDropdown] = useState(false);

  // Profile fields
  const [department, setDepartment] = useState<string>(profile.department || "");
  const [degree, setDegree] = useState<string>(profile.degree || "");
  const [yearOfStudy, setYearOfStudy] = useState<string>(profile.yearOfStudy || "");
  const [major, setMajor] = useState<string>(profile.major || "");
  const [expectedGraduation, setExpectedGraduation] = useState<string>(
    profile.expectedGraduation ? String(profile.expectedGraduation) : ""
  );
  const [bio, setBio] = useState<string>(profile.bio || "");
  const [researchInterests, setResearchInterests] = useState<string[]>(
    profile.researchInterests || []
  );
  const [skills, setSkills] = useState<string[]>(profile.skills || []);
  const [interestInput, setInterestInput] = useState("");
  const [skillInput, setSkillInput] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState<string>(profile.linkedinUrl || "");
  const [githubUrl, setGithubUrl] = useState<string>(profile.githubUrl || "");
  const [portfolioUrl, setPortfolioUrl] = useState<string>(profile.portfolioUrl || "");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const initials = (user.name || "U")
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setName(user.name || "");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setAvatarPreview(user.image);
      setAvatarFile(null);
      setSelectedInstitute(
        profile.currentInstitute
          ? { ...profile.currentInstitute, countryCode: null, type: null, city: null }
          : null
      );
      setInstituteQuery("");
      setInstituteResults([]);
      setShowInstituteDropdown(false);
      setDepartment(profile.department || "");
      setDegree(profile.degree || "");
      setYearOfStudy(profile.yearOfStudy || "");
      setMajor(profile.major || "");
      setExpectedGraduation(
        profile.expectedGraduation ? String(profile.expectedGraduation) : ""
      );
      setBio(profile.bio || "");
      setResearchInterests(profile.researchInterests || []);
      setSkills(profile.skills || []);
      setInterestInput("");
      setSkillInput("");
      setLinkedinUrl(profile.linkedinUrl || "");
      setGithubUrl(profile.githubUrl || "");
      setPortfolioUrl(profile.portfolioUrl || "");
      setError(null);
      setSuccess(null);
      setShowCurrentPassword(false);
      setShowNewPassword(false);
      setShowConfirmPassword(false);
    }
  }, [isOpen, user, profile]);

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isOpen]);

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen && !isLoading) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEscape);
    return () => document.removeEventListener("keydown", handleEscape);
  }, [isOpen, isLoading, onClose]);

  // Close institute dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (
        instituteSearchRef.current &&
        !instituteSearchRef.current.contains(e.target as Node)
      ) {
        setShowInstituteDropdown(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Search institutes with debounce
  const searchInstitutes = useCallback(async (query: string) => {
    if (query.length < 2) {
      setInstituteResults([]);
      return;
    }

    setIsSearchingInstitutes(true);
    try {
      const res = await fetch(
        `/api/institutes/search?q=${encodeURIComponent(query)}`
      );
      if (res.ok) {
        const data = await res.json();
        setInstituteResults(data.institutes);
      }
    } catch (err) {
      console.error("Institute search error:", err);
    } finally {
      setIsSearchingInstitutes(false);
    }
  }, []);

  // Debounced search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (instituteQuery) {
        searchInstitutes(instituteQuery);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [instituteQuery, searchInstitutes]);

  const handleInstituteSelect = (institute: Institute) => {
    setSelectedInstitute(institute);
    setInstituteQuery("");
    setShowInstituteDropdown(false);
    setInstituteResults([]);
  };

  const handleClearInstitute = () => {
    setSelectedInstitute(null);
    setInstituteQuery("");
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!validTypes.includes(file.type)) {
      setError("Invalid file type. Use JPEG, PNG, WebP, or GIF");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("File too large. Maximum size is 5MB");
      return;
    }

    setAvatarFile(file);
    setAvatarPreview(URL.createObjectURL(file));
    setError(null);
  };

  const handleAddInterest = () => {
    const value = interestInput.trim();
    if (!value || researchInterests.includes(value)) return;
    setResearchInterests((prev) => [...prev, value]);
    setInterestInput("");
  };

  const handleRemoveInterest = (interest: string) => {
    setResearchInterests((prev) => prev.filter((i) => i !== interest));
  };

  const handleAddSkill = () => {
    const value = skillInput.trim();
    if (!value || skills.includes(value)) return;
    setSkills((prev) => [...prev, value]);
    setSkillInput("");
  };

  const handleRemoveSkill = (skill: string) => {
    setSkills((prev) => prev.filter((s) => s !== skill));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setSuccess(null);

    try {
      if (newPassword && newPassword !== confirmPassword) {
        setError("Passwords do not match");
        setIsLoading(false);
        return;
      }

      if (newPassword && !currentPassword) {
        setError("Please enter your current password");
        setIsLoading(false);
        return;
      }

      // Upload avatar if changed
      if (avatarFile) {
        const formData = new FormData();
        formData.append("avatar", avatarFile);

        const avatarRes = await fetch("/api/profile/upload-avatar", {
          method: "POST",
          body: formData,
        });

        if (!avatarRes.ok) {
          const data = await avatarRes.json();
          throw new Error(data.error || "Failed to upload avatar");
        }
      }

      // Build updates object with only changed fields
      const updates: Record<string, unknown> = {};

      if (name !== user.name) {
        updates.name = name;
      }
      if (newPassword) {
        updates.currentPassword = currentPassword;
        updates.newPassword = newPassword;
      }

      // Institute
      const originalInstituteId = profile.currentInstitute?.id || null;
      const newInstituteId = selectedInstitute?.id || null;
      if (newInstituteId !== originalInstituteId) {
        updates.currentInstituteId = newInstituteId;
      }

      // Department
      if (department !== (profile.department || "")) {
        updates.department = department || null;
      }

      // Degree
      if (degree !== (profile.degree || "")) {
        updates.degree = degree || null;
      }

      // Year of study
      if (yearOfStudy !== (profile.yearOfStudy || "")) {
        updates.yearOfStudy = yearOfStudy || null;
      }

      // Major
      if (major !== (profile.major || "")) {
        updates.major = major || null;
      }

      // Expected graduation
      const origGrad = profile.expectedGraduation ? String(profile.expectedGraduation) : "";
      if (expectedGraduation !== origGrad) {
        updates.expectedGraduation = expectedGraduation ? parseInt(expectedGraduation, 10) : null;
      }

      // Bio
      if (bio !== (profile.bio || "")) {
        updates.bio = bio || null;
      }

      // Research interests (array comparison)
      if (
        JSON.stringify(researchInterests) !==
        JSON.stringify(profile.researchInterests || [])
      ) {
        updates.researchInterests = researchInterests;
      }

      // Skills (array comparison)
      if (JSON.stringify(skills) !== JSON.stringify(profile.skills || [])) {
        updates.skills = skills;
      }

      // Links
      if (linkedinUrl !== (profile.linkedinUrl || "")) {
        updates.linkedinUrl = linkedinUrl || null;
      }
      if (githubUrl !== (profile.githubUrl || "")) {
        updates.githubUrl = githubUrl || null;
      }
      if (portfolioUrl !== (profile.portfolioUrl || "")) {
        updates.portfolioUrl = portfolioUrl || null;
      }

      if (Object.keys(updates).length > 0) {
        const profileRes = await fetch("/api/profile/update", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(updates),
        });

        if (!profileRes.ok) {
          const data = await profileRes.json();
          throw new Error(data.error || "Failed to update profile");
        }
      }

      setSuccess("Profile updated successfully");
      router.refresh();

      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setIsLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200"
        onClick={!isLoading ? onClose : undefined}
      />

      {/* Modal container */}
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <div
          ref={modalRef}
          className="relative bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-hidden animate-in zoom-in-95 fade-in duration-200"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="relative px-6 py-5 border-b border-zinc-100">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-zinc-100">
                <User className="h-5 w-5 text-zinc-600" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-zinc-900">Edit Profile</h2>
                <p className="text-sm text-zinc-500">
                  Update your personal information
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              disabled={isLoading}
              className="absolute top-4 right-4 p-2 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 rounded-xl transition-all duration-200 disabled:opacity-50"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Form */}
          <form
            onSubmit={handleSubmit}
            className="overflow-y-auto max-h-[calc(90vh-180px)]"
          >
            <div className="p-6 space-y-6">
              {/* Status messages */}
              {error && (
                <div className="flex items-center gap-3 px-4 py-3 bg-zinc-100 border border-zinc-200 text-zinc-800 rounded-xl animate-in slide-in-from-top-2 duration-200">
                  <AlertCircle className="h-5 w-5 text-zinc-600 flex-shrink-0" />
                  <p className="text-sm font-medium">{error}</p>
                </div>
              )}
              {success && (
                <div className="flex items-center gap-3 px-4 py-3 bg-zinc-900 text-white rounded-xl animate-in slide-in-from-top-2 duration-200">
                  <Check className="h-5 w-5 flex-shrink-0" />
                  <p className="text-sm font-medium">{success}</p>
                </div>
              )}

              {/* Profile Picture Section */}
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-zinc-900">
                  Profile Picture
                </label>
                <div className="flex items-center gap-5">
                  <div className="relative group">
                    <div className="h-24 w-24 rounded-2xl bg-gradient-to-br from-zinc-800 to-zinc-600 flex items-center justify-center overflow-hidden shadow-lg">
                      {avatarPreview ? (
                        <img
                          src={avatarPreview}
                          alt="Avatar"
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="text-2xl font-bold text-white">
                          {initials}
                        </span>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-200"
                    >
                      <Camera className="h-6 w-6 text-white" />
                    </button>
                  </div>
                  <div className="flex-1">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 rounded-xl text-sm font-medium transition-colors duration-200"
                    >
                      Upload New Photo
                    </button>
                    <p className="mt-2 text-xs text-zinc-500">
                      JPEG, PNG, WebP or GIF. Max 5MB.
                    </p>
                  </div>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif"
                    onChange={handleAvatarChange}
                    className="hidden"
                  />
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Display Name */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Display Name
                </label>
                <div className="relative">
                  <User className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Your name"
                    className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Current Institute */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Current Institute
                </label>
                <p className="text-xs text-zinc-500">
                  Select your current affiliated institution.
                </p>
                <div ref={instituteSearchRef} className="relative">
                  {selectedInstitute ? (
                    <div className="flex items-center gap-3 px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl">
                      <Building2 className="h-4 w-4 text-zinc-500 flex-shrink-0" />
                      <span className="flex-1 text-sm text-zinc-900 truncate">
                        {selectedInstitute.name}
                      </span>
                      <button
                        type="button"
                        onClick={handleClearInstitute}
                        className="p-1 text-zinc-400 hover:text-zinc-600 hover:bg-zinc-200 rounded-lg transition-colors"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <>
                      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                      <input
                        type="text"
                        value={instituteQuery}
                        onChange={(e) => {
                          setInstituteQuery(e.target.value);
                          setShowInstituteDropdown(true);
                        }}
                        onFocus={() => setShowInstituteDropdown(true)}
                        placeholder="Search institutes..."
                        className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                      />
                      {isSearchingInstitutes && (
                        <Loader2 className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 animate-spin" />
                      )}
                    </>
                  )}

                  {/* Search Results Dropdown */}
                  {showInstituteDropdown &&
                    !selectedInstitute &&
                    (instituteResults.length > 0 ||
                      instituteQuery.length >= 2) && (
                      <div className="absolute z-10 mt-2 w-full bg-white border border-zinc-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                        {instituteResults.length > 0 ? (
                          instituteResults.map((institute) => (
                            <button
                              key={institute.id}
                              type="button"
                              onClick={() => handleInstituteSelect(institute)}
                              className="w-full px-4 py-3 text-left hover:bg-zinc-50 flex items-center gap-3 border-b border-zinc-100 last:border-b-0 transition-colors"
                            >
                              <Building2 className="h-4 w-4 text-zinc-400 flex-shrink-0" />
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-zinc-900 truncate">
                                  {institute.name}
                                </p>
                                {(institute.city || institute.countryCode) && (
                                  <p className="text-xs text-zinc-500 truncate">
                                    {[institute.city, institute.countryCode]
                                      .filter(Boolean)
                                      .join(", ")}
                                  </p>
                                )}
                              </div>
                            </button>
                          ))
                        ) : (
                          <div className="px-4 py-3 text-sm text-zinc-500 text-center">
                            No institutes found
                          </div>
                        )}
                      </div>
                    )}
                </div>
              </div>

              {/* Department */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Department
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                  <select
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full pl-11 pr-10 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200 appearance-none cursor-pointer"
                  >
                    <option value="">Select department...</option>
                    {DEPARTMENTS.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                </div>
              </div>

              {/* Degree */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Degree
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                  <select
                    value={degree}
                    onChange={(e) => setDegree(e.target.value)}
                    className="w-full pl-11 pr-10 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200 appearance-none cursor-pointer"
                  >
                    <option value="">Select degree...</option>
                    {DEGREES.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                </div>
              </div>

              {/* Year of Study */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Year of Study
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                  <select
                    value={yearOfStudy}
                    onChange={(e) => setYearOfStudy(e.target.value)}
                    className="w-full pl-11 pr-10 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200 appearance-none cursor-pointer"
                  >
                    <option value="">Select year...</option>
                    {YEARS_OF_STUDY.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400 pointer-events-none" />
                </div>
              </div>

              {/* Major */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Major
                </label>
                <div className="relative">
                  <BookOpen className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={major}
                    onChange={(e) => setMajor(e.target.value)}
                    placeholder="e.g. Computer Science"
                    className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                </div>
              </div>

              {/* Expected Graduation */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Expected Graduation Year
                </label>
                <div className="relative">
                  <GraduationCap className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="number"
                    value={expectedGraduation}
                    onChange={(e) => setExpectedGraduation(e.target.value)}
                    placeholder="e.g. 2027"
                    min={2020}
                    max={2040}
                    className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Bio */}
              <div className="space-y-2">
                <label className="block text-sm font-semibold text-zinc-900">
                  Bio
                </label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell us about yourself..."
                  rows={4}
                  className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200 resize-none"
                />
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Research Interests */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <BookOpen className="h-4 w-4 text-zinc-500" />
                  Research Interests
                </label>
                {researchInterests.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {researchInterests.map((interest) => (
                      <span
                        key={interest}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-100 text-zinc-700 text-sm font-medium"
                      >
                        {interest}
                        <button
                          type="button"
                          onClick={() => handleRemoveInterest(interest)}
                          className="p-0.5 rounded-full hover:bg-zinc-200 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={interestInput}
                    onChange={(e) => setInterestInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddInterest();
                      }
                    }}
                    placeholder="Add a research interest..."
                    className="flex-1 px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={handleAddInterest}
                    className="p-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 rounded-xl transition-colors duration-200"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Skills */}
              <div className="space-y-3">
                <label className="flex items-center gap-2 text-sm font-semibold text-zinc-900">
                  <Wrench className="h-4 w-4 text-zinc-500" />
                  Skills
                </label>
                {skills.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-zinc-900 text-white text-sm font-medium"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() => handleRemoveSkill(skill)}
                          className="p-0.5 rounded-full hover:bg-white/20 transition-colors"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddSkill();
                      }
                    }}
                    placeholder="Add a skill..."
                    className="flex-1 px-4 py-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                  <button
                    type="button"
                    onClick={handleAddSkill}
                    className="p-2.5 bg-zinc-100 hover:bg-zinc-200 text-zinc-600 rounded-xl transition-colors duration-200"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Links */}
              <div className="space-y-4">
                <label className="block text-sm font-semibold text-zinc-900">
                  Links
                </label>

                {/* LinkedIn */}
                <div className="relative">
                  <Linkedin className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={linkedinUrl}
                    onChange={(e) => setLinkedinUrl(e.target.value)}
                    placeholder="LinkedIn URL"
                    className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                </div>

                {/* GitHub */}
                <div className="relative">
                  <Github className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={githubUrl}
                    onChange={(e) => setGithubUrl(e.target.value)}
                    placeholder="GitHub URL"
                    className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                </div>

                {/* Portfolio */}
                <div className="relative">
                  <Globe className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
                  <input
                    type="text"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="Portfolio URL"
                    className="w-full pl-11 pr-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200"
                  />
                </div>
              </div>

              <div className="h-px bg-zinc-100" />

              {/* Change Password Section */}
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <Lock className="h-4 w-4 text-zinc-500" />
                  <label className="text-sm font-semibold text-zinc-900">
                    Change Password
                  </label>
                </div>
                <p className="text-xs text-zinc-500">
                  Leave blank to keep your current password.
                </p>

                {/* Current Password */}
                <div className="relative">
                  <input
                    type={showCurrentPassword ? "text" : "password"}
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                    placeholder="Current password"
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    {showCurrentPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* New Password */}
                <div className="relative">
                  <input
                    type={showNewPassword ? "text" : "password"}
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                    placeholder="New password"
                    className="w-full px-4 py-3 bg-zinc-50 border border-zinc-200 rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 focus:border-zinc-300 transition-all duration-200 pr-11"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewPassword(!showNewPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    {showNewPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>

                {/* Confirm Password */}
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                    className={cn(
                      "w-full px-4 py-3 bg-zinc-50 border rounded-xl text-sm placeholder:text-zinc-400 focus:outline-none focus:bg-white focus:ring-2 focus:ring-zinc-900/10 transition-all duration-200 pr-11",
                      confirmPassword &&
                        newPassword &&
                        confirmPassword !== newPassword
                        ? "border-zinc-400 focus:border-zinc-400"
                        : "border-zinc-200 focus:border-zinc-300"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setShowConfirmPassword(!showConfirmPassword)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-zinc-400 hover:text-zinc-600 transition-colors"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4" />
                    ) : (
                      <Eye className="h-4 w-4" />
                    )}
                  </button>
                </div>
                {confirmPassword &&
                  newPassword &&
                  confirmPassword !== newPassword && (
                    <p className="text-xs text-zinc-600">
                      Passwords do not match
                    </p>
                  )}
              </div>
            </div>

            {/* Footer with actions */}
            <div className="px-6 py-4 bg-zinc-50/80 border-t border-zinc-100 flex items-center justify-end gap-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isLoading}
                className="px-5 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-100 rounded-xl transition-colors duration-200 disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-zinc-900 hover:bg-zinc-800 active:bg-zinc-950 text-white text-sm font-medium rounded-xl shadow-sm transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Check className="h-4 w-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </>
  );
}
