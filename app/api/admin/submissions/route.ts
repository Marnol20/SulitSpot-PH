import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";

interface D1ListResult<T> {
  results: T[];
}

interface D1ExtendedStatement {
  bind(...values: unknown[]): D1ExtendedStatement;
  all<T = Record<string, unknown>>(): Promise<D1ListResult<T>>;
  run(): Promise<unknown>;
}

interface D1ExtendedDatabase {
  prepare(query: string): D1ExtendedStatement;
}

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1ExtendedDatabase | null;
  if (!db) {
    return NextResponse.json({ ok: true, submissions: [], dbConnected: false });
  }

  try {
    const res = await db
      .prepare(
        `SELECT id, submission_type, place_name, category_slug, lgu_slug, details, source_url, contact_email, review_status, created_at
         FROM submissions
         ORDER BY created_at DESC
         LIMIT 50`
      )
      .all();

    return NextResponse.json({ ok: true, submissions: res.results, dbConnected: true });
  } catch {
    return NextResponse.json({ ok: true, submissions: [], dbConnected: false });
  }
}

export async function PATCH(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ ok: false, message: "Unauthorized." }, { status: 401 });
  }

  const db = (await getAuthD1()) as unknown as D1ExtendedDatabase | null;
  if (!db) {
    return NextResponse.json(
      { ok: false, message: "Cloudflare D1 is not bound yet." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as { id?: number; reviewStatus?: string };
    const id = Number(body.id);
    const status = body.reviewStatus;

    if (!Number.isInteger(id) || (status !== "approved" && status !== "rejected" && status !== "pending")) {
      return NextResponse.json({ ok: false, message: "Invalid update payload." }, { status: 400 });
    }

    await db
      .prepare("UPDATE submissions SET review_status = ? WHERE id = ?")
      .bind(status, id)
      .run();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Failed to update submission." },
      { status: 500 }
    );
  }
}
