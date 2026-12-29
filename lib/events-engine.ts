/**
 * SulitSpot PH — Automated Cebu Event Discovery & Lifecycle Engine.
 * Pure TypeScript (zero external deps) used by Cloudflare Cron Triggers,
 * Admin Events API, Visitor Events Page, and automated tests.
 */

export type EventLifecycleStatus =
  | "upcoming"
  | "ongoing"
  | "completed"
  | "postponed"
  | "cancelled";

export type EventVerificationStatus =
  | "verified"
  | "pending_review"
  | "unverified"
  | "outdated";

export interface CebuEventRecord {
  id: number;
  slug: string;
  title: string;
  categorySlug: string;
  description: string;
  organizer?: string;
  venue?: string;
  lguName?: string;
  lguSlug?: string;
  address?: string;
  startDate: string; // YYYY-MM-DD (Asia/Manila)
  endDate?: string;
  startTime?: string;
  endTime?: string;
  imageUrl?: string;
  imageSourceUrl?: string;
  imageStatus: "available" | "needs_image";
  sourceUrl: string;
  ticketUrl?: string;
  priceMinPhp?: number;
  priceMaxPhp?: number;
  priceBasis?: string;
  isFree: boolean;
  ageSuitability?: string;
  eventStatus: EventLifecycleStatus;
  verificationStatus: EventVerificationStatus;
  isFeatured: boolean;
  publishAt?: string;
  lastVerifiedAt?: string;
}

export const CEBU_EVENT_CATEGORIES = [
  { slug: "concerts-and-live-music", label: "Concerts & Live Music" },
  { slug: "festivals-and-local-fiestas", label: "Festivals & Local Fiestas" },
  { slug: "food-festivals-and-food-events", label: "Food Festivals & Events" },
  { slug: "cultural-and-heritage-events", label: "Cultural & Heritage Events" },
  { slug: "sports-and-fitness-events", label: "Sports & Fitness Events" },
  { slug: "community-gatherings", label: "Community Gatherings" },
  { slug: "educational-events", label: "Educational Events" },
  { slug: "workshops-and-seminars", label: "Workshops & Seminars" },
  { slug: "university-events", label: "University Events" },
  { slug: "exhibitions-and-art-shows", label: "Exhibitions & Art Shows" },
  { slug: "theater-and-performing-arts", label: "Theater & Performing Arts" },
  { slug: "comedy-and-entertainment", label: "Comedy & Entertainment" },
  { slug: "family-and-childrens-activities", label: "Family & Children's Activities" },
  { slug: "tourism-and-outdoor-events", label: "Tourism & Outdoor Events" },
  { slug: "markets-bazaars-and-pop-ups", label: "Markets, Bazaars & Pop-Ups" },
  { slug: "seasonal-and-holiday-events", label: "Seasonal & Holiday Events" },
  { slug: "technology-and-innovation-events", label: "Technology & Innovation" },
  { slug: "business-and-networking-events", label: "Business & Networking" },
] as const;

export function getManilaDateString(now: Date = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Manila",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

/**
 * Automatically computes event lifecycle status in Asia/Manila while strictly
 * preserving manual `cancelled` or `postponed` overrides.
 */
export function computeEventStatus(params: {
  startDate: string;
  endDate?: string | null;
  currentStatus: EventLifecycleStatus;
  todayPht: string;
}): EventLifecycleStatus {
  const { startDate, endDate, currentStatus, todayPht } = params;
  if (currentStatus === "cancelled" || currentStatus === "postponed") {
    return currentStatus;
  }
  const effectiveEnd = endDate && endDate >= startDate ? endDate : startDate;
  if (todayPht > effectiveEnd) return "completed";
  if (todayPht >= startDate && todayPht <= effectiveEnd) return "ongoing";
  return "upcoming";
}

function normalizeTitle(val: string): string {
  return val.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}

/**
 * Detects duplicate or conflicting-date events before import.
 */
export function detectDuplicateEvent(
  candidate: { title: string; startDate: string; sourceUrl?: string },
  existing: Array<{ id: number; title: string; startDate: string; sourceUrl?: string }>
): { duplicateId: number; conflictType: "exact_duplicate" | "conflicting_date" } | null {
  const norm = normalizeTitle(candidate.title);
  for (const item of existing) {
    const sameTitle = normalizeTitle(item.title) === norm;
    const sameSource =
      Boolean(candidate.sourceUrl) &&
      Boolean(item.sourceUrl) &&
      candidate.sourceUrl?.trim().toLowerCase() === item.sourceUrl?.trim().toLowerCase();

    if (sameTitle || sameSource) {
      if (item.startDate === candidate.startDate) {
        return { duplicateId: item.id, conflictType: "exact_duplicate" };
      }
      return { duplicateId: item.id, conflictType: "conflicting_date" };
    }
  }
  return null;
}

interface EventD1Statement {
  bind(...values: unknown[]): EventD1Statement;
  run(): Promise<unknown>;
}

export interface EventD1 {
  prepare(query: string): EventD1Statement;
}

/**
 * Runs inside the daily 12:05 AM PHT Cloudflare Cron Trigger to:
 * 1. Mark past events as `completed` (preserving `cancelled` / `postponed`).
 * 2. Mark today's active events as `ongoing`.
 */
export async function syncEventLifecycle(
  db: EventD1,
  now: Date = new Date()
): Promise<{ ok: boolean; todayPht: string }> {
  const todayPht = getManilaDateString(now);
  try {
    await db
      .prepare(
        `UPDATE events
         SET event_status = 'completed', updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
         WHERE event_status IN ('upcoming', 'ongoing')
           AND COALESCE(end_date, start_date) < ?`
      )
      .bind(todayPht)
      .run();

    await db
      .prepare(
        `UPDATE events
         SET event_status = 'ongoing', updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
         WHERE event_status = 'upcoming'
           AND start_date <= ?
           AND COALESCE(end_date, start_date) >= ?`
      )
      .bind(todayPht, todayPht)
      .run();

    return { ok: true, todayPht };
  } catch {
    return { ok: false, todayPht };
  }
}
