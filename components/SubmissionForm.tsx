"use client";

import { useState, type FormEvent } from "react";
import { DISCOVERY_CATEGORIES } from "@/lib/categories";
import { CEBU_LGUS } from "@/lib/cebu-lgus";

export function SubmissionForm() {
  const [submissionType, setSubmissionType] = useState<"new_place" | "report_issue">(
    "new_place"
  );
  const [placeName, setPlaceName] = useState("");
  const [categorySlug, setCategorySlug] = useState("");
  const [lguSlug, setLguSlug] = useState("");
  const [details, setDetails] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFeedback(null);

    try {
      const res = await fetch("/api/submissions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          submissionType,
          placeName,
          categorySlug,
          lguSlug,
          details,
          sourceUrl,
          contactEmail,
        }),
      });
      const data = (await res.json()) as { ok: boolean; message: string };
      if (!res.ok || !data.ok) {
        setFeedback({ type: "error", text: data.message });
      } else {
        setFeedback({ type: "success", text: data.message });
        setPlaceName("");
        setDetails("");
        setSourceUrl("");
      }
    } catch {
      setFeedback({
        type: "error",
        text: "Something went wrong. Please try again.",
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-5 rounded-2xl border border-border-island bg-surface p-6 shadow-xs sm:p-8"
    >
      <div className="grid grid-cols-2 gap-2 rounded-xl border border-border-island bg-cream p-1">
        <button
          type="button"
          onClick={() => setSubmissionType("new_place")}
          className={`rounded-lg py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
            submissionType === "new_place"
              ? "bg-ocean text-white"
              : "text-forest-secondary hover:text-ocean"
          }`}
        >
          Suggest a Spot
        </button>
        <button
          type="button"
          onClick={() => setSubmissionType("report_issue")}
          className={`rounded-lg py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
            submissionType === "report_issue"
              ? "bg-ocean text-white"
              : "text-forest-secondary hover:text-ocean"
          }`}
        >
          Report Incorrect Info
        </button>
      </div>

      <div>
        <label htmlFor="sub-name" className="block text-xs font-semibold text-ocean">
          Place, Activity, or Event Name *
        </label>
        <input
          id="sub-name"
          type="text"
          required
          value={placeName}
          onChange={(e) => setPlaceName(e.target.value)}
          placeholder="e.g., Local seafood spot or island tour provider"
          className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sub-cat" className="block text-xs font-semibold text-ocean">
            Category
          </label>
          <select
            id="sub-cat"
            value={categorySlug}
            onChange={(e) => setCategorySlug(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">Select a category</option>
            {DISCOVERY_CATEGORIES.map((cat) => (
              <option key={cat.slug} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="sub-lgu" className="block text-xs font-semibold text-ocean">
            Cebu City or Town
          </label>
          <select
            id="sub-lgu"
            value={lguSlug}
            onChange={(e) => setLguSlug(e.target.value)}
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          >
            <option value="">Select a Cebu city or town</option>
            {CEBU_LGUS.map((lgu) => (
              <option key={lgu.slug} value={lgu.slug}>
                {lgu.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="sub-details" className="block text-xs font-semibold text-ocean">
          {submissionType === "new_place"
            ? "Details (what makes it worthwhile, price range, address) *"
            : "What needs to be corrected? *"}
        </label>
        <textarea
          id="sub-details"
          rows={4}
          required
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          placeholder="Share helpful details and any official price or schedule info..."
          className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="sub-source" className="block text-xs font-semibold text-ocean">
            Official Page or Source Link (optional)
          </label>
          <input
            id="sub-source"
            type="url"
            value={sourceUrl}
            onChange={(e) => setSourceUrl(e.target.value)}
            placeholder="https://..."
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          />
        </div>
        <div>
          <label htmlFor="sub-email" className="block text-xs font-semibold text-ocean">
            Your Email (optional)
          </label>
          <input
            id="sub-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            placeholder="you@example.com"
            className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
          />
        </div>
      </div>

      {feedback && (
        <div
          role="status"
          className={
            feedback.type === "success"
              ? "rounded-xl border border-seaglass-border bg-seaglass-soft px-4 py-3 text-sm text-seaglass-text"
              : "rounded-xl border border-coral-border bg-coral-soft px-4 py-3 text-sm text-coral-text"
          }
        >
          {feedback.text}
        </div>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="btn-press w-full rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-ocean hover:bg-gold-hover disabled:opacity-70 sm:w-auto"
      >
        {submitting ? "Sending..." : "Send Information"}
      </button>
    </form>
  );
}
