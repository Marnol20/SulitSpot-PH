import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";
import {
  computeEventStatus,
  detectDuplicateEvent,
  getManilaDateString,
  type EventLifecycleStatus,
  type EventVerificationStatus,
} from "@/lib/events-engine";

interface D1ListResult<T> {
  results: T[];
}

interface D1Statement {
  bind(...values: unknown[]): D1Statement;
  all<T = Record<string, unknown>>(): Promise<D1ListResult<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  if (!db) {
    return NextResponse.json({ ok: true, events: [], sources: [], dbConnected: false });
  }

  try {
    const [eventsRes, sourcesRes] = await Promise.all([
      db
        .prepare(
          `SELECT e.*, loc.name AS lgu_name, loc.slug AS lgu_slug
           FROM events e
           LEFT JOIN locations loc ON loc.psgc_code = e.lgu_psgc_code
           ORDER BY e.start_date ASC
           LIMIT 100`
        )
        .all(),
      db.prepare("SELECT * FROM event_sources ORDER BY id ASC").all(),
    ]);

    return NextResponse.json({
      ok: true,
      events: eventsRes.results,
      sources: sourcesRes.results,
      dbConnected: true,
    });
  } catch {
    return NextResponse.json({ ok: true, events: [], sources: [], dbConnected: false });
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  if (!db) {
    return NextResponse.json(
      { ok: false, message: "Cloudflare D1 is not bound yet." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      title?: string;
      categorySlug?: string;
      description?: string;
      organizer?: string;
      venue?: string;
      lguSlug?: string;
      startDate?: string;
      endDate?: string;
      startTime?: string;
      endTime?: string;
      imageUrl?: string;
      sourceUrl?: string;
      ticketUrl?: string;
      priceMinPhp?: number;
      priceMaxPhp?: number;
      isFree?: boolean;
      verificationStatus?: EventVerificationStatus;
    };

    const title = (body.title ?? "").trim();
    const description = (body.description ?? "").trim();
    const categorySlug = (body.categorySlug ?? "").trim();
    const startDate = (body.startDate ?? "").trim();
    const sourceUrl = (body.sourceUrl ?? "").trim();

    if (title.length < 2 || description.length < 10 || !categorySlug || !startDate || !sourceUrl) {
      return NextResponse.json(
        {
          ok: false,
          message: "Title, category, description, start date (YYYY-MM-DD), and source URL are required.",
        },
        { status: 400 }
      );
    }

    const existingRes = await db
      .prepare("SELECT id, title, start_date AS startDate, source_url AS sourceUrl FROM events LIMIT 200")
      .all<{ id: number; title: string; startDate: string; sourceUrl: string }>();

    const dup = detectDuplicateEvent({ title, startDate, sourceUrl }, existingRes.results);
    if (dup) {
      return NextResponse.json(
        {
          ok: false,
          duplicate: dup,
          message:
            dup.conflictType === "exact_duplicate"
              ? "This event already exists in the database."
              : "An event with this name/source exists with a conflicting date — please review manually.",
        },
        { status: 409 }
      );
    }

    let lguPsgc: string | null = null;
    if (body.lguSlug) {
      const loc = await db
        .prepare("SELECT psgc_code FROM locations WHERE slug = ? LIMIT 1")
        .bind(body.lguSlug)
        .first<{ psgc_code: string }>();
      lguPsgc = loc?.psgc_code ?? null;
    }

    const todayPht = getManilaDateString();
    const eventStatus = computeEventStatus({
      startDate,
      endDate: body.endDate || null,
      currentStatus: "upcoming",
      todayPht,
    });
    const verificationStatus: EventVerificationStatus = body.verificationStatus ?? "pending_review";
    const imageUrl = (body.imageUrl ?? "").trim() || null;
    const slug = `${slugify(title)}-${Date.now().toString(36)}`;

    await db
      .prepare(
        `INSERT INTO events
          (slug, title, category_slug, description, organizer, venue, lgu_psgc_code,
           start_date, end_date, start_time, end_time, image_url, image_status,
           source_url, ticket_url, price_min_centavos, price_max_centavos, is_free,
           event_status, verification_status, last_verified_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .bind(
        slug,
        title,
        categorySlug,
        description,
        body.organizer?.trim() || null,
        body.venue?.trim() || null,
        lguPsgc,
        startDate,
        body.endDate?.trim() || null,
        body.startTime?.trim() || null,
        body.endTime?.trim() || null,
        imageUrl,
        imageUrl ? "available" : "needs_image",
        sourceUrl,
        body.ticketUrl?.trim() || null,
        typeof body.priceMinPhp === "number" ? Math.round(body.priceMinPhp * 100) : null,
        typeof body.priceMaxPhp === "number" ? Math.round(body.priceMaxPhp * 100) : null,
        body.isFree ? 1 : 0,
        eventStatus,
        verificationStatus,
        verificationStatus === "verified" ? new Date().toISOString() : null
      )
      .run();

    return NextResponse.json({ ok: true, slug, message: "Event saved." });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Failed to save event." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  if (!db) {
    return NextResponse.json({ ok: false, message: "D1 not bound." }, { status: 503 });
  }

  const body = (await request.json()) as {
    id?: number;
    eventStatus?: EventLifecycleStatus;
    verificationStatus?: EventVerificationStatus;
  };
  const id = Number(body.id);
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, message: "Invalid event ID." }, { status: 400 });
  }

  if (body.eventStatus) {
    await db
      .prepare(
        "UPDATE events SET event_status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?"
      )
      .bind(body.eventStatus, id)
      .run();
  }
  if (body.verificationStatus) {
    await db
      .prepare(
        "UPDATE events SET verification_status = ?, last_verified_at = CASE WHEN ? = 'verified' THEN strftime('%Y-%m-%dT%H:%M:%SZ', 'now') ELSE last_verified_at END, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?"
      )
      .bind(body.verificationStatus, body.verificationStatus, id)
      .run();
  }

  return NextResponse.json({ ok: true });
}
