/**
 * SulitSpot PH — Bulk Upload Parser, Validator, and Duplicate Detector.
 * Pure TypeScript (zero external dependencies) so it runs identically in
 * Cloudflare Workers, Next.js client previews, and Node.js test scripts.
 */

export type PriceBasis =
  | "entrance_fee"
  | "starting_price"
  | "per_person"
  | "package_price"
  | "estimated"
  | "";

export type DuplicateResolution = "skip" | "update" | "create";

export interface RawBulkRecord {
  title?: string;
  categorySlug?: string;
  lguSlug?: string;
  description?: string;
  address?: string;
  priceMinPhp?: number | string | null;
  priceMaxPhp?: number | string | null;
  priceBasis?: string;
  imageUrl?: string;
  imageSourceUrl?: string;
  sourceUrl?: string;
  publishAt?: string;
}

export interface ValidatedBulkRow {
  rowIndex: number;
  title: string;
  categorySlug: string;
  lguSlug: string;
  description: string;
  address: string;
  priceMinPhp: number | null;
  priceMaxPhp: number | null;
  priceBasis: PriceBasis;
  imageUrl: string;
  imageSourceUrl: string;
  imageStatus: "available" | "needs_image";
  sourceUrl: string;
  publishAt: string;
  errors: string[];
  warnings: string[];
  duplicateMatch?: {
    existingId: number;
    existingTitle: string;
    reason: string;
  };
  resolution: DuplicateResolution;
  selected: boolean;
}

export interface ExistingListingSnapshot {
  id: number;
  title: string;
  source_url: string | null;
  lgu_slug: string | null;
}

const VALID_CATEGORY_SLUGS = new Set([
  "food-and-dining",
  "happy-hours-and-nightlife",
  "activities-and-adventures",
  "travel-and-experiences",
  "events-and-entertainment",
  "wellness-and-lifestyle",
  "sports-and-recreation",
  "shopping-and-markets",
  "family-and-pet-friendly",
  "arts-and-culture",
  "price-comparison",
]);

const CATEGORY_ALIASES: Record<string, string> = {
  food: "food-and-dining",
  "food & dining": "food-and-dining",
  "food and dining": "food-and-dining",
  restaurants: "food-and-dining",
  cafes: "food-and-dining",
  nightlife: "happy-hours-and-nightlife",
  "happy hours": "happy-hours-and-nightlife",
  bars: "happy-hours-and-nightlife",
  activities: "activities-and-adventures",
  adventure: "activities-and-adventures",
  adventures: "activities-and-adventures",
  travel: "travel-and-experiences",
  tourism: "travel-and-experiences",
  "tourist attractions": "travel-and-experiences",
  landmarks: "travel-and-experiences",
  events: "events-and-entertainment",
  festivals: "events-and-entertainment",
  wellness: "wellness-and-lifestyle",
  spa: "wellness-and-lifestyle",
  sports: "sports-and-recreation",
  shopping: "shopping-and-markets",
  markets: "shopping-and-markets",
  family: "family-and-pet-friendly",
  kids: "family-and-pet-friendly",
  arts: "arts-and-culture",
  culture: "arts-and-culture",
  deals: "price-comparison",
  discounts: "price-comparison",
};

/**
 * Official 53 Cebu LGU slugs (3 Highly Urbanized Cities + 6 Component Cities + 44 Municipalities).
 */
export const VALID_CEBU_LGU_SLUGS = new Set([
  "cebu-city",
  "mandaue-city",
  "lapu-lapu-city",
  "bogo-city",
  "carcar-city",
  "danao-city",
  "naga-city",
  "talisay-city",
  "toledo-city",
  "alcantara",
  "alcoy",
  "alegria",
  "aloguinsan",
  "argao",
  "asturias",
  "badian",
  "balamban",
  "bantayan",
  "barili",
  "boljoon",
  "borbon",
  "carmen",
  "catmon",
  "compostela",
  "consolacion",
  "cordova",
  "daanbantayan",
  "dalaguete",
  "dumanjug",
  "ginatilan",
  "liloan",
  "madridejos",
  "malabuyoc",
  "medellin",
  "minglanilla",
  "moalboal",
  "oslob",
  "pilar",
  "pinamungajan",
  "poro",
  "ronda",
  "samboan",
  "san-fernando",
  "san-francisco",
  "san-remigio",
  "santa-fe",
  "santander",
  "sibonga",
  "sogod",
  "tabogon",
  "tabuelan",
  "tuburan",
  "tudela",
]);

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

