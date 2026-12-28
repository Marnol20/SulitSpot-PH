import Link from "next/link";
import { TIME_PERIODS, type TimePeriodId } from "@/lib/time-discovery";

interface TimeTheme {
  card: string;
  badge: string;
  title: string;
  text: string;
  bullet: string;
  cta: string;
  divider: string;
}

/**
 * Atmospheric day-to-night visual progression across the 5 Asia/Manila time cards:
 * Morning (warm gold dawn) -> Noon (bright ivory) -> Afternoon (soft sea glass) ->
 * Evening (twilight Ocean Teal) -> Late Night & Midnight (deep Ocean Teal night).
 */
const TIME_THEMES: Record<TimePeriodId, TimeTheme> = {
  morning: {
    card: "border-gold/40 bg-gradient-to-b from-gold-soft via-surface to-surface",
    badge: "bg-gold/25 text-ocean",
    title: "text-ocean",
    text: "text-forest-secondary",
    bullet: "bg-gold",
    cta: "text-ocean group-hover:text-coral-text",
    divider: "border-gold/25",
  },
  noon: {
    card: "border-coral-border bg-gradient-to-b from-coral-soft/75 via-surface to-surface",
    badge: "bg-coral-soft text-coral-text",
    title: "text-ocean",
    text: "text-forest-secondary",
    bullet: "bg-coral",
    cta: "text-coral-text group-hover:text-ocean",
    divider: "border-coral-border/70",
  },
  afternoon: {
    card: "border-seaglass-border bg-gradient-to-b from-seaglass-soft via-surface to-surface",
    badge: "bg-seaglass-soft text-seaglass-text",
    title: "text-ocean",
    text: "text-forest-secondary",
    bullet: "bg-seaglass",
    cta: "text-seaglass-text group-hover:text-ocean",
    divider: "border-seaglass-border/80",
  },
  evening: {
    card: "border-ocean-border bg-gradient-to-b from-ocean-soft to-ocean text-cream",
    badge: "bg-white/15 text-gold",
    title: "text-white",
    text: "text-cream/80",
    bullet: "bg-gold",
    cta: "text-gold group-hover:text-white",
    divider: "border-white/15",
  },
  "late-night": {
    card: "border-ocean-border/70 bg-gradient-to-b from-ocean to-ocean-deep text-cream",
    badge: "bg-gold/20 text-gold",
    title: "text-white",
    text: "text-cream/80",
    bullet: "bg-seaglass",
    cta: "text-seaglass group-hover:text-gold",
    divider: "border-white/15",
  },
};

function TimeIcon({ id }: { id: TimePeriodId }) {
  switch (id) {
    case "morning":
      return (
        <svg aria-hidden="true" className="h-5 w-5 text-gold-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v3m6.36 1.64l-2.12 2.12M21 15H3m3.64-7.36l2.12 2.12M7 15a5 5 0 0110 0" />
        </svg>
      );
    case "noon":
      return (
        <svg aria-hidden="true" className="h-5 w-5 text-coral-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9}>
          <circle cx="12" cy="12" r="4" />
          <path strokeLinecap="round" d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32l1.41-1.41" />
        </svg>
      );
    case "afternoon":
      return (
        <svg aria-hidden="true" className="h-5 w-5 text-seaglass-text" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 15a4 4 0 004 4h9a4 4 0 10-.9-7.9A5 5 0 006 11a4 4 0 00-3 4z" />
        </svg>
      );
    case "evening":
      return (
        <svg aria-hidden="true" className="h-5 w-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 10V4m0 0l-2 2m2-2l2 2M5 17h14M7 17a5 5 0 0110 0" />
        </svg>
      );
    case "late-night":
      return (
        <svg aria-hidden="true" className="h-5 w-5 text-gold" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.9}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
        </svg>
      );
  }
}

export function DiscoverByTimeSection() {
  return (
    <section id="discover-by-time" className="border-y border-border-island bg-sand-subtle">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
              Philippine Time (PHT)
            </p>
            <h2 className="mt-1.5 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
              Find Something to Do, Anytime
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-forest-secondary sm:text-base">
              Explore places and activities based on the time of day — from breakfast and
              morning tours to dinner and late-night hangouts.
            </p>
          </div>
          <p className="text-xs text-forest-muted">
            Schedules may vary — always check confirmed opening hours.
          </p>
        </div>

        {/* Mobile: horizontal swipeable snap carousel | Desktop: 5-column atmospheric grid */}
        <div className="no-scrollbar -mx-4 mt-8 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-5">
          {TIME_PERIODS.map((period) => {
            const theme = TIME_THEMES[period.id];
            return (
              <Link
                key={period.id}
                href={`/explore?time=${period.id}`}
                className={`group relative flex h-full w-[76vw] max-w-[260px] shrink-0 snap-start flex-col justify-between rounded-2xl border p-5 shadow-xs transition-all duration-300 hover:-translate-y-1 hover:shadow-lg active:scale-[0.99] motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean sm:w-auto sm:max-w-none ${theme.card}`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-black/5">
                      <TimeIcon id={period.id} />
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold ${theme.badge}`}
                    >
                      {period.timeRange}
                    </span>
                  </div>

                  <h3 className={`mt-4 text-base font-bold ${theme.title}`}>
                    {period.label}
                  </h3>

                  <ul className={`mt-3 space-y-1.5 text-xs ${theme.text}`}>
                    {period.suggestions.map((suggestion) => (
                      <li key={suggestion} className="flex items-center gap-2">
                        <span
                          aria-hidden="true"
                          className={`h-1.5 w-1.5 shrink-0 rounded-full ${theme.bullet}`}
                        />
                        <span>{suggestion}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <p
                  className={`mt-5 flex items-center justify-between border-t pt-3 text-xs font-semibold transition-colors ${theme.divider} ${theme.cta}`}
                >
                  <span>Explore {period.label}</span>
                  <span
                    aria-hidden="true"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                  >
                    &rarr;
                  </span>
                </p>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
