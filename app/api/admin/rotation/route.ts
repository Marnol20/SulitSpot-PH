import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";
import {
  getManilaDailyTheme,
  previewDailyRotation,
  runDailyRotation,
  type RotationD1,
} from "@/lib/daily-rotation";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const theme = getManilaDailyTheme();
  const db = (await getAuthD1()) as unknown as RotationD1 | null;
  if (!db) {
    return NextResponse.json({
      ok: true,
      theme,
      isEnabled: true,
      cronSchedule: "5 16 * * * (12:05 AM PHT)",
      runs: [],
      dbConnected: false,
    });
  }

  try {
    const settings = await db
      .prepare("SELECT is_enabled FROM rotation_settings WHERE id = 1")
      .first<{ is_enabled: number }>();

    const runsRes = await db
      .prepare(
        "SELECT id, rotation_date, triggered_by, status, selected_count, error_message, executed_at FROM rotation_runs ORDER BY executed_at DESC LIMIT 15"
      )
      .all();

    return NextResponse.json({
      ok: true,
      theme,
      isEnabled: settings ? settings.is_enabled === 1 : true,
      cronSchedule: "5 16 * * * (12:05 AM PHT)",
      runs: runsRes.results,
      dbConnected: true,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      theme,
      isEnabled: true,
      cronSchedule: "5 16 * * * (12:05 AM PHT)",
      runs: [],
      dbConnected: false,
    });
  }
}

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as RotationD1 | null;
  if (!db) {
    return NextResponse.json(
      { ok: false, message: "Cloudflare D1 is not bound yet." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      action?: string;
      isEnabled?: boolean;
      listingId?: number;
      reason?: string;
    };

    if (body.action === "toggle" && typeof body.isEnabled === "boolean") {
      await db
        .prepare(
          "UPDATE rotation_settings SET is_enabled = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = 1"
        )
        .bind(body.isEnabled ? 1 : 0)
        .run();
      return NextResponse.json({
        ok: true,
        isEnabled: body.isEnabled,
        message: body.isEnabled ? "Daily rotation enabled." : "Daily rotation paused.",
      });
    }

    if (body.action === "preview") {
      const preview = await previewDailyRotation(db);
      return NextResponse.json({
        ok: true,
        ...preview,
        message: `Previewed ${preview.items.length} eligible listings for ${preview.theme.dayName}.`,
      });
    }

    if (body.action === "pin" && typeof body.listingId === "number") {
      const { rotationDate } = getManilaDailyTheme();
      await db
        .prepare(
          `INSERT OR REPLACE INTO daily_featured (rotation_date, section_key, listing_id, position, is_pinned)
           VALUES (?, 'todays_featured', ?, 0, 1)`
        )
        .bind(rotationDate, body.listingId)
        .run();
      return NextResponse.json({ ok: true, message: `Pinned listing #${body.listingId} for today.` });
    }

    if (body.action === "unpin" && typeof body.listingId === "number") {
      const { rotationDate } = getManilaDailyTheme();
      await db
        .prepare(
          "DELETE FROM daily_featured WHERE rotation_date = ? AND section_key = 'todays_featured' AND listing_id = ? AND is_pinned = 1"
        )
        .bind(rotationDate, body.listingId)
        .run();
      return NextResponse.json({ ok: true, message: `Unpinned listing #${body.listingId}.` });
    }

    if (body.action === "exclude" && typeof body.listingId === "number") {
      await db
        .prepare(
          "INSERT OR REPLACE INTO rotation_exclusions (listing_id, reason) VALUES (?, ?)"
        )
        .bind(body.listingId, body.reason ?? "Excluded by admin")
        .run();
      return NextResponse.json({ ok: true, message: `Excluded listing #${body.listingId} from automatic rotation.` });
    }

    if (body.action === "include" && typeof body.listingId === "number") {
      await db
        .prepare("DELETE FROM rotation_exclusions WHERE listing_id = ?")
        .bind(body.listingId)
        .run();
      return NextResponse.json({ ok: true, message: `Re-included listing #${body.listingId} in automatic rotation.` });
    }

    const result = await runDailyRotation(db, "admin");
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Rotation request failed." },
      { status: 500 }
    );
  }
}
