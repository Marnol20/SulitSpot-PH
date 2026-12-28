import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Use — SulitSpot PH",
  description:
    "Terms of Use for browsing listings, price comparisons, and submitting places on SulitSpot PH.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
        Legal &amp; Trust
      </p>
      <h1 className="mt-1.5 text-3xl font-bold tracking-tight text-ocean">
        Terms of Use
      </h1>
      <p className="mt-2 text-xs text-forest-muted">Last updated: December 2026</p>

      <div className="mt-8 space-y-6 text-sm leading-relaxed text-forest-secondary">
        <section>
          <h2 className="text-base font-bold text-ocean">1. Information Accuracy</h2>
          <p className="mt-1.5">
            SulitSpot PH strives to share accurate, verified information about places,
            activities, events, and package prices. Because businesses and organizers may
            change prices or schedules without notice, please confirm final rates and
            availability directly with the provider before booking.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ocean">2. Sample Previews</h2>
          <p className="mt-1.5">
            Any listing clearly labeled as a <strong>Sample</strong> or{" "}
            <strong>Preview</strong> is shown solely to demonstrate platform layout and
            does not represent a real business or offer.
          </p>
        </section>

        <section>
          <h2 className="text-base font-bold text-ocean">3. Community Contributions</h2>
          <p className="mt-1.5">
            By submitting a place suggestion or correction, you confirm that the
            information is truthful to the best of your knowledge and does not violate
            third-party rights.
          </p>
        </section>
      </div>
    </div>
  );
}
