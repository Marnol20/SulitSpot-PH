import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";
import { buildSmartTasks, type AdminSnapshot } from "@/lib/admin-intelligence";

interface D1Statement {
  first<T = Record<string, unknown>>(): Promise<T | null>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
}

interface D1Database {
  prepare(query: string): D1Statement;
}

async function safeCount(db: D1Database, sql: string): Promise<number> {
  try {
    const row = await db.prepare(sql).first<{ c: number }>();
    return Number(row?.c ?? 0);
  } catch {
    return 0;
  }
}

async function checkR2Connected(): Promise<boolean> {
  try {
    const cfWorkers = await import("cloudflare:workers");
    const env = cfWorkers.env as Record<string, unknown> | undefined;
    return Boolean(env?.MEDIA_BUCKET);
  } catch {
    return false;
  }
}

/**
 * GET /api/admin/overview
 * Returns real-time D1 metrics, prioritized Smart Tasks, Automation status,
 * System Health (Worker, D1, R2, Cron), and recent Audit Logs.
 */
export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  const r2Connected = await checkR2Connected();

  if (!db) {
    const emptySnapshot: AdminSnapshot = {
      totalListings: 0,
      publishedListings: 0,
      draftListings: 0,
      scheduledListings: 0,
      unverifiedListings: 0,
      missingPhotoListings: 0,
      missingPriceListings: 0,
      pendingSubmissions: 0,
      pendingEvents: 0,
      upcomingEvents: 0,
      pendingRoutes: 0,
      recentFailedRuns: 0,
    };
    return NextResponse.json({
      ok: true,
      snapshot: emptySnapshot,
      tasks: [],
      health: {
        worker: "online",
        d1Connected: false,
        r2Connected,
        cronSchedule: "5 16 * * * (12:05 AM PHT)",
      },
      auditLogs: [],
    });
  }

  const [
    totalListings,
    publishedListings,
    draftListings,
    scheduledListings,
    unverifiedListings,
    missingPhotoListings,
    missingPriceListings,
    pendingSubmissions,
    pendingEvents,
    upcomingEvents,
    pendingRoutes,
    recentFailedRuns,
  ] = await Promise.all([
    safeCount(db, "SELECT COUNT(*) AS c FROM listings"),
    safeCount(db, "SELECT COUNT(*) AS c FROM listings WHERE status = 'published'"),
    safeCount(db, "SELECT COUNT(*) AS c FROM listings WHERE status = 'draft'"),
    safeCount(
      db,
      "SELECT COUNT(*) AS c FROM listings WHERE status = 'draft' AND publish_at IS NOT NULL AND trim(publish_at) != ''"
    ),
    safeCount(db, "SELECT COUNT(*) AS c FROM listings WHERE verification_status != 'verified'"),
    safeCount(
      db,
      "SELECT COUNT(*) AS c FROM listings WHERE image_url IS NULL OR trim(image_url) = ''"
    ),
    safeCount(
      db,
      "SELECT COUNT(*) AS c FROM listings WHERE price_min_centavos IS NULL AND price_max_centavos IS NULL"
    ),
    safeCount(db, "SELECT COUNT(*) AS c FROM submissions WHERE review_status = 'pending'"),
    safeCount(db, "SELECT COUNT(*) AS c FROM events WHERE verification_status = 'pending_review'"),
    safeCount(
      db,
      "SELECT COUNT(*) AS c FROM events WHERE event_status IN ('upcoming', 'ongoing')"
    ),
    safeCount(
      db,
      "SELECT COUNT(*) AS c FROM transportation_routes WHERE verification_status = 'pending_verification'"
    ),
    safeCount(
      db,
      "SELECT COUNT(*) AS c FROM (SELECT status FROM rotation_runs ORDER BY executed_at DESC LIMIT 5) WHERE status = 'failed'"
    ),
  ]);

  const snapshot: AdminSnapshot = {
    totalListings,
    publishedListings,
    draftListings,
    scheduledListings,
    unverifiedListings,
    missingPhotoListings,
    missingPriceListings,
    pendingSubmissions,
    pendingEvents,
    upcomingEvents,
    pendingRoutes,
    recentFailedRuns,
  };

  const tasks = buildSmartTasks(snapshot);

  let auditLogs: Array<Record<string, unknown>> = [];
  try {
    const logsRes = await db
      .prepare("SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 10")
      .all();
    auditLogs = logsRes.results;
  } catch {
    auditLogs = [];
  }

  return NextResponse.json({
    ok: true,
    snapshot,
    tasks,
    health: {
      worker: "online",
      d1Connected: true,
      r2Connected,
      cronSchedule: "5 16 * * * (12:05 AM PHT)",
    },
    auditLogs,
  });
}
