import type { Metadata } from "next";
import { SubmissionForm } from "@/components/SubmissionForm";

export const metadata: Metadata = {
  title: "Suggest a Spot or Report an Issue — SulitSpot PH",
  description:
    "Help keep SulitSpot PH accurate by suggesting a Cebu place, activity, or event, or reporting outdated information.",
};

export default function SubmitPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
        Community Contributions
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
        Suggest a Spot or Report Incorrect Info
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-forest-secondary">
        Every submission is reviewed and verified against reliable sources before it
        appears on SulitSpot PH.
      </p>

      <div className="mt-6">
        <SubmissionForm />
      </div>
    </div>
  );
}
