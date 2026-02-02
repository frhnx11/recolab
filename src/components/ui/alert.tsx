import { type HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "error" | "success" | "warning";
}

export function Alert({
  className,
  variant = "default",
  children,
  ...props
}: AlertProps) {
  const variants = {
    default: "bg-zinc-100 text-zinc-900 dark:bg-zinc-800 dark:text-zinc-100",
    error: "bg-red-50 text-red-900 dark:bg-red-950 dark:text-red-100",
    success: "bg-green-50 text-green-900 dark:bg-green-950 dark:text-green-100",
    warning:
      "bg-yellow-50 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-100",
  };

  return (
    <div
      role="alert"
      className={cn(
        "rounded-lg px-4 py-3 text-sm",
        variants[variant],
        className
      )}
      {...props}
    >
      {children}
    </div>
  );
}
