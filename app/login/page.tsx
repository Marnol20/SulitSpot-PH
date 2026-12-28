import type { Metadata } from "next";
import { LoginForm } from "@/components/LoginForm";

export const metadata: Metadata = {
  title: "Sign In — SulitSpot PH",
  description: "Sign in to manage curated Cebu listings and review community submissions.",
};

export default function LoginPage() {
  return (
    <div className="mx-auto max-w-md px-4 py-14 sm:px-6">
      <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
        Account Access
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
        Sign In to SulitSpot PH
      </h1>
      <p className="mt-2 text-sm text-forest-secondary">
        Administrators can review community submissions and manage verified Cebu listings.
      </p>

      <div className="mt-6">
        <LoginForm />
      </div>
    </div>
  );
}
