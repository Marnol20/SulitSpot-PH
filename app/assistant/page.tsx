import type { Metadata } from "next";
import { AssistantChat } from "@/components/AssistantChat";

export const metadata: Metadata = {
  title: "Ask SulitSpot AI — Cebu Discovery Assistant",
  description:
    "Ask for Cebu places, activities, and transparent package comparisons grounded strictly in SulitSpot PH listings.",
};

export default function AssistantPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
        AI Discovery Assistant
      </p>
      <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
        Ask SulitSpot PH
      </h1>
      <p className="mt-2 text-sm leading-relaxed text-forest-secondary">
        Tell us what you want to do, where in Cebu you&apos;re going, or your budget —
        every suggestion comes directly from our platform records.
      </p>

      <div className="mt-6">
        <AssistantChat />
      </div>
    </div>
  );
}
