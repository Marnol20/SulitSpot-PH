import { NextResponse } from "next/server";
import { getAuthD1, requireAdmin } from "@/lib/auth";

interface D1ListResult<T> {
  results: T[];
}

interface D1ExtendedStatement {
  bind(...values: unknown[]): D1ExtendedStatement;
  all<T = Record<string, unknown>>(): Promise<D1ListResult<T>>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
  run(): Promise<unknown>;
}

interface D1ExtendedDatabase {
  prepare(query: string): D1ExtendedStatement;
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

  const db = (await getAuthD1()) as unknown as D1ExtendedDatabase | null;
  if (!db) {
    return NextResponse.json({ ok: true, listings: [], dbConnected: false });
  }

  try {
    const res = await db
      .prepare(
        `SELECT l.id, l.slug, l.title, l.description, l.status, l.verification_status, l.last_verified_at,
                l.price_min_centavos, l.price_max_centavos, l.source_url, l.image_url, l.publish_at,
                c.name AS category_name, loc.name AS lgu_name
         FROM listings l
         LEFT JOIN categories c ON c.id = l.category_id
         LEFT JOIN locations loc ON loc.psgc_code = l.lgu_psgc_code
         ORDER BY l.updated_at DESC
         LIMIT 50`
      )
      .all();

    return NextResponse.json({ ok: true, listings: res.results, dbConnected: true });
  } catch {
    return NextResponse.json({ ok: true, listings: [], dbConnected: false });
  }
}

