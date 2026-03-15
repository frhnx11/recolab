import { Suspense } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { StudentSignupForm } from "@/components/auth/student-signup-form";

export const metadata = {
  title: "Student Sign Up - Recolab",
  description: "Create your student account on Recolab",
};

export default function StudentSignupPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>Join as a Student</CardTitle>
        <CardDescription>
          Set up your profile and discover research opportunities
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Suspense
          fallback={
            <div className="flex justify-center py-8">
              <Spinner className="h-6 w-6 text-zinc-400" />
            </div>
          }
        >
          <StudentSignupForm />
        </Suspense>
      </CardContent>
    </Card>
  );
}
