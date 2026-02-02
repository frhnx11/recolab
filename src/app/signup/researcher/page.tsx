import { Suspense } from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Spinner } from "@/components/ui/spinner";
import { ResearcherSignupForm } from "@/components/auth/researcher-signup-form";

export const metadata = {
  title: "Researcher Sign Up - Recolab",
  description: "Create your researcher account on Recolab",
};

export default function ResearcherSignupPage() {
  return (
    <Card>
      <CardHeader className="text-center">
        <CardTitle>Join as a Researcher</CardTitle>
        <CardDescription>
          Link your academic profile to import your publications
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
          <ResearcherSignupForm />
        </Suspense>
      </CardContent>
    </Card>
  );
}
