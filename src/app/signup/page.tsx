import Link from "next/link";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { RoleSelector } from "@/components/auth/role-selector";

export const metadata = {
  title: "Sign Up - Recolab",
  description: "Create your Recolab account",
};

export default function SignupPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>Join Recolab</CardTitle>
        <CardDescription>Choose how you want to use Recolab</CardDescription>
      </CardHeader>
      <CardContent>
        <RoleSelector />
        <div className="mt-8 border-t border-zinc-200 pt-6 dark:border-zinc-800">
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
      </CardContent>
    </Card>
  );
}
