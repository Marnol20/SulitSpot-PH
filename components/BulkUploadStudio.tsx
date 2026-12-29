"use client";

import { useState } from "react";
import { DataSourcesPanel } from "@/components/DataSourcesPanel";
import {
  exportRowsToCsv,
  parseCsvText,
  type DuplicateResolution,
  type RawBulkRecord,
  type ValidatedBulkRow,
} from "@/lib/bulk-import";

interface BulkUploadStudioProps {
  onImportComplete: () => Promise<void>;
}

const CSV_TEMPLATE = `Name,Category,City or Town,Verified Description,Minimum Price,Maximum Price,Price Basis,Listing Photo,Source URL,Auto-Publish Date
"Magellan's Cross Pavilion",travel-and-experiences,Cebu City,"Historic landmark pavilion in downtown Cebu City housing the Christian cross planted in 1521.",0,0,entrance_fee,,https://www.cebucity.gov.ph,2026-12-30`;

export function BulkUploadStudio({ onImportComplete }: BulkUploadStudioProps) {
  const [rawInput, setRawInput] = useState("");
  const [rows, setRows] = useState<ValidatedBulkRow[]>([]);
  const [validating, setValidating] = useState(false);
  const [importing, setImporting] = useState(false);
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [failedDetails, setFailedDetails] = useState<
    Array<{ rowIndex: number; title: string; reason: string }>
  >([]);

  function parseInputToRecords(text: string): RawBulkRecord[] {
    const trimmed = text.trim();
    if (!trimmed) return [];
    if (trimmed.startsWith("[")) {
      const parsed = JSON.parse(trimmed);
      return Array.isArray(parsed) ? (parsed as RawBulkRecord[]) : [];
    }
    return parseCsvText(trimmed);
  }

  async function handleValidate(inputText: string = rawInput) {
    setValidating(true);
    setStatusMsg(null);
    setFailedDetails([]);
    try {
      const records = parseInputToRecords(inputText);
      if (records.length === 0) {
        setStatusMsg("No rows found. Upload a .csv file or paste a CSV/JSON list.");
        setRows([]);
        return;
      }

      const res = await fetch("/api/admin/listings/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "validate", records }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        rows?: ValidatedBulkRow[];
        message?: string;
      };
      if (!res.ok || !data.ok || !data.rows) {
        setStatusMsg(data.message ?? "Validation failed.");
        return;
      }
      setRows(data.rows);
      setStatusMsg(`Validated ${data.rows.length} rows against live D1.`);
    } catch {
      setStatusMsg("Could not parse CSV or JSON. Please check formatting.");
    } finally {
      setValidating(false);
    }
  }

  async function handleFileUpload(file: File) {
    const text = await file.text();
    setRawInput(text);
    await handleValidate(text);
  }

  function handleDownloadTemplate() {
    const blob = new Blob([CSV_TEMPLATE], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sulitspot-cebu-bulk-template.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleExportRejected() {
    const rejected = rows.filter((r) => r.errors.length > 0);
    if (rejected.length === 0) return;
    const csv = exportRowsToCsv(rejected);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "sulitspot-rejected-rows.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  function toggleRowSelected(rowIndex: number) {
    setRows((prev) =>
      prev.map((r) => (r.rowIndex === rowIndex ? { ...r, selected: !r.selected } : r))
    );
  }

  function updateRowResolution(rowIndex: number, resolution: DuplicateResolution) {
    setRows((prev) =>
      prev.map((r) =>
        r.rowIndex === rowIndex
          ? { ...r, resolution, selected: resolution !== "skip" && r.errors.length === 0 }
          : r
      )
    );
  }

  async function handleImportSelected() {
    setImporting(true);
    setStatusMsg(null);
    setFailedDetails([]);
    try {
      const res = await fetch("/api/admin/listings/bulk", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: "import", rows }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        failedRows?: Array<{ rowIndex: number; title: string; reason: string }>;
      };
      setStatusMsg(data.message ?? (data.ok ? "Bulk import finished." : "Bulk import failed."));
      setFailedDetails(data.failedRows ?? []);
      if (data.ok) {
        await onImportComplete();
      }
    } finally {
      setImporting(false);
    }
  }

  const readyCount = rows.filter((r) => r.selected && r.errors.length === 0).length;
  const errorCount = rows.filter((r) => r.errors.length > 0).length;
  const duplicateCount = rows.filter((r) => Boolean(r.duplicateMatch)).length;
  const missingPhotoCount = rows.filter((r) => r.imageStatus === "needs_image").length;
  const missingPriceCount = rows.filter(
    (r) => r.priceMinPhp === null && r.priceMaxPhp === null
  ).length;

  return (
    <div className="space-y-5">
      <DataSourcesPanel />

      {/* Upload & Paste Card */}
      <div className="rounded-2xl border border-border-island bg-surface p-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
              Cebu Bulk Import Studio
            </p>
            <h2 className="mt-1 text-lg font-bold text-ocean">
              Upload CSV or Paste JSON Listings
            </h2>
            <p className="mt-1 text-xs text-forest-secondary">
              Automatically maps columns, checks Cebu-only locations, detects duplicates, and flags
              missing photos or prices without blocking valid listings.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={handleDownloadTemplate}
              className="btn-press rounded-xl border border-border-strong bg-cream px-3.5 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
            >
              Download CSV Template
            </button>
            <label className="btn-press inline-flex cursor-pointer items-center rounded-xl bg-ocean px-3.5 py-2 text-xs font-semibold text-white hover:bg-ocean-light">
              Upload .CSV File
              <input
                type="file"
                accept=".csv,text/csv,application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleFileUpload(file);
                }}
              />
            </label>
          </div>
        </div>

        <textarea
          rows={5}
          value={rawInput}
          onChange={(e) => setRawInput(e.target.value)}
          placeholder="Paste CSV (with header row) or JSON array here, then click Validate & Preview..."
          className="mt-4 w-full rounded-xl border border-border-strong bg-cream p-3 font-mono text-xs text-forest"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            disabled={validating || !rawInput.trim()}
            onClick={() => handleValidate()}
            className="btn-press rounded-xl bg-gold px-4 py-2 text-xs font-bold text-ocean hover:bg-gold-hover disabled:opacity-60"
          >
            {validating ? "Validating against D1..." : "Validate & Preview"}
          </button>
          {statusMsg && (
            <p className="text-xs font-medium text-seaglass-text">{statusMsg}</p>
          )}
        </div>
      </div>

      {/* Preview Summary & Table */}
      {rows.length > 0 && (
        <div className="space-y-4 rounded-2xl border border-border-island bg-surface p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-2 text-xs">
              <span className="rounded-full bg-seaglass-soft px-3 py-1 font-semibold text-seaglass-text">
                {readyCount} Ready to Import
              </span>
              <span className="rounded-full bg-coral-soft px-3 py-1 font-semibold text-coral-text">
                {errorCount} Errors
              </span>
              <span className="rounded-full bg-sand-subtle px-3 py-1 font-semibold text-ocean">
                {duplicateCount} Duplicates
              </span>
              <span className="rounded-full bg-sand-subtle px-3 py-1 font-medium text-forest-secondary">
                {missingPhotoCount} Needs Photo · {missingPriceCount} Missing Price
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {errorCount > 0 && (
                <button
                  type="button"
                  onClick={handleExportRejected}
                  className="btn-press rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
                >
                  Export Rejected (.CSV)
                </button>
              )}
              <button
                type="button"
                disabled={importing || readyCount === 0}
                onClick={handleImportSelected}
                className="btn-press rounded-xl bg-gold px-4 py-2 text-xs font-bold text-ocean hover:bg-gold-hover disabled:opacity-60"
              >
                {importing ? "Importing..." : `Import ${readyCount} Selected`}
              </button>
            </div>
          </div>

          {failedDetails.length > 0 && (
            <div className="rounded-xl border border-coral-border bg-coral-soft p-3 text-xs text-coral-text">
              <p className="font-semibold">Some rows failed during database import:</p>
              <ul className="mt-1 list-disc pl-4">
                {failedDetails.map((f) => (
                  <li key={`${f.rowIndex}-${f.title}`}>
                    Row {f.rowIndex} ({f.title}): {f.reason}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[760px] text-left text-xs">
              <thead>
                <tr className="border-b border-sand text-[11px] font-semibold text-forest-muted uppercase">
                  <th className="py-2 pr-2">Import</th>
                  <th className="py-2 pr-3">Listing & Location</th>
                  <th className="py-2 pr-3">Price (PHP)</th>
                  <th className="py-2 pr-3">Photo & Source</th>
                  <th className="py-2 pr-3">Schedule</th>
                  <th className="py-2">Status / Duplicate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand">
                {rows.map((row) => (
                  <tr key={row.rowIndex} className="align-top">
                    <td className="py-3 pr-2">
                      <input
                        type="checkbox"
                        checked={row.selected}
                        disabled={row.errors.length > 0}
                        onChange={() => toggleRowSelected(row.rowIndex)}
                        aria-label={`Select row ${row.rowIndex}`}
                      />
                    </td>
                    <td className="py-3 pr-3">
                      <p className="font-bold text-ocean">{row.title || "(Missing Name)"}</p>
                      <p className="text-[11px] text-forest-muted">
                        {row.categorySlug || "no-category"} · {row.lguSlug || "invalid-location"}
                      </p>
                      {row.errors.length > 0 && (
                        <p className="mt-1 text-[11px] font-medium text-coral-text">
                          {row.errors.join(" ")}
                        </p>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      {row.priceMinPhp !== null ? (
                        <span className="font-semibold text-ocean">
                          ₱{row.priceMinPhp.toLocaleString("en-PH")}
                          {row.priceMaxPhp !== null && row.priceMaxPhp !== row.priceMinPhp
                            ? `–₱${row.priceMaxPhp.toLocaleString("en-PH")}`
                            : ""}
                        </span>
                      ) : (
                        <span className="rounded-full bg-sand-subtle px-2 py-0.5 text-[10px] font-medium text-forest-secondary">
                          Needs Price
                        </span>
                      )}
                    </td>
                    <td className="py-3 pr-3">
                      <div className="flex flex-col gap-1">
                        {row.imageStatus === "available" ? (
                          <span className="text-[11px] font-medium text-seaglass-text">
                            Photo ready
                          </span>
                        ) : (
                          <span className="w-fit rounded-full bg-sand-subtle px-2 py-0.5 text-[10px] font-medium text-forest-secondary">
                            Needs Photo
                          </span>
                        )}
                        {row.sourceUrl ? (
                          <span className="max-w-[160px] truncate text-[10px] text-forest-muted">
                            {row.sourceUrl}
                          </span>
                        ) : (
                          <span className="text-[10px] text-forest-muted">No source URL</span>
                        )}
                      </div>
                    </td>
                    <td className="py-3 pr-3 text-[11px] text-forest-secondary">
                      {row.publishAt || "Manual draft"}
                    </td>
                    <td className="py-3">
                      {row.duplicateMatch ? (
                        <div className="space-y-1">
                          <p className="text-[11px] font-semibold text-status-warning">
                            Duplicate: {row.duplicateMatch.existingTitle}
                          </p>
                          <select
                            aria-label={`Duplicate action for ${row.title}`}
                            value={row.resolution}
                            onChange={(e) =>
                              updateRowResolution(
                                row.rowIndex,
                                e.target.value as DuplicateResolution
                              )
                            }
                            className="rounded-lg border border-border-strong bg-cream px-2 py-1 text-[11px] font-semibold text-ocean"
                          >
                            <option value="skip">Skip</option>
                            <option value="update">Update Existing</option>
                            <option value="create">Import Separate</option>
                          </select>
                        </div>
                      ) : row.errors.length === 0 ? (
                        <span className="rounded-full bg-seaglass-soft px-2 py-0.5 text-[10px] font-semibold text-seaglass-text">
                          Valid
                        </span>
                      ) : (
                        <span className="rounded-full bg-coral-soft px-2 py-0.5 text-[10px] font-semibold text-coral-text">
                          Rejected
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
