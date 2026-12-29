import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";
import {
  getManilaDailyTheme,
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
        "SELECT id, rotation_date, triggered_by, status, selected_count, error_message, executed_at FROM rotation_runs ORDER BY executed_at DESC LIMIT 10"
      )
      .all();

    return NextResponse.json({
      ok: true,
      theme,
      isEnabled: settings ? settings.is_enabled === 1 : true,
      runs: runsRes.results,
      dbConnected: true,
    });
  } catch {
    return NextResponse.json({
      ok: true,
      theme,
      isEnabled: true,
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
    const body = (await request.json()) as { action?: string; isEnabled?: boolean };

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

    const result = await runDailyRotation(db, "admin");
    return NextResponse.json(result, { status: result.ok ? 200 : 500 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Rotation request failed." },
      { status: 500 }
    );
  }
}
