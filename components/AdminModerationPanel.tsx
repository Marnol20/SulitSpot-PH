"use client";

import { useEffect, useState, type FormEvent } from "react";
import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { CEBU_LGUS } from "@/lib/cebu-lgus";

interface SubmissionItem {
  id: number;
  submission_type: string;
  place_name: string;
  category_slug: string | null;
  lgu_slug: string | null;
  details: string;
  source_url: string | null;
  review_status: string;
  created_at: string;
}

interface AdminListingItem {
  id: number;
  slug: string;
  title: string;
  status: string;
  verification_status: string;
  publish_at?: string | null;
  category_name: string | null;
  lgu_name: string | null;
}

interface RotationRunItem {
  id: number;
  rotation_date: string;
  triggered_by: string;
  status: string;
  selected_count: number;
  error_message: string | null;
  executed_at: string;
}

export function AdminModerationPanel() {
  const [tab, setTab] = useState<"submissions" | "listings" | "rotation">("submissions");
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [listings, setListings] = useState<AdminListingItem[]>([]);
  const [rotationEnabled, setRotationEnabled] = useState(true);
  const [rotationRuns, setRotationRuns] = useState<RotationRunItem[]>([]);
  const [rotationThemeBadge, setRotationThemeBadge] = useState("Daily Picks · Cebu");
  const [rotationMessage, setRotationMessage] = useState<string | null>(null);
  const [runningRotation, setRunningRotation] = useState(false);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);

  // Create listing form state
  const [title, setTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState(DISCOVERY_CATEGORIES[0]?.slug ?? "");
  const [lguSlug, setLguSlug] = useState("cebu-city");
  const [description, setDescription] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploadingImage, setUploadingImage] = useState(false);
  const [publishAt, setPublishAt] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Bulk JSON import state
  const [bulkJson, setBulkJson] = useState("");
  const [bulkMessage, setBulkMessage] = useState<string | null>(null);
  const [importingBulk, setImportingBulk] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const [subRes, listRes, rotRes] = await Promise.all([
        fetch("/api/admin/submissions"),
        fetch("/api/admin/listings"),
        fetch("/api/admin/rotation"),
      ]);
      const subData = (await subRes.json()) as {
        submissions?: SubmissionItem[];
        dbConnected?: boolean;
      };
      const listData = (await listRes.json()) as {
        listings?: AdminListingItem[];
        dbConnected?: boolean;
      };
      const rotData = (await rotRes.json()) as {
        isEnabled?: boolean;
        runs?: RotationRunItem[];
        theme?: { badge?: string };
      };
      setSubmissions(subData.submissions ?? []);
      setListings(listData.listings ?? []);
      setRotationEnabled(rotData.isEnabled ?? true);
      setRotationRuns(rotData.runs ?? []);
      if (rotData.theme?.badge) setRotationThemeBadge(rotData.theme.badge);
      setDbConnected(Boolean(subData.dbConnected || listData.dbConnected));
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function updateSubmission(id: number, reviewStatus: "approved" | "rejected") {
    await fetch("/api/admin/submissions", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, reviewStatus }),
    });
    await loadData();
  }

  async function updateListingStatus(id: number, status: string) {
    await fetch("/api/admin/listings", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id, status }),
    });
    await loadData();
  }

  async function handleRunRotation() {
    setRunningRotation(true);
    setRotationMessage(null);
    try {
      const res = await fetch("/api/admin/rotation", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run" }),
      });
      const data = (await res.json()) as { message?: string };
      setRotationMessage(data.message ?? "Rotation finished.");
      await loadData();
    } finally {
      setRunningRotation(false);
    }
  }

  async function handleToggleRotation() {
    const next = !rotationEnabled;
    const res = await fetch("/api/admin/rotation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action: "toggle", isEnabled: next }),
    });
    const data = (await res.json()) as { ok?: boolean; message?: string };
    if (data.ok) {
      setRotationEnabled(next);
      setRotationMessage(data.message ?? null);
    }
  }

  async function handleImageUpload(file: File) {
    setUploadingImage(true);
    setFormMessage(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { ok: boolean; url?: string; message?: string };
      if (!res.ok || !data.ok || !data.url) {
        setFormMessage(data.message ?? "Image upload failed.");
      } else {
        setImageUrl(data.url);
        setFormMessage("Image uploaded to Cloudflare R2!");
      }
    } finally {
      setUploadingImage(false);
    }
  }

  async function handleCreateListing(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setFormMessage(null);
    try {
      const res = await fetch("/api/admin/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          categorySlug,
          lguSlug,
          description,
          sourceUrl,
          imageUrl: imageUrl || undefined,
          publishAt: publishAt || undefined,
          status: "draft",
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setFormMessage(data.message ?? "Could not create listing.");
      } else {
        setFormMessage(
          publishAt
            ? `Listing queued for automatic publish on ${publishAt} (12:05 AM PHT).`
            : "Listing saved as draft."
        );
        setTitle("");
        setDescription("");
        setSourceUrl("");
        setImageUrl("");
        setPublishAt("");
        await loadData();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleBulkImport() {
    setImportingBulk(true);
    setBulkMessage(null);
    try {
      const parsed = JSON.parse(bulkJson);
      if (!Array.isArray(parsed)) {
        setBulkMessage("Please paste a JSON array of listings.");
        return;
      }
      const res = await fetch("/api/admin/listings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items: parsed }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      setBulkMessage(data.message ?? (data.ok ? "Bulk import complete." : "Bulk import failed."));
      if (data.ok) {
        setBulkJson("");
        await loadData();
      }
    } catch {
      setBulkMessage("Invalid JSON format. Check your brackets and quotes.");
    } finally {
      setImportingBulk(false);
    }
  }

  return (
    <div className="space-y-6">
      {!dbConnected && !loading && (
        <div className="rounded-2xl border border-status-warning-border bg-status-warning-bg px-4 py-3 text-xs text-status-warning">
          <strong>Database Not Bound Yet:</strong> Uncomment your Cloudflare D1{" "}
          <code>DB</code> binding in <code>cloudflare.config.ts</code> and run migrations{" "}
          <code>0001</code>–<code>0005</code> to manage live Cebu submissions and listings.
        </div>
      )}

      {/* Tab Switcher */}
      <div className="flex gap-2 border-b border-border-island pb-3">
        <button
          type="button"
          onClick={() => setTab("submissions")}
          className={`btn-press rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
            tab === "submissions"
              ? "bg-ocean text-white"
              : "border border-border-island bg-surface text-ocean hover:bg-sand-subtle"
          }`}
        >
          Submissions Queue ({submissions.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("listings")}
          className={`btn-press rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
            tab === "listings"
              ? "bg-ocean text-white"
              : "border border-border-island bg-surface text-ocean hover:bg-sand-subtle"
          }`}
        >
          Curated Listings ({listings.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("rotation")}
          className={`btn-press rounded-xl px-4 py-2 text-xs font-semibold sm:text-sm ${
            tab === "rotation"
              ? "bg-ocean text-white"
              : "border border-border-island bg-surface text-ocean hover:bg-sand-subtle"
          }`}
        >
          Daily Rotation
        </button>
      </div>

      {loading ? (
        <p className="text-sm text-forest-secondary">Loading admin records...</p>
      ) : tab === "rotation" ? (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-border-island bg-surface p-5">
            <div>
              <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
                {rotationThemeBadge} · Asia/Manila (PHT)
              </p>
              <h2 className="mt-1 text-base font-bold text-ocean">
                Automated Daily Content Rotation
              </h2>
              <p className="mt-1 text-xs text-forest-secondary">
                Status:{" "}
                <strong className="text-ocean">
                  {rotationEnabled ? "Enabled (12:05 AM PHT)" : "Paused"}
                </strong>
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleToggleRotation}
                className="btn-press rounded-xl border border-border-strong bg-cream px-4 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
              >
                {rotationEnabled ? "Pause Rotation" : "Enable Rotation"}
              </button>
              <button
                type="button"
                disabled={runningRotation}
                onClick={handleRunRotation}
                className="btn-press rounded-xl bg-gold px-4 py-2 text-xs font-bold text-ocean hover:bg-gold-hover disabled:opacity-70"
              >
                {runningRotation ? "Rotating..." : "Run Rotation Now"}
              </button>
            </div>
          </div>

          {rotationMessage && (
            <p className="rounded-xl border border-seaglass-border bg-seaglass-soft px-4 py-2.5 text-xs font-medium text-seaglass-text">
              {rotationMessage}
            </p>
          )}

          <div className="rounded-2xl border border-border-island bg-surface p-5">
            <h3 className="text-sm font-bold text-ocean">Recent Execution History</h3>
            {rotationRuns.length === 0 ? (
              <p className="mt-2 text-xs text-forest-secondary">
                No rotation runs logged yet. Click &ldquo;Run Rotation Now&rdquo; to test.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {rotationRuns.map((run) => (
                  <div
                    key={run.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-cream px-3.5 py-2.5 text-xs"
                  >
                    <div>
                      <span className="font-semibold text-ocean">{run.rotation_date}</span>{" "}
                      <span className="text-forest-muted">({run.triggered_by})</span>
                      {run.error_message && (
                        <p className="mt-0.5 text-[11px] text-forest-secondary">
                          {run.error_message}
                        </p>
                      )}
                    </div>
                    <span className="rounded-full bg-seaglass-soft px-2.5 py-0.5 font-semibold text-seaglass-text">
                      {run.status} · {run.selected_count} selected
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      ) : tab === "submissions" ? (
        submissions.length === 0 ? (
          <div className="rounded-2xl border border-border-island bg-surface p-8 text-center">
            <p className="text-sm font-semibold text-ocean">No submissions yet.</p>
            <p className="mt-1 text-xs text-forest-secondary">
              Community suggestions from <code>/submit</code> will appear here for review.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {submissions.map((sub) => (
              <div
                key={sub.id}
                className="rounded-2xl border border-border-island bg-surface p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <span className="rounded-full bg-coral-soft px-2.5 py-0.5 text-[11px] font-semibold text-coral-text">
                      {sub.submission_type === "report_issue" ? "Issue Report" : "New Place"}
                    </span>
                    <h3 className="mt-2 text-base font-bold text-ocean">
                      {sub.place_name}
                    </h3>
                    <p className="mt-1 text-xs text-forest-secondary">{sub.details}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-sand-subtle px-2.5 py-1 text-[11px] font-semibold text-ocean uppercase">
                      {sub.review_status}
                    </span>
                    <button
                      type="button"
                      onClick={() => updateSubmission(sub.id, "approved")}
                      className="btn-press rounded-lg bg-seaglass-soft px-3 py-1.5 text-xs font-semibold text-seaglass-text hover:bg-seaglass-border/60"
                    >
                      Approve
                    </button>
                    <button
                      type="button"
                      onClick={() => updateSubmission(sub.id, "rejected")}
                      className="btn-press rounded-lg bg-coral-soft px-3 py-1.5 text-xs font-semibold text-coral-text hover:bg-coral-border/60"
                    >
                      Reject
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )
      ) : (
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Create Curated Listing Form */}
          <form
            onSubmit={handleCreateListing}
            className="space-y-4 rounded-2xl border border-border-island bg-surface p-5 lg:col-span-5"
          >
            <h2 className="text-base font-bold text-ocean">Add Curated Listing</h2>
            <div>
              <label htmlFor="adm-title" className="block text-xs font-semibold text-ocean">
                Listing Name *
              </label>
              <input
                id="adm-title"
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="adm-cat" className="block text-xs font-semibold text-ocean">
                  Category
                </label>
                <select
                  id="adm-cat"
                  value={categorySlug}
                  onChange={(e) => setCategorySlug(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest"
                >
                  {DISCOVERY_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.shortName}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="adm-lgu" className="block text-xs font-semibold text-ocean">
                  Cebu City / Town
                </label>
                <select
                  id="adm-lgu"
                  value={lguSlug}
                  onChange={(e) => setLguSlug(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest"
                >
                  {CEBU_LGUS.map((l) => (
                    <option key={l.slug} value={l.slug}>
                      {l.name}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="adm-desc" className="block text-xs font-semibold text-ocean">
                Verified Description *
              </label>
              <textarea
                id="adm-desc"
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="adm-img-url" className="block text-xs font-semibold text-ocean">
                Listing Photo (Paste Image URL or Upload)
              </label>
              <input
                id="adm-img-url"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://... or upload below"
                className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest"
              />
              <div className="mt-2 flex items-center gap-2">
                <label className="btn-press inline-flex cursor-pointer items-center rounded-lg border border-border-strong bg-cream px-3 py-1.5 text-xs font-semibold text-ocean hover:bg-sand-subtle">
                  {uploadingImage ? "Uploading..." : "Upload Image (R2)"}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/avif"
                    disabled={uploadingImage}
                    className="hidden"
                    onChange={(e) => {
                      const file = e.target.files?.[0];
                      if (file) handleImageUpload(file);
                    }}
                  />
                </label>
                {imageUrl && (
                  <button
                    type="button"
                    onClick={() => setImageUrl("")}
                    className="text-xs font-medium text-coral-text hover:underline"
                  >
                    Remove
                  </button>
                )}
              </div>
              {imageUrl && (
                <div className="mt-2 overflow-hidden rounded-xl border border-sand bg-sand-subtle">
                  <img
                    src={imageUrl}
                    alt="Listing preview"
                    className="h-32 w-full object-cover"
                  />
                </div>
              )}
            </div>

            <div>
              <label htmlFor="adm-src" className="block text-xs font-semibold text-ocean">
                Verification Source URL
              </label>
              <input
                id="adm-src"
                type="url"
                value={sourceUrl}
                onChange={(e) => setSourceUrl(e.target.value)}
                placeholder="https://..."
                className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest"
              />
            </div>

            <div>
              <label htmlFor="adm-publish-at" className="block text-xs font-semibold text-ocean">
                Auto-Publish Date (Optional · 12:05 AM PHT)
              </label>
              <input
                id="adm-publish-at"
                type="date"
                value={publishAt}
                onChange={(e) => setPublishAt(e.target.value)}
                className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-sm text-forest"
              />
              <p className="mt-1 text-[11px] text-forest-muted">
                Leave blank to keep as manual draft, or pick a date for the daily Cron Trigger to publish automatically.
              </p>
            </div>

            {formMessage && (
              <p className="text-xs font-medium text-seaglass-text">{formMessage}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-press w-full rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ocean hover:bg-gold-hover disabled:opacity-70"
            >
              {saving ? "Saving..." : publishAt ? "Schedule Listing" : "Save as Draft"}
            </button>

            <details className="rounded-xl border border-sand bg-cream p-3">
              <summary className="cursor-pointer text-xs font-semibold text-ocean">
                Bulk Import Queue (JSON)
              </summary>
              <p className="mt-1.5 text-[11px] text-forest-muted">
                Paste a JSON array with <code>title</code>, <code>categorySlug</code>,{" "}
                <code>lguSlug</code>, <code>description</code>, <code>sourceUrl</code>, and optional{" "}
                <code>publishAt</code> (<code>YYYY-MM-DD</code>).
              </p>
              <textarea
                rows={4}
                value={bulkJson}
                onChange={(e) => setBulkJson(e.target.value)}
                placeholder='[{"title":"...","categorySlug":"food-and-dining","lguSlug":"cebu-city","description":"...","sourceUrl":"https://...","publishAt":"2026-12-30"}]'
                className="mt-2 w-full rounded-lg border border-border-strong bg-surface p-2 font-mono text-[11px] text-forest"
              />
              {bulkMessage && (
                <p className="mt-1.5 text-[11px] font-medium text-seaglass-text">{bulkMessage}</p>
              )}
              <button
                type="button"
                disabled={importingBulk || !bulkJson.trim()}
                onClick={handleBulkImport}
                className="btn-press mt-2 rounded-lg bg-ocean px-3 py-1.5 text-xs font-semibold text-white hover:bg-ocean-light disabled:opacity-60"
              >
                {importingBulk ? "Importing..." : "Import Queued Listings"}
              </button>
            </details>
          </form>

          {/* Existing Listings Table */}
          <div className="space-y-3 lg:col-span-7">
            {listings.length === 0 ? (
              <div className="rounded-2xl border border-border-island bg-surface p-8 text-center">
                <p className="text-sm font-semibold text-ocean">
                  No curated listings in D1 yet.
                </p>
              </div>
            ) : (
              listings.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border-island bg-surface p-4"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-ocean">{item.title}</p>
                      {item.status === "draft" && item.publish_at && (
                        <span className="rounded-full bg-seaglass-soft px-2 py-0.5 text-[10px] font-semibold text-seaglass-text">
                          Auto-publishes {item.publish_at}
                        </span>
                      )}
                    </div>
                    <p className="text-xs text-forest-muted">
                      {item.category_name ?? "Uncategorized"} · {item.lgu_name ?? "Cebu"} ·{" "}
                      {item.verification_status}
                    </p>
                  </div>
                  <select
                    aria-label={`Publication status for ${item.title}`}
                    value={item.status}
                    onChange={(e) => updateListingStatus(item.id, e.target.value)}
                    className="rounded-lg border border-border-strong bg-cream px-2.5 py-1.5 text-xs font-semibold text-ocean"
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="expired">Expired</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
