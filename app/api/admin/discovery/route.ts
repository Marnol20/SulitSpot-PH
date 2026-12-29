import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";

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

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1Database | null;
  if (!db) {
    return NextResponse.json({
      ok: true,
      sources: [],
      logs: [],
      records: [],
      dbConnected: false,
    });
  }

  try {
    const [sourcesRes, logsRes, recordsRes] = await Promise.all([
      db.prepare("SELECT * FROM discovery_sources ORDER BY dataset_category ASC, id ASC").all(),
      db.prepare("SELECT * FROM discovery_job_logs ORDER BY executed_at DESC LIMIT 15").all(),
      db
        .prepare("SELECT * FROM discovered_records ORDER BY discovered_at DESC LIMIT 50")
        .all(),
    ]);

    return NextResponse.json({
      ok: true,
      sources: sourcesRes.results,
      logs: logsRes.results,
      records: recordsRes.results,
      dbConnected: true,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      sources: [],
      logs: [],
      records: [],
      dbConnected: false,
    });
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
      action?: "toggle_source" | "run_discovery";
      sourceId?: number;
      isActive?: boolean;
      datasetCategory?: "geographic" | "listings" | "events" | "routes";
    };

    if (body.action === "toggle_source" && typeof body.sourceId === "number") {
      await db
        .prepare("UPDATE discovery_sources SET is_active = ? WHERE id = ?")
        .bind(body.isActive ? 1 : 0, body.sourceId)
        .run();
      return NextResponse.json({ ok: true });
    }

    if (body.action === "run_discovery") {
      const category = body.datasetCategory ?? "listings";
      const activeSourcesRes = await db
        .prepare(
          "SELECT id, name, source_url FROM discovery_sources WHERE dataset_category = ? AND is_active = 1"
        )
        .bind(category)
        .all<{ id: number; name: string; source_url: string }>();

      const sources = activeSourcesRes.results;
      if (sources.length === 0) {
        await db
          .prepare(
            "INSERT INTO discovery_job_logs (dataset_category, triggered_by, status, error_message) VALUES (?, 'admin', 'skipped', 'No active data sources for this dataset')"
          )
          .bind(category)
          .run();
        return NextResponse.json({
          ok: true,
          message: `No active data sources configured for "${category}".`,
        });
      }

      // Polite reachability check on registered official sources (never scrapes or bypasses controls)
      let reachableCount = 0;
      for (const src of sources) {
        try {
          const check = await fetch(src.source_url, { method: "HEAD" });
          if (check.ok || check.status < 500) {
            reachableCount++;
            await db
              .prepare(
                "UPDATE discovery_sources SET last_collected_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now'), last_error = NULL WHERE id = ?"
              )
              .bind(src.id)
              .run();
          } else {
            await db
              .prepare("UPDATE discovery_sources SET last_error = ? WHERE id = ?")
              .bind(`HTTP ${check.status}`, src.id)
              .run();
          }
        } catch {
          await db
            .prepare("UPDATE discovery_sources SET last_error = ? WHERE id = ?")
            .bind("Source unreachable from Worker", src.id)
            .run();
        }
      }

      await db
        .prepare(
          `INSERT INTO discovery_job_logs
            (dataset_category, triggered_by, status, discovered_count, duplicate_count, rejected_count, error_message)
           VALUES (?, 'admin', 'success', 0, 0, 0, ?)`
        )
        .bind(
          category,
          `Checked ${sources.length} official ${category} source(s) (${reachableCount} reachable). Use CSV/JSON import or authorized API feeds to stage new records.`
        )
        .run();

      return NextResponse.json({
        ok: true,
        message: `Checked ${sources.length} official ${category} source(s) (${reachableCount} reachable). Logged to Discovery History.`,
      });
    }

    return NextResponse.json({ ok: false, message: "Invalid discovery action." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Discovery request failed." },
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
    reviewStatus?: "approved" | "rejected" | "skipped";
  };
  const id = Number(body.id);
  if (!Number.isInteger(id) || id <= 0 || !body.reviewStatus) {
    return NextResponse.json({ ok: false, message: "Invalid update." }, { status: 400 });
  }

  await db
    .prepare("UPDATE discovered_records SET review_status = ? WHERE id = ?")
    .bind(body.reviewStatus, id)
    .run();

  return NextResponse.json({ ok: true });
}
