import type { Metadata } from "next";
import Link from "next/link";
import { CEBU_EVENT_CATEGORIES, getManilaDateString } from "@/lib/events-engine";

export const metadata: Metadata = {
  title: "Cebu Events & Festival Calendar — SulitSpot PH",
  description:
    "Discover verified upcoming concerts, festivals, local fiestas, markets, and community events across Cebu.",
};

interface EventRow {
  id: number;
  slug: string;
  title: string;
  category_slug: string;
  description: string;
  organizer: string | null;
  venue: string | null;
  lgu_name: string | null;
  start_date: string;
  end_date: string | null;
  start_time: string | null;
  image_url: string | null;
  source_url: string;
  price_min_centavos: number | null;
  price_max_centavos: number | null;
  is_free: number;
  event_status: string;
  verification_status: string;
}

async function getPublishedCebuEvents(): Promise<EventRow[]> {
  try {
    const cfWorkers = await import("cloudflare:workers");
    const db = (cfWorkers.env as Record<string, unknown> | undefined)?.DB as
      | {
          prepare(sql: string): {
            all<T>(): Promise<{ results: T[] }>;
          };
        }
      | undefined;
    if (!db) return [];

    const res = await db
      .prepare(
        `SELECT e.*, loc.name AS lgu_name
         FROM events e
         LEFT JOIN locations loc ON loc.psgc_code = e.lgu_psgc_code
         WHERE e.verification_status = 'verified'
           AND e.event_status IN ('upcoming', 'ongoing')
         ORDER BY e.start_date ASC
         LIMIT 50`
      )
      .all<EventRow>();
    return res.results;
  } catch {
    return [];
  }
}

export default async function EventsPage() {
  const events = await getPublishedCebuEvents();
  const todayPht = getManilaDateString();

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
            Cebu Events &amp; Festival Calendar · Asia/Manila ({todayPht})
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
            What&apos;s Happening Around Cebu
          </h1>
          <p className="mt-1 text-sm text-forest-secondary">
            Verified concerts, local fiestas, food markets, workshops, and community events
            from official Cebu organizers.
          </p>
        </div>
        <Link
          href="/submit"
          className="btn-press inline-flex w-fit items-center rounded-xl bg-gold px-4 py-2 text-xs font-bold text-ocean hover:bg-gold-hover"
        >
          Submit a Cebu Event
        </Link>
      </div>

      {/* Category Pills */}
      <div className="mt-6 flex flex-wrap gap-2">
        {CEBU_EVENT_CATEGORIES.slice(0, 8).map((cat) => (
          <span
            key={cat.slug}
            className="rounded-full border border-border-island bg-surface px-3 py-1 text-xs font-medium text-ocean"
          >
            {cat.label}
          </span>
        ))}
      </div>

      {events.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-border-island bg-surface p-8 text-center">
          <h2 className="text-base font-bold text-ocean">
            No verified upcoming events published yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-xs leading-relaxed text-forest-secondary">
            SulitSpot PH only publishes events verified from official Cebu organizers,
            LGUs, and venues — we never invent fake event schedules or ticket prices.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <Link
              href="/explore"
              className="btn-press rounded-xl bg-ocean px-4 py-2 text-xs font-semibold text-white hover:bg-ocean-light"
            >
              Explore Cebu Places
            </Link>
            <Link
              href="/submit"
              className="btn-press rounded-xl border border-border-strong bg-cream px-4 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
            >
              Suggest an Event
            </Link>
          </div>
        </div>
      ) : (
        <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {events.map((ev) => (
            <article
              key={ev.id}
              className="flex flex-col overflow-hidden rounded-2xl border border-border-island bg-surface shadow-xs"
            >
              {ev.image_url && (
                <div className="aspect-16/9 w-full overflow-hidden bg-sand">
                  <img
                    src={ev.image_url}
                    alt={ev.title}
                    className="h-full w-full object-cover"
                  />
                </div>
              )}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px]">
                    <span className="rounded-full bg-seaglass-soft px-2.5 py-0.5 font-semibold text-seaglass-text">
                      {ev.start_date}
                      {ev.end_date && ev.end_date !== ev.start_date ? ` – ${ev.end_date}` : ""}
                    </span>
                    <span className="font-semibold text-ocean uppercase">
                      {ev.event_status}
                    </span>
                  </div>
                  <h2 className="mt-2.5 text-base font-bold text-ocean">{ev.title}</h2>
                  <p className="mt-1.5 text-xs leading-relaxed text-forest-secondary">
                    {ev.description}
                  </p>
                </div>

                <div className="mt-4 space-y-1 border-t border-sand pt-3 text-xs text-forest-muted">
                  <p>
                    <strong className="text-ocean">Venue:</strong>{" "}
                    {ev.venue ?? "Venue to be confirmed"} · {ev.lgu_name ?? "Cebu"}
                  </p>
                  <p>
                    <strong className="text-ocean">Admission:</strong>{" "}
                    {ev.is_free === 1
                      ? "Free (confirmed by source)"
                      : typeof ev.price_min_centavos === "number"
                        ? `₱${Math.round(ev.price_min_centavos / 100).toLocaleString("en-PH")}`
                        : "Ticket price not yet listed"}
                  </p>
                  <a
                    href={ev.source_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block pt-1 font-semibold text-seaglass-text hover:underline"
                  >
                    Official Event Source &rarr;
                  </a>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
