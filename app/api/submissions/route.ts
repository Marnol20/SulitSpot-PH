import { NextResponse } from "next/server";

interface SubmissionPayload {
  submissionType?: string;
  placeName?: string;
  categorySlug?: string;
  lguSlug?: string;
  details?: string;
  sourceUrl?: string;
  contactEmail?: string;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  run(): Promise<unknown>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as SubmissionPayload;

    const submissionType =
      body.submissionType === "report_issue" ? "report_issue" : "new_place";
    const placeName = (body.placeName ?? "").trim();
    const details = (body.details ?? "").trim();
    const categorySlug = (body.categorySlug ?? "").trim() || null;
    const lguSlug = (body.lguSlug ?? "").trim() || null;
    const sourceUrl = (body.sourceUrl ?? "").trim() || null;
    const contactEmail = (body.contactEmail ?? "").trim() || null;

    if (placeName.length < 2 || details.length < 10) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Please enter a place name and at least a short description (10+ characters).",
        },
        { status: 400 }
      );
    }

    // Attempt to save to Cloudflare D1 when DB binding is configured
    let savedToDatabase = false;
    try {
      const cfWorkers = await import("cloudflare:workers");
      const workerEnv = cfWorkers.env as Record<string, unknown> | undefined;
      const db = workerEnv?.DB as D1Database | undefined;
      if (db && typeof db.prepare === "function") {
        await db
          .prepare(
            `INSERT INTO submissions
              (submission_type, place_name, category_slug, lgu_slug, details, source_url, contact_email, review_status)
             VALUES (?, ?, ?, ?, ?, ?, ?, 'pending')`
          )
          .bind(
            submissionType,
            placeName,
            categorySlug,
            lguSlug,
            details,
            sourceUrl,
            contactEmail
          )
          .run();
        savedToDatabase = true;
      }
    } catch {
      savedToDatabase = false;
    }

    return NextResponse.json({
      ok: true,
      savedToDatabase,
      message: savedToDatabase
        ? "Thank you! Your submission was received and will be reviewed before publishing."
        : "Thank you! Your submission passed validation (preview mode — live saving activates once D1 is bound).",
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Something went wrong. Please try again." },
      { status: 400 }
    );
  }
}
