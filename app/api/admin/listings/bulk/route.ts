import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";
import {
  validateBulkRecords,
  type ExistingListingSnapshot,
  type RawBulkRecord,
  type ValidatedBulkRow,
} from "@/lib/bulk-import";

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

/**
 * POST /api/admin/listings/bulk
 * - mode: "validate" -> validates raw records against live D1 for duplicates & Cebu LGU checks
 * - mode: "import"   -> imports selected validated rows with skip/update/create duplicate handling
 */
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
      mode?: "validate" | "import";
      records?: RawBulkRecord[];
      rows?: ValidatedBulkRow[];
    };

    if (body.mode === "validate") {
      const records = Array.isArray(body.records) ? body.records.slice(0, 200) : [];
      const existingRes = await db
        .prepare(
          `SELECT l.id, l.title, l.source_url, loc.slug AS lgu_slug
           FROM listings l
           LEFT JOIN locations loc ON loc.psgc_code = l.lgu_psgc_code
           LIMIT 500`
        )
        .all<ExistingListingSnapshot>();

      const validated = validateBulkRecords(records, existingRes.results);
      return NextResponse.json({ ok: true, rows: validated });
    }

    if (body.mode === "import") {
      const rows = Array.isArray(body.rows) ? body.rows.slice(0, 200) : [];
      let importedCount = 0;
      let updatedCount = 0;
      let skippedCount = 0;
      const failedRows: Array<{ rowIndex: number; title: string; reason: string }> = [];

      for (const row of rows) {
        if (!row.selected || row.errors.length > 0) {
          skippedCount++;
          continue;
        }

        if (row.duplicateMatch && row.resolution === "skip") {
          skippedCount++;
          continue;
        }

        const catRow = await db
          .prepare("SELECT id FROM categories WHERE slug = ? LIMIT 1")
          .bind(row.categorySlug)
          .first<{ id: number }>();

        const locRow = await db
          .prepare("SELECT psgc_code FROM locations WHERE slug = ? LIMIT 1")
          .bind(row.lguSlug)
          .first<{ psgc_code: string }>();

        if (!catRow || !locRow) {
          failedRows.push({
            rowIndex: row.rowIndex,
            title: row.title,
            reason: !catRow
              ? `Category "${row.categorySlug}" not found in D1.`
              : `Cebu location "${row.lguSlug}" is not seeded in D1 yet.`,
          });
          continue;
        }

        const priceMinCentavos =
          typeof row.priceMinPhp === "number" ? Math.round(row.priceMinPhp * 100) : null;
        const priceMaxCentavos =
          typeof row.priceMaxPhp === "number" ? Math.round(row.priceMaxPhp * 100) : null;
        const imageUrl = row.imageUrl.trim() || null;
        const imageSourceUrl = row.imageSourceUrl.trim() || null;
        const imageStatus = imageUrl ? "available" : "needs_image";
        const sourceUrl = row.sourceUrl.trim() || null;
        const verificationStatus = sourceUrl ? "verified" : "unverified";
        const lastVerifiedAt = sourceUrl ? new Date().toISOString() : null;
        const publishAt = row.publishAt.trim() || null;

        if (row.duplicateMatch && row.resolution === "update") {
          await db
            .prepare(
              `UPDATE listings
               SET description = ?,
                   price_min_centavos = COALESCE(?, price_min_centavos),
                   price_max_centavos = COALESCE(?, price_max_centavos),
                   price_basis = COALESCE(?, price_basis),
                   image_url = COALESCE(?, image_url),
                   image_source_url = COALESCE(?, image_source_url),
                   image_status = CASE WHEN COALESCE(?, image_url) IS NOT NULL THEN 'available' ELSE 'needs_image' END,
                   source_url = COALESCE(?, source_url),
                   verification_status = ?,
                   last_verified_at = COALESCE(?, last_verified_at),
                   publish_at = COALESCE(?, publish_at),
                   updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')
               WHERE id = ?`
            )
            .bind(
              row.description,
              priceMinCentavos,
              priceMaxCentavos,
              row.priceBasis || null,
              imageUrl,
              imageSourceUrl,
              imageUrl,
              sourceUrl,
              verificationStatus,
              lastVerifiedAt,
              publishAt,
              row.duplicateMatch.existingId
            )
            .run();
          updatedCount++;
          continue;
        }

        const slug = `${slugify(row.title)}-${Date.now().toString(36)}-${importedCount}`;
        await db
          .prepare(
            `INSERT INTO listings
              (slug, title, category_id, lgu_psgc_code, description, address,
               price_min_centavos, price_max_centavos, price_basis,
               image_url, image_source_url, image_status,
               source_url, verification_status, last_verified_at,
               status, publish_at, is_sample)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'draft', ?, 0)`
          )
          .bind(
            slug,
            row.title,
            catRow.id,
            locRow.psgc_code,
            row.description,
            row.address || null,
            priceMinCentavos,
            priceMaxCentavos,
            row.priceBasis || null,
            imageUrl,
            imageSourceUrl,
            imageStatus,
            sourceUrl,
            verificationStatus,
            lastVerifiedAt,
            publishAt
          )
          .run();
        importedCount++;
      }

      return NextResponse.json({
        ok: true,
        importedCount,
        updatedCount,
        skippedCount,
        failedRows,
        message: `Imported ${importedCount}, updated ${updatedCount}, skipped ${skippedCount}${
          failedRows.length > 0 ? `, ${failedRows.length} failed` : ""
        }.`,
      });
    }

    return NextResponse.json({ ok: false, message: "Invalid bulk mode." }, { status: 400 });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Bulk upload request failed." },
      { status: 500 }
    );
  }
}
