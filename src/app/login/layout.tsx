import { type ReactNode } from "react";
import Link from "next/link";
import Image from "next/image";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-black">
      <header className="flex h-16 items-center justify-center border-b border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-950">
        <Link href="/" className="flex items-center gap-3">
          <Image
            src="/screen.jpg"
            alt="Recolab"
            width={32}
            height={32}
            className="rounded-lg"
          />
          <span className="text-xl font-bold tracking-tight text-black dark:text-white">
            Recolab
          </span>
        </Link>
      </header>

      <main className="flex flex-1 items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>

      <footer className="flex h-14 items-center justify-center border-t border-zinc-200 bg-white text-sm text-zinc-600 dark:border-zinc-800 dark:bg-zinc-950 dark:text-zinc-400">
        <p>&copy; {new Date().getFullYear()} Recolab. All rights reserved.</p>
      </footer>
    </div>
  );
}
