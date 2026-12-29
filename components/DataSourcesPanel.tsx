"use client";

import { useEffect, useState } from "react";

interface DiscoverySource {
  id: number;
  name: string;
  source_url: string;
  source_type: string;
  dataset_category: "geographic" | "listings" | "events" | "routes";
  collection_method: string;
  update_frequency: string;
  is_active: number;
  last_collected_at: string | null;
  last_error: string | null;
}

interface DiscoveryLog {
  id: number;
  dataset_category: string;
  status: string;
  discovered_count: number;
  duplicate_count: number;
  rejected_count: number;
  error_message: string | null;
  executed_at: string;
}

export function DataSourcesPanel() {
  const [datasetCategory, setDatasetCategory] = useState<
    "listings" | "events" | "routes" | "geographic"
  >("listings");
  const [sources, setSources] = useState<DiscoverySource[]>([]);
  const [logs, setLogs] = useState<DiscoveryLog[]>([]);
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function loadDiscovery() {
    const res = await fetch("/api/admin/discovery");
    const data = (await res.json()) as {
      ok: boolean;
      sources?: DiscoverySource[];
      logs?: DiscoveryLog[];
    };
    if (data.ok) {
      setSources(data.sources ?? []);
      setLogs(data.logs ?? []);
    }
  }

  useEffect(() => {
    void loadDiscovery();
  }, []);

  async function handleRunDiscovery() {
    setRunning(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/discovery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "run_discovery", datasetCategory }),
      });
      const data = (await res.json()) as { message?: string };
      setMessage(data.message ?? "Discovery run complete.");
      await loadDiscovery();
    } finally {
      setRunning(false);
    }
  }

  async function handleToggleSource(src: DiscoverySource) {
    await fetch("/api/admin/discovery", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "toggle_source",
        sourceId: src.id,
        isActive: src.is_active !== 1,
      }),
    });
    await loadDiscovery();
  }

  const filteredSources = sources.filter((s) => s.dataset_category === datasetCategory);

  return (
    <div className="space-y-4 rounded-2xl border border-border-island bg-surface p-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
            Data Sources &amp; Automated Discovery
          </p>
          <h2 className="mt-1 text-lg font-bold text-ocean">
            Official Cebu Data Sources
          </h2>
          <p className="mt-1 text-xs text-forest-secondary">
            Manage registered Cebu sources (PSA PSGC, Cebu Tourism, Sinulog, LTFRB LPTRP) and run
            source checks without bypassing site permissions.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Select dataset type"
            value={datasetCategory}
            onChange={(e) =>
              setDatasetCategory(
                e.target.value as "listings" | "events" | "routes" | "geographic"
              )
            }
            className="rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs font-semibold text-ocean"
          >
            <option value="listings">Cebu Listings</option>
            <option value="events">Cebu Events</option>
            <option value="routes">Transportation Routes</option>
            <option value="geographic">Geographic Locations</option>
          </select>
          <button
            type="button"
            disabled={running}
            onClick={handleRunDiscovery}
            className="btn-press rounded-xl bg-gold px-4 py-2 text-xs font-bold text-ocean hover:bg-gold-hover disabled:opacity-60"
          >
            {running ? "Checking Sources..." : "Discover New Data"}
          </button>
        </div>
      </div>

      {message && (
        <p className="rounded-xl border border-seaglass-border bg-seaglass-soft px-3.5 py-2 text-xs font-medium text-seaglass-text">
          {message}
        </p>
      )}

      {/* Registered Sources */}
      <div className="space-y-2">
        {filteredSources.map((src) => (
          <div
            key={src.id}
            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-sand bg-cream p-3 text-xs"
          >
            <div>
              <p className="font-bold text-ocean">{src.name}</p>
              <p className="text-[11px] text-forest-muted">
                {src.collection_method} · {src.update_frequency} ·{" "}
                <a
                  href={src.source_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-seaglass-text hover:underline"
                >
                  {src.source_url}
                </a>
              </p>
              {src.last_error && (
                <p className="mt-0.5 text-[11px] text-coral-text">Last error: {src.last_error}</p>
              )}
            </div>
            <button
              type="button"
              onClick={() => handleToggleSource(src)}
              className={`rounded-full px-3 py-1 text-[11px] font-semibold ${
                src.is_active === 1
                  ? "bg-seaglass-soft text-seaglass-text"
                  : "bg-sand-subtle text-forest-muted"
              }`}
            >
              {src.is_active === 1 ? "Active" : "Paused"}
            </button>
          </div>
        ))}
      </div>

      {/* Discovery History */}
      {logs.length > 0 && (
        <details className="rounded-xl border border-sand bg-cream p-3 text-xs">
          <summary className="cursor-pointer font-semibold text-ocean">
            Discovery History ({logs.length})
          </summary>
          <div className="mt-2 space-y-1.5">
            {logs.slice(0, 5).map((log) => (
              <div
                key={log.id}
                className="flex flex-wrap items-center justify-between gap-2 border-t border-sand pt-1.5 text-[11px]"
              >
                <div>
                  <span className="font-semibold text-ocean uppercase">
                    {log.dataset_category}
                  </span>{" "}
                  · <span className="text-forest-secondary">{log.error_message ?? log.status}</span>
                </div>
                <span className="text-forest-muted">{log.executed_at.slice(0, 16)}</span>
              </div>
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