export function normalizeCategorySlug(input: string): string {
  const clean = input.trim().toLowerCase();
  if (VALID_CATEGORY_SLUGS.has(clean)) return clean;
  if (CATEGORY_ALIASES[clean]) return CATEGORY_ALIASES[clean];
  const hyphenated = clean.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  if (VALID_CATEGORY_SLUGS.has(hyphenated)) return hyphenated;
  return "";
}

export function normalizeCebuLguSlug(input: string): string {
  const clean = input
    .trim()
    .toLowerCase()
    .replace(/,?\s*cebu$/i, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  if (VALID_CEBU_LGU_SLUGS.has(clean)) return clean;
  if (VALID_CEBU_LGU_SLUGS.has(`${clean}-city`)) return `${clean}-city`;
  if (clean === "lapulapu" || clean === "lapulapu-city") return "lapu-lapu-city";
  return "";
}

export function isValidHttpOrMediaUrl(url: string): boolean {
  const trimmed = url.trim();
  if (!trimmed) return false;
  if (trimmed.startsWith("/api/media/")) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function parsePhpNumber(value: number | string | null | undefined): number | null | "invalid" {
  if (value === null || value === undefined) return null;
  if (typeof value === "number") {
    return Number.isFinite(value) && value >= 0 ? value : "invalid";
  }
  const stripped = String(value).replace(/[₱,\s]/g, "").trim();
  if (!stripped) return null;
  const num = Number(stripped);
  return Number.isFinite(num) && num >= 0 ? num : "invalid";
}

/**
 * RFC 4180 CSV parser that handles quoted fields, embedded commas, and newlines.
 */
export function parseCsvText(csvText: string): RawBulkRecord[] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentField = "";
  let inQuotes = false;

  for (let i = 0; i < csvText.length; i++) {
    const char = csvText[i];
    const next = csvText[i + 1];

    if (inQuotes) {
      if (char === '"' && next === '"') {
        currentField += '"';
        i++;
      } else if (char === '"') {
        inQuotes = false;
      } else {
        currentField += char;
      }
    } else if (char === '"') {
      inQuotes = true;
    } else if (char === ",") {
      currentRow.push(currentField.trim());
      currentField = "";
    } else if (char === "\r" && next === "\n") {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
      i++;
    } else if (char === "\n") {
      currentRow.push(currentField.trim());
      rows.push(currentRow);
      currentRow = [];
      currentField = "";
    } else {
      currentField += char;
    }
  }

  if (currentField.length > 0 || currentRow.length > 0) {
    currentRow.push(currentField.trim());
    rows.push(currentRow);
  }

  const nonEmptyRows = rows.filter((r) => r.some((cell) => cell.length > 0));
  if (nonEmptyRows.length < 2) return [];

  const headers = nonEmptyRows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]+/g, ""));
  const records: RawBulkRecord[] = [];

  for (let i = 1; i < nonEmptyRows.length; i++) {
    const cols = nonEmptyRows[i];
    const record: RawBulkRecord = {};

    headers.forEach((header, idx) => {
      const val = cols[idx] ?? "";
      if (!val) return;
      if (["name", "title", "listingname", "placename"].includes(header)) {
        record.title = val;
      } else if (["category", "categoryslug", "type"].includes(header)) {
        record.categorySlug = val;
      } else if (["city", "town", "cityortown", "municipality", "location", "lguslug", "lgu"].includes(header)) {
        record.lguSlug = val;
      } else if (["description", "verifieddescription", "summary", "details"].includes(header)) {
        record.description = val;
      } else if (["address", "streetaddress"].includes(header)) {
        record.address = val;
      } else if (["minprice", "minimumprice", "priceminphp", "pricemin"].includes(header)) {
        record.priceMinPhp = val;
      } else if (["maxprice", "maximumprice", "pricemaxphp", "pricemax"].includes(header)) {
        record.priceMaxPhp = val;
      } else if (["pricebasis", "pricingbasis"].includes(header)) {
        record.priceBasis = val;
      } else if (["photo", "image", "imageurl", "listingphoto", "photourl"].includes(header)) {
        record.imageUrl = val;
      } else if (["imagesource", "imagesourceurl", "imagecredit"].includes(header)) {
        record.imageSourceUrl = val;
      } else if (["source", "sourceurl", "website", "verificationsourceurl"].includes(header)) {
        record.sourceUrl = val;
      } else if (["autopublishdate", "publishat", "publishdate", "scheduleddate"].includes(header)) {
        record.publishAt = val;
      }
    });

    records.push(record);
  }

  return records;
}