export async function POST(request: Request) {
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
    const body = (await request.json()) as {
      items?: Array<{
        title?: string;
        categorySlug?: string;
        lguSlug?: string;
        description?: string;
        address?: string;
        priceMinPhp?: number;
        priceMaxPhp?: number;
        sourceUrl?: string;
        imageUrl?: string;
        status?: string;
        publishAt?: string;
      }>;
      title?: string;
      categorySlug?: string;
      lguSlug?: string;
      description?: string;
      address?: string;
      priceMinPhp?: number;
      priceMaxPhp?: number;
      sourceUrl?: string;
      imageUrl?: string;
      status?: string;
      publishAt?: string;
    };

    // Bulk JSON import support (for queuing verified Cebu listings with scheduled publish_at dates)
    if (Array.isArray(body.items)) {
      let importedCount = 0;
      let skippedCount = 0;

      for (const item of body.items.slice(0, 50)) {
        const title = (item.title ?? "").trim();
        const description = (item.description ?? "").trim();
        const categorySlug = (item.categorySlug ?? "").trim();
        const lguSlug = (item.lguSlug ?? "").trim();

        if (title.length < 2 || description.length < 10 || !categorySlug || !lguSlug) {
          skippedCount++;
          continue;
        }

        const catRow = await db
          .prepare("SELECT id FROM categories WHERE slug = ? LIMIT 1")
          .bind(categorySlug)
          .first<{ id: number }>();
        const locRow = await db
          .prepare("SELECT psgc_code FROM locations WHERE slug = ? LIMIT 1")
          .bind(lguSlug)
          .first<{ psgc_code: string }>();

        if (!catRow || !locRow) {
          skippedCount++;
          continue;
        }

        const slug = `${slugify(title)}-${Date.now().toString(36)}-${importedCount}`;
        const priceMinCentavos =
          typeof item.priceMinPhp === "number" && item.priceMinPhp >= 0
            ? Math.round(item.priceMinPhp * 100)
            : null;
        const priceMaxCentavos =
          typeof item.priceMaxPhp === "number" && item.priceMaxPhp >= 0
            ? Math.round(item.priceMaxPhp * 100)
            : null;
        const publishAt =
          typeof item.publishAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(item.publishAt.trim())
            ? item.publishAt.trim()
            : null;
        const status =
          item.status === "published" || item.status === "archived" || item.status === "expired"
            ? item.status
            : "draft";
        const sourceUrl = (item.sourceUrl ?? "").trim() || null;
        const imageUrl = (item.imageUrl ?? "").trim() || null;
        const verificationStatus = sourceUrl ? "verified" : "unverified";
        const lastVerifiedAt = sourceUrl ? new Date().toISOString() : null;

        await db
          .prepare(
            `INSERT INTO listings
              (slug, title, category_id, lgu_psgc_code, description, address, price_min_centavos, price_max_centavos, source_url, image_url, verification_status, last_verified_at, status, publish_at, is_sample)
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
          )
          .bind(
            slug,
            title,
            catRow.id,
            locRow.psgc_code,
            description,
            (item.address ?? "").trim() || null,
            priceMinCentavos,
            priceMaxCentavos,
            sourceUrl,
            imageUrl,
            verificationStatus,
            lastVerifiedAt,
            status,
            publishAt
          )
          .run();

        importedCount++;
      }

      return NextResponse.json({
        ok: true,
        importedCount,
        skippedCount,
        message: `Imported ${importedCount} listings${skippedCount > 0 ? ` (${skippedCount} skipped)` : ""}.`,
      });
    }

    const title = (body.title ?? "").trim();
    const description = (body.description ?? "").trim();
    const categorySlug = (body.categorySlug ?? "").trim();
    const lguSlug = (body.lguSlug ?? "").trim();

    if (title.length < 2 || description.length < 10 || !categorySlug || !lguSlug) {
      return NextResponse.json(
        { ok: false, message: "Title, category, Cebu location, and description are required." },
        { status: 400 }
      );
    }

    const catRow = await db
      .prepare("SELECT id FROM categories WHERE slug = ? LIMIT 1")
      .bind(categorySlug)
      .first<{ id: number }>();

    const locRow = await db
      .prepare("SELECT psgc_code FROM locations WHERE slug = ? LIMIT 1")
      .bind(lguSlug)
      .first<{ psgc_code: string }>();

    if (!catRow || !locRow) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Selected category or location was not found in D1. Make sure migrations and PSA PSGC locations are seeded.",
        },
        { status: 400 }
      );
    }

    const slug = `${slugify(title)}-${Date.now().toString(36)}`;
    const priceMinCentavos =
      typeof body.priceMinPhp === "number" && body.priceMinPhp >= 0
        ? Math.round(body.priceMinPhp * 100)
        : null;
    const priceMaxCentavos =
      typeof body.priceMaxPhp === "number" && body.priceMaxPhp >= 0
        ? Math.round(body.priceMaxPhp * 100)
        : null;
    const status =
      body.status === "published" || body.status === "archived" || body.status === "expired"
        ? body.status
        : "draft";
    const sourceUrl = (body.sourceUrl ?? "").trim() || null;
    const imageUrl = (body.imageUrl ?? "").trim() || null;
    const verificationStatus = sourceUrl ? "verified" : "unverified";
    const lastVerifiedAt = sourceUrl ? new Date().toISOString() : null;
    const publishAt =
      typeof body.publishAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.publishAt.trim())
        ? body.publishAt.trim()
        : null;

    await db
      .prepare(
        `INSERT INTO listings
          (slug, title, category_id, lgu_psgc_code, description, address, price_min_centavos, price_max_centavos, source_url, image_url, verification_status, last_verified_at, status, publish_at, is_sample)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`
      )
      .bind(
        slug,
        title,
        catRow.id,
        locRow.psgc_code,
        description,
        (body.address ?? "").trim() || null,
        priceMinCentavos,
        priceMaxCentavos,
        sourceUrl,
        imageUrl,
        verificationStatus,
        lastVerifiedAt,
        status,
        publishAt
      )
      .run();

    return NextResponse.json({ ok: true, slug });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Failed to create listing." },
      { status: 500 }
    );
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
    const body = (await request.json()) as {
      id?: number;
      status?: string;
      title?: string;
      description?: string;
      priceMinPhp?: number | null;
      priceMaxPhp?: number | null;
      imageUrl?: string | null;
      sourceUrl?: string | null;
      publishAt?: string | null;
    };
    const id = Number(body.id);

    if (!Number.isInteger(id) || id <= 0) {
      return NextResponse.json({ ok: false, message: "Invalid listing ID." }, { status: 400 });
    }

    // Status-only quick update
    if (
      body.status &&
      body.title === undefined &&
      body.description === undefined &&
      body.priceMinPhp === undefined &&
      body.priceMaxPhp === undefined &&
      body.imageUrl === undefined &&
      body.sourceUrl === undefined &&
      body.publishAt === undefined
    ) {
      if (
        body.status !== "draft" &&
        body.status !== "published" &&
        body.status !== "expired" &&
        body.status !== "archived"
      ) {
        return NextResponse.json({ ok: false, message: "Invalid status update." }, { status: 400 });
      }

      await db
        .prepare(
          "UPDATE listings SET status = ?, updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now') WHERE id = ?"
        )
        .bind(body.status, id)
        .run();

      return NextResponse.json({ ok: true });
    }

    // Full inline edit update
    const updates: string[] = [];
    const values: unknown[] = [];

    if (typeof body.title === "string" && body.title.trim().length >= 2) {
      updates.push("title = ?");
      values.push(body.title.trim());
    }
    if (typeof body.description === "string" && body.description.trim().length >= 10) {
      updates.push("description = ?");
      values.push(body.description.trim());
    }
    if (body.priceMinPhp !== undefined) {
      updates.push("price_min_centavos = ?");
      values.push(
        typeof body.priceMinPhp === "number" && body.priceMinPhp >= 0
          ? Math.round(body.priceMinPhp * 100)
          : null
      );
    }
    if (body.priceMaxPhp !== undefined) {
      updates.push("price_max_centavos = ?");
      values.push(
        typeof body.priceMaxPhp === "number" && body.priceMaxPhp >= 0
          ? Math.round(body.priceMaxPhp * 100)
          : null
      );
    }
    if (body.imageUrl !== undefined) {
      updates.push("image_url = ?");
      values.push((body.imageUrl ?? "").trim() || null);
    }
    if (body.sourceUrl !== undefined) {
      const cleanSource = (body.sourceUrl ?? "").trim() || null;
      updates.push("source_url = ?");
      values.push(cleanSource);
      updates.push("verification_status = ?");
      values.push(cleanSource ? "verified" : "unverified");
      updates.push("last_verified_at = ?");
      values.push(cleanSource ? new Date().toISOString() : null);
    }
    if (body.publishAt !== undefined) {
      const cleanDate =
        typeof body.publishAt === "string" && /^\d{4}-\d{2}-\d{2}$/.test(body.publishAt.trim())
          ? body.publishAt.trim()
          : null;
      updates.push("publish_at = ?");
      values.push(cleanDate);
    }

    if (updates.length === 0) {
      return NextResponse.json({ ok: false, message: "No valid fields to update." }, { status: 400 });
    }

    updates.push("updated_at = strftime('%Y-%m-%dT%H:%M:%SZ', 'now')");
    values.push(id);

    await db
      .prepare(`UPDATE listings SET ${updates.join(", ")} WHERE id = ?`)
      .bind(...values)
      .run();

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Failed to update listing." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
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

  const url = new URL(request.url);
  const id = Number(url.searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ ok: false, message: "Valid listing ID is required." }, { status: 400 });
  }

  try {
    await db.prepare("DELETE FROM listings WHERE id = ?").bind(id).run();
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Failed to delete listing." },
      { status: 500 }
    );
  }
}
