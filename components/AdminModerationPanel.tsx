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
  category_name: string | null;
  lgu_name: string | null;
}

export function AdminModerationPanel() {
  const [tab, setTab] = useState<"submissions" | "listings">("submissions");
  const [submissions, setSubmissions] = useState<SubmissionItem[]>([]);
  const [listings, setListings] = useState<AdminListingItem[]>([]);
  const [dbConnected, setDbConnected] = useState(true);
  const [loading, setLoading] = useState(true);

  // Create listing form state
  const [title, setTitle] = useState("");
  const [categorySlug, setCategorySlug] = useState(DISCOVERY_CATEGORIES[0]?.slug ?? "");
  const [lguSlug, setLguSlug] = useState("cebu-city");
  const [description, setDescription] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [formMessage, setFormMessage] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const [subRes, listRes] = await Promise.all([
        fetch("/api/admin/submissions"),
        fetch("/api/admin/listings"),
      ]);
      const subData = (await subRes.json()) as {
        submissions?: SubmissionItem[];
        dbConnected?: boolean;
      };
      const listData = (await listRes.json()) as {
        listings?: AdminListingItem[];
        dbConnected?: boolean;
      };
      setSubmissions(subData.submissions ?? []);
      setListings(listData.listings ?? []);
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
          status: "draft",
        }),
      });
      const data = (await res.json()) as { ok: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setFormMessage(data.message ?? "Could not create listing.");
      } else {
        setFormMessage("Listing saved as draft.");
        setTitle("");
        setDescription("");
        setSourceUrl("");
        await loadData();
      }
    } finally {
      setSaving(false);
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
      </div>

      {loading ? (
        <p className="text-sm text-forest-secondary">Loading admin records...</p>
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

            {formMessage && (
              <p className="text-xs font-medium text-seaglass-text">{formMessage}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              className="btn-press w-full rounded-xl bg-gold px-4 py-2.5 text-sm font-semibold text-ocean hover:bg-gold-hover disabled:opacity-70"
            >
              {saving ? "Saving..." : "Save as Draft"}
            </button>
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
                    <p className="text-sm font-bold text-ocean">{item.title}</p>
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