/**
 * Validates a batch of raw records against SulitSpot PH Cebu-only, pricing,
 * image, and duplicate rules. Never blocks a listing solely for missing images.
 */
export function validateBulkRecords(
  records: RawBulkRecord[],
  existingListings: ExistingListingSnapshot[]
): ValidatedBulkRow[] {
  const existingByNormTitle = new Map<string, ExistingListingSnapshot>();
  const existingBySource = new Map<string, ExistingListingSnapshot>();

  for (const item of existingListings) {
    existingByNormTitle.set(normalizeText(item.title), item);
    if (item.source_url) {
      existingBySource.set(item.source_url.trim().toLowerCase(), item);
    }
  }

  const seenBatchTitles = new Set<string>();

  return records.map((raw, index) => {
    const errors: string[] = [];
    const warnings: string[] = [];

    const title = (raw.title ?? "").trim();
    if (title.length < 2) {
      errors.push("Name is required (at least 2 characters).");
    }

    const categorySlug = normalizeCategorySlug(raw.categorySlug ?? "");
    if (!categorySlug) {
      errors.push(`Invalid or missing category: "${raw.categorySlug ?? ""}".`);
    }

    const lguSlug = normalizeCebuLguSlug(raw.lguSlug ?? "");
    if (!lguSlug) {
      errors.push(
        `Location "${raw.lguSlug ?? ""}" is not a recognized Cebu city or municipality.`
      );
    }

    const description = (raw.description ?? "").trim();
    if (description.length < 10) {
      errors.push("Verified description must be at least 10 characters.");
    }

    // Pricing validation: never invent or treat unknown as free
    const parsedMin = parsePhpNumber(raw.priceMinPhp);
    const parsedMax = parsePhpNumber(raw.priceMaxPhp);
    let priceMinPhp: number | null = null;
    let priceMaxPhp: number | null = null;

    if (parsedMin === "invalid") {
      errors.push("Minimum price must be a valid non-negative number in PHP.");
    } else {
      priceMinPhp = parsedMin;
    }

    if (parsedMax === "invalid") {
      errors.push("Maximum price must be a valid non-negative number in PHP.");
    } else {
      priceMaxPhp = parsedMax;
    }

    if (priceMinPhp !== null && priceMaxPhp === null) {
      priceMaxPhp = priceMinPhp;
    } else if (priceMinPhp === null && priceMaxPhp !== null) {
      priceMinPhp = priceMaxPhp;
    }

    if (priceMinPhp !== null && priceMaxPhp !== null && priceMinPhp > priceMaxPhp) {
      errors.push("Minimum price cannot be greater than maximum price.");
    }

    if (priceMinPhp === null && priceMaxPhp === null) {
      warnings.push("Price missing — flagged for manual review.");
    }

    const validBases: PriceBasis[] = [
      "entrance_fee",
      "starting_price",
      "per_person",
      "package_price",
      "estimated",
    ];
    const rawBasis = (raw.priceBasis ?? "").trim().toLowerCase().replace(/\s+/g, "_") as PriceBasis;
    const priceBasis: PriceBasis = validBases.includes(rawBasis) ? rawBasis : "";

    // Image validation: never reject the listing for missing photo
    let imageUrl = (raw.imageUrl ?? "").trim();
    let imageStatus: "available" | "needs_image" = "needs_image";
    if (imageUrl) {
      if (isValidHttpOrMediaUrl(imageUrl)) {
        imageStatus = "available";
      } else {
        warnings.push("Invalid image URL ignored — marked as needs_image.");
        imageUrl = "";
        imageStatus = "needs_image";
      }
    } else {
      warnings.push("No photo provided — marked as needs_image.");
    }

    const imageSourceUrl = (raw.imageSourceUrl ?? "").trim();
    const sourceUrl = (raw.sourceUrl ?? "").trim();
    if (sourceUrl && !isValidHttpOrMediaUrl(sourceUrl)) {
      errors.push("Source URL must start with http:// or https://.");
    } else if (!sourceUrl) {
      warnings.push("No source URL — will be saved as unverified until reviewed.");
    }

    const publishAt = (raw.publishAt ?? "").trim();
    if (publishAt && !/^\d{4}-\d{2}-\d{2}$/.test(publishAt)) {
      errors.push("Auto-Publish Date must use YYYY-MM-DD format.");
    }

    // Duplicate detection (DB + within batch)
    let duplicateMatch: ValidatedBulkRow["duplicateMatch"];
    const normTitle = normalizeText(title);
    if (normTitle) {
      const dbTitleMatch = existingByNormTitle.get(normTitle);
      const dbSourceMatch = sourceUrl
        ? existingBySource.get(sourceUrl.toLowerCase())
        : undefined;

      if (dbTitleMatch) {
        duplicateMatch = {
          existingId: dbTitleMatch.id,
          existingTitle: dbTitleMatch.title,
          reason: "Matches existing listing name in database",
        };
      } else if (dbSourceMatch) {
        duplicateMatch = {
          existingId: dbSourceMatch.id,
          existingTitle: dbSourceMatch.title,
          reason: "Matches existing listing source URL in database",
        };
      } else if (seenBatchTitles.has(normTitle)) {
        warnings.push("Duplicate name detected inside this upload batch.");
      }
      seenBatchTitles.add(normTitle);
    }

    const resolution: DuplicateResolution = duplicateMatch ? "skip" : "create";

    return {
      rowIndex: index + 1,
      title,
      categorySlug,
      lguSlug,
      description,
      address: (raw.address ?? "").trim(),
      priceMinPhp,
      priceMaxPhp,
      priceBasis,
      imageUrl,
      imageSourceUrl,
      imageStatus,
      sourceUrl,
      publishAt,
      errors,
      warnings,
      duplicateMatch,
      resolution,
      selected: errors.length === 0 && !duplicateMatch,
    };
  });
}

/**
 * Exports rejected/failed rows back to CSV so the admin can fix and re-upload.
 */
export function exportRowsToCsv(rows: ValidatedBulkRow[]): string {
  const headers = [
    "Name",
    "Category",
    "City or Town",
    "Verified Description",
    "Minimum Price",
    "Maximum Price",
    "Price Basis",
    "Listing Photo",
    "Source URL",
    "Auto-Publish Date",
    "Validation Errors",
  ];
  const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const lines = [headers.join(",")];

  for (const r of rows) {
    lines.push(
      [
        escape(r.title),
        escape(r.categorySlug),
        escape(r.lguSlug),
        escape(r.description),
        r.priceMinPhp !== null ? String(r.priceMinPhp) : "",
        r.priceMaxPhp !== null ? String(r.priceMaxPhp) : "",
        escape(r.priceBasis),
        escape(r.imageUrl),
        escape(r.sourceUrl),
        escape(r.publishAt),
        escape(r.errors.join("; ")),
      ].join(",")
    );
  }

  return lines.join("\n");
}
