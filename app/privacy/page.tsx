import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy — SulitSpot PH",
  description:
    "How SulitSpot PH handles your location, saved spots, and community submissions.",
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
        Legal &amp; Trust
      </p>
      <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ocean">
        Privacy Policy
      </h1>
      <p className="mt-2 text-xs text-forest-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-forest-secondary">
        <section>
          <h2 className="text-base font-bold text-ocean">1. Location Access (GPS)</h2>
          <p className="mt-1.5">
            SulitSpot PH only requests your browser location when you explicitly tap{" "}
            <strong>Use My Current Location</strong>. We use your coordinates only to
            center the map and find nearby places during your active session. We do not
            track you in the background or sell location data.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ocean">2. Saved Spots</h2>
          <p className="mt-1.5">
            Bookmarks you save using <strong>Save Spot</strong> are stored locally in your
            browser&apos;s storage unless you sign in to an account.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ocean">3. Community Submissions</h2>
          <p className="mt-1.5">
            When you submit a place suggestion or report incorrect information through{" "}
            <code>/submit</code>, we store only the details you provide so our team can
            review and verify the listing. Providing your email address is optional.
          </p>
        </section>
      </div>
    </div>
  );
}
