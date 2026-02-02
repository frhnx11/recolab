"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { signIn } from "next-auth/react";
import { OpenAlexSearch } from "./openalex-search";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert } from "@/components/ui/alert";
import { cn } from "@/lib/utils";

interface AuthorResult {
  id: string;
  openAlexId: string;
  name: string;
  institution: string | null;
  worksCount: number;
  citedByCount: number;
  orcid: string | null;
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

type Step = "credentials" | "openalex" | "importing";

export function ResearcherSignupForm() {
  const router = useRouter();
  const [step, setStep] = useState<Step>("credentials");
  const [credentials, setCredentials] = useState<CredentialsInput | null>(null);
  const [selectedAuthor, setSelectedAuthor] = useState<AuthorResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [importStats, setImportStats] = useState<{
    publicationsImported: number;
    affiliationsImported: number;
  } | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CredentialsInput>({
    resolver: zodResolver(credentialsSchema),
  });

  const onCredentialsSubmit = async (data: CredentialsInput) => {
    setError(null);

    // Check if email already exists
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
    setStep("openalex");
  };

  const handleSelectAuthor = async (author: AuthorResult) => {
    if (!credentials) return;

    setSelectedAuthor(author);
    setIsLoading(true);
    setError(null);
    setStep("importing");

    try {
      const response = await fetch("/api/openalex/import", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          openAlexId: author.openAlexId,
          email: credentials.email,
          password: credentials.password,
          name: author.name, // Use OpenAlex name
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        setStep("openalex");
        setError(result.error || "Failed to create account");
        return;
      }

      setImportStats(result.stats);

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
      setStep("openalex");
      setError("An unexpected error occurred");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkipOpenAlex = async () => {
    if (!credentials) return;

    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "RESEARCHER",
          email: credentials.email,
          password: credentials.password,
          confirmPassword: credentials.confirmPassword,
          name: credentials.name,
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

  const handleBack = () => {
    setStep("credentials");
    setError(null);
  };

  // Step 3: Importing
  if (step === "importing") {
    return (
      <div className="space-y-6 py-8 text-center">
        <div className="flex justify-center">
          <div className="h-12 w-12 animate-spin rounded-full border-4 border-zinc-200 border-t-black dark:border-zinc-700 dark:border-t-white" />
        </div>
        <div>
          <p className="text-lg font-medium text-zinc-900 dark:text-zinc-100">
            Creating your account...
          </p>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Importing your publications from OpenAlex
          </p>
        </div>
        {importStats && (
          <div className="rounded-lg bg-green-50 p-4 dark:bg-green-950">
            <p className="text-sm text-green-800 dark:text-green-200">
              Imported {importStats.publicationsImported} publications and{" "}
              {importStats.affiliationsImported} affiliations
            </p>
          </div>
        )}
      </div>
    );
  }

  // Step 2: OpenAlex Search
  if (step === "openalex") {
    return (
      <div className="space-y-6">
        {/* Progress indicator */}
        <div className="flex items-center justify-center gap-2">
          <div className="flex h-6 w-6 items-center justify-center rounded-full bg-black text-xs text-white dark:bg-white dark:text-black">
            ✓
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

        <OpenAlexSearch
          onSelect={handleSelectAuthor}
          onSkip={handleSkipOpenAlex}
          defaultQuery={credentials?.name || ""}
        />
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
        placeholder="Dr. Jane Smith"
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
