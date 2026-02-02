"use client";

import Link from "next/link";
import { cn } from "@/lib/utils";

const roles = [
  {
    id: "student",
    title: "Student",
    description:
      "Discover research opportunities, connect with professors, and advance your academic career.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4.26 10.147a60.438 60.438 0 0 0-.491 6.347A48.62 48.62 0 0 1 12 20.904a48.62 48.62 0 0 1 8.232-4.41 60.46 60.46 0 0 0-.491-6.347m-15.482 0a50.636 50.636 0 0 0-2.658-.813A59.906 59.906 0 0 1 12 3.493a59.903 59.903 0 0 1 10.399 5.84c-.896.248-1.783.52-2.658.814m-15.482 0A50.717 50.717 0 0 1 12 13.489a50.702 50.702 0 0 1 7.74-3.342M6.75 15a.75.75 0 1 0 0-1.5.75.75 0 0 0 0 1.5Zm0 0v-3.675A55.378 55.378 0 0 1 12 8.443m-7.007 11.55A5.981 5.981 0 0 0 6.75 15.75v-1.5"
        />
      </svg>
    ),
    href: "/signup/student",
  },
  {
    id: "researcher",
    title: "Professor / Researcher",
    description:
      "Find talented students, share your research, and build your academic network.",
    icon: (
      <svg
        className="h-8 w-8"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={1.5}
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M19.5 14.25v-2.625a3.375 3.375 0 0 0-3.375-3.375h-1.5A1.125 1.125 0 0 1 13.5 7.125v-1.5a3.375 3.375 0 0 0-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 0 0-9-9Z"
        />
      </svg>
    ),
    href: "/signup/researcher",
  },
];

export function RoleSelector() {
  return (
    <div className="space-y-4">
      {roles.map((role) => (
        <Link
          key={role.id}
          href={role.href}
          className={cn(
            "group flex items-start gap-4 rounded-xl border border-zinc-200 bg-white p-6",
            "transition-all duration-200",
            "hover:border-black hover:shadow-lg",
            "dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-white"
          )}
        >
          <div
            className={cn(
              "flex h-12 w-12 shrink-0 items-center justify-center rounded-lg",
              "bg-zinc-100 text-zinc-600",
              "transition-colors duration-200",
              "group-hover:bg-black group-hover:text-white",
              "dark:bg-zinc-800 dark:text-zinc-400",
              "dark:group-hover:bg-white dark:group-hover:text-black"
            )}
          >
            {role.icon}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              {role.title}
            </h3>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              {role.description}
            </p>
          </div>
          <svg
            className={cn(
              "h-5 w-5 shrink-0 self-center text-zinc-400",
              "transition-all duration-200",
              "group-hover:translate-x-1 group-hover:text-black",
              "dark:group-hover:text-white"
            )}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M9 5l7 7-7 7"
            />
          </svg>
        </Link>
      ))}
    </div>
  );
}
