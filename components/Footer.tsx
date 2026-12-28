import Link from "next/link";

export function Footer() {
  return (
    <footer className="border-t border-ocean-border/60 bg-ocean-deep text-cream/85">
      <div className="mx-auto max-w-6xl px-4 pt-10 pb-10 sm:px-6 md:py-12 lg:px-8">
        {/* Brand + Quick Links on mobile/tablet, clean 3-col grid on desktop */}
        <div className="grid gap-6 divide-y divide-ocean-border/40 md:grid-cols-3 md:gap-8 md:divide-y-0">
          <div className="pb-5 md:pb-0">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/logo.png"
                alt="SulitSpot PH"
                className="h-8 w-8 rounded-lg object-contain"
              />
              <p className="text-base font-bold text-white">
                SulitSpot <span className="text-gold">PH</span>
              </p>
            </div>
            <p className="mt-2.5 max-w-xs text-sm leading-relaxed text-cream/75">
              Helping Filipinos discover great places, activities, local events, and fair
              prices — starting in Cebu.
            </p>
            <div className="mt-4 flex flex-wrap gap-3 text-xs font-semibold text-gold md:hidden">
              <Link href="/explore" className="hover:underline">
                Explore
              </Link>
              <Link href="/#categories" className="hover:underline">
                Categories
              </Link>
              <Link href="/#discover-by-time" className="hover:underline">
                Anytime
              </Link>
              <Link href="/#coverage" className="hover:underline">
                Destinations
              </Link>
            </div>
          </div>

          <div className="hidden pt-5 pb-5 md:block md:py-0">
            <h2 className="text-sm font-semibold text-white">
              Where We Cover
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-cream/75">
              Starting with all 53 Cebu cities and towns (3 highly urbanized cities, 6
              component cities, and 44 municipalities) before expanding nationwide.
            </p>
          </div>

          <div className="hidden pt-5 md:block md:pt-0">
            <h2 className="text-sm font-semibold text-white">
              Honest Information
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-cream/75">
              We check sources before publishing and clearly label any sample previews or
              unconfirmed details.
            </p>
          </div>
        </div>

        <div className="mt-7 flex flex-col gap-2 border-t border-ocean-border/50 pt-5 text-xs text-seaglass sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} SulitSpot PH. All rights reserved.</p>
          <div className="flex flex-wrap items-center gap-4">
            <Link href="/about" className="hover:text-white">
              About
            </Link>
            <Link href="/privacy" className="hover:text-white">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-white">
              Terms
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
