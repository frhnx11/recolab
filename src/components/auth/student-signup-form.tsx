"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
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

interface Topic {
  id: string;
  name: string;
  field: string | null;
  domain: string | null;
}

const credentialsSchema = z
  .object({
    name: z.string().min(1, "Name is required"),
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(1, "Password is required"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type CredentialsInput = z.infer<typeof credentialsSchema>;

type Step = "credentials" | "details";

export function StudentSignupForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("credentials");
  const [credentials, setCredentials] = useState<CredentialsInput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Step 2 state
  const [selectedInstitute, setSelectedInstitute] = useState<Institute | null>(null);
  const [instituteQuery, setInstituteQuery] = useState("");
  const [instituteResults, setInstituteResults] = useState<Institute[]>([]);
  const [isSearchingInstitutes, setIsSearchingInstitutes] = useState(false);
  const [showInstituteDropdown, setShowInstituteDropdown] = useState(false);
  const instituteSearchRef = useRef<HTMLDivElement>(null);

  const [degree, setDegree] = useState("");
  const [yearOfStudy, setYearOfStudy] = useState("");
  const [department, setDepartment] = useState("");

  const [selectedTopics, setSelectedTopics] = useState<Topic[]>([]);
  const [topicQuery, setTopicQuery] = useState("");
  const [topicResults, setTopicResults] = useState<Topic[]>([]);
  const [isSearchingTopics, setIsSearchingTopics] = useState(false);
  const [showTopicDropdown, setShowTopicDropdown] = useState(false);
  const [suggestedTopics, setSuggestedTopics] = useState<Topic[]>([]);
  const topicSearchRef = useRef<HTMLDivElement>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
  });

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (instituteSearchRef.current && !instituteSearchRef.current.contains(e.target as Node)) {
        setShowInstituteDropdown(false);
      }
      if (topicSearchRef.current && !topicSearchRef.current.contains(e.target as Node)) {
        setShowTopicDropdown(false);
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
      const res = await fetch(`/api/institutes/search?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        setInstituteResults(data.institutes);
      }
    } catch {
      // ignore
    } finally {
      setIsSearchingInstitutes(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (instituteQuery) searchInstitutes(instituteQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [instituteQuery, searchInstitutes]);

  // Search topics with debounce
  const searchTopics = useCallback(async (query: string) => {
    if (query.length < 2) {
      setTopicResults([]);
      return;
    }
    setIsSearchingTopics(true);
    try {
      const res = await fetch(`/api/topics/search?q=${encodeURIComponent(query)}`);
      if (res.ok) {
        const data = await res.json();
        setTopicResults(data.topics);
      }
    } catch {
      // ignore
    } finally {
      setIsSearchingTopics(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (topicQuery) searchTopics(topicQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [topicQuery, searchTopics]);

  // Auto-suggest topics when department is selected
  useEffect(() => {
    if (!department) {
      setSuggestedTopics([]);
      return;
    }
    const fetchSuggested = async () => {
      try {
        const res = await fetch(`/api/topics/search?q=${encodeURIComponent(department)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestedTopics(data.topics);
        }
      } catch {
        // ignore
      }
    };
    fetchSuggested();
  }, [department]);

  const onCredentialsSubmit = async (data: CredentialsInput) => {
    setError(null);

    try {
      const checkResponse = await fetch(`/api/auth/check-email?email=${encodeURIComponent(data.email)}`);
      if (checkResponse.ok) {
        const result = await checkResponse.json();
        if (result.exists) {
          setError("An account with this email already exists");
          return;
        }
      }
    } catch {
      // Continue anyway if check fails
    }

    setCredentials(data);
    setStep("details");
  };

  const handleCreateAccount = async () => {
    if (!credentials) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "STUDENT",
          email: credentials.email,
          password: credentials.password,
          confirmPassword: credentials.confirmPassword,
          name: credentials.name,
          instituteId: selectedInstitute?.id || undefined,
          instituteName: selectedInstitute?.name || undefined,
          degree: degree || undefined,
          yearOfStudy: yearOfStudy || undefined,
          department: department || undefined,
          topicIds: selectedTopics.map((t) => t.id),
          topicNames: selectedTopics.map((t) => t.name),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setError(result.error || "Failed to create account");
        return;
      }

      // Auto sign in
      const signInResult = await signIn("credentials", {
        email: credentials.email,
        password: credentials.password,
        redirect: false,
      });

      if (signInResult?.error) {
        router.push("/login?message=Account created. Please sign in.");
      } else {
        router.push("/dashboard");
      }
    } catch {
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddTopic = (topic: Topic) => {
    if (selectedTopics.length >= 10) return;
    if (selectedTopics.some((t) => t.id === topic.id)) return;
    setSelectedTopics((prev) => [...prev, topic]);
    setTopicQuery("");
    setTopicResults([]);
    setShowTopicDropdown(false);
  };

  const handleRemoveTopic = (topicId: string) => {
    setSelectedTopics((prev) => prev.filter((t) => t.id !== topicId));
  };

  const handleBack = () => {
    setStep("credentials");
    setError(null);
  };

  // Step 2: Education Details
  if (step === "details") {
    return (
      <div className="space-y-6">
        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-xs text-white dark:bg-white dark:text-black">
            &#10003;
          </div>
          <div className="h-0.5 w-8 bg-black dark:bg-white" />
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-xs text-white dark:bg-white dark:text-black">
            2
          </div>
        </div>

        {/* Back button */}
        <button
          type="button"
          onClick={handleBack}
          className="flex items-center gap-1 text-sm text-zinc-600 hover:text-black dark:text-zinc-400 dark:hover:text-white"
        >
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back
        </button>

        {error && <Alert variant="error">{error}</Alert>}

        {/* Institute Search */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Institute
          </label>
          <div ref={instituteSearchRef} className="relative">
            {selectedInstitute ? (
              <div className="flex items-center gap-3 rounded-lg border border-zinc-300 bg-white px-4 py-2.5 dark:border-zinc-700 dark:bg-zinc-900">
                <svg className="h-4 w-4 flex-shrink-0 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span className="flex-1 truncate text-sm text-zinc-900 dark:text-zinc-100">
                  {selectedInstitute.name}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedInstitute(null);
                    setInstituteQuery("");
                  }}
                  className="rounded p-0.5 text-zinc-400 hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-800"
                >
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            ) : (
              <div className="relative">
                <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  type="text"
                  value={instituteQuery}
                  onChange={(e) => {
                    setInstituteQuery(e.target.value);
                    setShowInstituteDropdown(true);
                  }}
                  onFocus={() => setShowInstituteDropdown(true)}
                  placeholder="Search institutes..."
                  className={cn(
                    "flex h-11 w-full rounded-lg border bg-white pl-10 pr-4 py-2 text-base text-zinc-900",
                    "placeholder:text-zinc-400 transition-all duration-200",
                    "focus:outline-none focus:ring-2 focus:ring-offset-0",
                    "border-zinc-300 focus:border-black focus:ring-black/20",
                    "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-white dark:focus:ring-white/20"
                  )}
                />
                {isSearchingInstitutes && (
                  <div className="absolute right-3 top-1/2 -translate-y-1/2">
                    <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
                  </div>
                )}
              </div>
            )}

            {/* Institute Dropdown */}
            {showInstituteDropdown && !selectedInstitute && (instituteResults.length > 0 || instituteQuery.length >= 2) && (
              <div className="absolute z-10 mt-1 w-full rounded-lg border border-zinc-200 bg-white shadow-lg max-h-60 overflow-y-auto dark:border-zinc-700 dark:bg-zinc-900">
                {instituteResults.length > 0 ? (
                  instituteResults.map((inst) => (
                    <button
                      key={inst.id}
                      type="button"
                      onClick={() => {
                        setSelectedInstitute(inst);
                        setInstituteQuery("");
                        setShowInstituteDropdown(false);
                        setInstituteResults([]);
                      }}
                      className="w-full px-4 py-2.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800 border-b border-zinc-100 last:border-b-0 dark:border-zinc-800"
                    >
                      <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{inst.name}</p>
                      {(inst.city || inst.countryCode) && (
                        <p className="text-xs text-zinc-500 truncate">
                          {[inst.city, inst.countryCode].filter(Boolean).join(", ")}
                        </p>
                      )}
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

        {/* Degree */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Degree
          </label>
          <select
            value={degree}
            onChange={(e) => setDegree(e.target.value)}
            className={cn(
              "flex h-11 w-full rounded-lg border bg-white px-4 py-2 text-base text-zinc-900 appearance-none cursor-pointer",
              "transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-offset-0",
              "border-zinc-300 focus:border-black focus:ring-black/20",
              "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-white dark:focus:ring-white/20",
              !degree && "text-zinc-400"
            )}
          >
            <option value="">Select degree...</option>
            {DEGREES.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Year of Study */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Year of Study
          </label>
          <select
            value={yearOfStudy}
            onChange={(e) => setYearOfStudy(e.target.value)}
            className={cn(
              "flex h-11 w-full rounded-lg border bg-white px-4 py-2 text-base text-zinc-900 appearance-none cursor-pointer",
              "transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-offset-0",
              "border-zinc-300 focus:border-black focus:ring-black/20",
              "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-white dark:focus:ring-white/20",
              !yearOfStudy && "text-zinc-400"
            )}
          >
            <option value="">Select year...</option>
            {YEARS_OF_STUDY.map((y) => (
              <option key={y} value={y}>{y}</option>
            ))}
          </select>
        </div>

        {/* Department */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Department / Branch
          </label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
            className={cn(
              "flex h-11 w-full rounded-lg border bg-white px-4 py-2 text-base text-zinc-900 appearance-none cursor-pointer",
              "transition-all duration-200",
              "focus:outline-none focus:ring-2 focus:ring-offset-0",
              "border-zinc-300 focus:border-black focus:ring-black/20",
              "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-white dark:focus:ring-white/20",
              !department && "text-zinc-400"
            )}
          >
            <option value="">Select department...</option>
            {DEPARTMENTS.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
        </div>

        {/* Topics of Interest */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-zinc-900 dark:text-zinc-100">
            Topics of Interest
            <span className="ml-1 text-xs font-normal text-zinc-500">(up to 10)</span>
          </label>

          {/* Suggested topics from department */}
          {suggestedTopics.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs text-zinc-500">Suggested based on your department:</p>
              <div className="flex flex-wrap gap-1.5">
                {suggestedTopics
                  .filter((st) => !selectedTopics.some((sel) => sel.id === st.id))
                  .slice(0, 6)
                  .map((topic) => (
                    <button
                      key={topic.id}
                      type="button"
                      onClick={() => handleAddTopic(topic)}
                      disabled={selectedTopics.length >= 10}
                      className="inline-flex items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-xs text-zinc-700 hover:bg-zinc-100 hover:border-zinc-300 transition-colors disabled:opacity-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700"
                    >
                      <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      </svg>
                      {topic.name}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {/* Selected topics */}
          {selectedTopics.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {selectedTopics.map((topic) => (
                <span
                  key={topic.id}
                  className="inline-flex items-center gap-1 rounded-full bg-black px-3 py-1 text-xs text-white dark:bg-white dark:text-black"
                >
                  {topic.name}
                  <button
                    type="button"
                    onClick={() => handleRemoveTopic(topic.id)}
                    className="ml-0.5 rounded-full hover:bg-white/20 dark:hover:bg-black/20 p-0.5"
                  >
                    <svg className="h-3 w-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Topic search */}
          <div ref={topicSearchRef} className="relative">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
              <input
                type="text"
                value={topicQuery}
                onChange={(e) => {
                  setTopicQuery(e.target.value);
                  setShowTopicDropdown(true);
                }}
                onFocus={() => setShowTopicDropdown(true)}
                placeholder="Search topics..."
                disabled={selectedTopics.length >= 10}
                className={cn(
                  "flex h-11 w-full rounded-lg border bg-white pl-10 pr-4 py-2 text-base text-zinc-900",
                  "placeholder:text-zinc-400 transition-all duration-200",
                  "focus:outline-none focus:ring-2 focus:ring-offset-0",
                  "border-zinc-300 focus:border-black focus:ring-black/20",
                  "dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:focus:border-white dark:focus:ring-white/20",
                  "disabled:cursor-not-allowed disabled:opacity-50"
                )}
              />
              {isSearchingTopics && (
                <div className="absolute right-3 top-1/2 -translate-y-1/2">
                  <div className="h-4 w-4 animate-spin rounded-full border-2 border-zinc-300 border-t-zinc-600" />
                </div>
              )}
            </div>

            {/* Topic Dropdown */}
            {showTopicDropdown && (topicResults.length > 0 || topicQuery.length >= 2) && (
              <div className="absolute z-10 mt-1 w-full rounded-lg border border-zinc-200 bg-white shadow-lg max-h-48 overflow-y-auto dark:border-zinc-700 dark:bg-zinc-900">
                {topicResults.length > 0 ? (
                  topicResults
                    .filter((t) => !selectedTopics.some((sel) => sel.id === t.id))
                    .map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleAddTopic(topic)}
                        className="w-full px-4 py-2.5 text-left hover:bg-zinc-50 dark:hover:bg-zinc-800 border-b border-zinc-100 last:border-b-0 dark:border-zinc-800"
                      >
                        <p className="text-sm font-medium text-zinc-900 dark:text-zinc-100 truncate">{topic.name}</p>
                        {topic.field && (
                          <p className="text-xs text-zinc-500 truncate">{topic.field}</p>
                        )}
                      </button>
                    ))
                ) : (
                  <div className="px-4 py-3 text-sm text-zinc-500 text-center">
                    No topics found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Create Account Button */}
        <Button
          type="button"
          className="w-full"
          size="lg"
          isLoading={isLoading}
          onClick={handleCreateAccount}
        >
          Create Account
        </Button>

        <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-black hover:underline dark:text-white"
          >
            Sign in
          </Link>
        </p>
      </div>
    );
  }

  // Step 1: Credentials Form
  return (
    <form onSubmit={handleSubmit(onCredentialsSubmit)} className="space-y-6">
      {/* Progress indicator */}
      <div className="flex items-center justify-center gap-2">
        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-xs text-white dark:bg-white dark:text-black">
          1
        </div>
        <div className="h-0.5 w-8 bg-zinc-300 dark:bg-zinc-700" />
        <div className="flex h-6 w-6 items-center justify-center rounded-full border border-zinc-300 text-xs text-zinc-400 dark:border-zinc-700">
          2
        </div>
      </div>

      {error && <Alert variant="error">{error}</Alert>}

      <Input
        id="name"
        type="text"
        label="Full Name"
        placeholder="John Doe"
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />

      <Input
        id="email"
        type="email"
        label="Email"
        placeholder="you@university.edu"
        autoComplete="email"
        error={errors.email?.message}
        {...register("email")}
      />

      <Input
        id="password"
        type="password"
        label="Password"
        placeholder="Create a password"
        autoComplete="new-password"
        error={errors.password?.message}
        {...register("password")}
      />

      <Input
        id="confirmPassword"
        type="password"
        label="Confirm Password"
        placeholder="Confirm your password"
        autoComplete="new-password"
        error={errors.confirmPassword?.message}
        {...register("confirmPassword")}
      />

      <Button type="submit" className="w-full" size="lg">
        Continue
      </Button>

      <p className="text-center text-sm text-zinc-600 dark:text-zinc-400">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-medium text-black hover:underline dark:text-white"
        >
          Sign in
        </Link>
      </p>
    </form>
  );
}
