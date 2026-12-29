"use client";

import { useEffect, useState } from "react";
import type { AdminSnapshot, SmartTask } from "@/lib/admin-intelligence";

interface SystemHealth {
  worker: string;
  d1Connected: boolean;
  r2Connected: boolean;
  cronSchedule: string;
}

interface AdminOverviewPanelProps {
  onNavigateTab: (tab: "listings" | "submissions" | "bulk" | "rotation") => void;
}

export function AdminOverviewPanel({ onNavigateTab }: AdminOverviewPanelProps) {
  const [snapshot, setSnapshot] = useState<AdminSnapshot | null>(null);
  const [tasks, setTasks] = useState<SmartTask[]>([]);
  const [health, setHealth] = useState<SystemHealth | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch("/api/admin/overview");
        const data = (await res.json()) as {
          ok: boolean;
          snapshot?: AdminSnapshot;
          tasks?: SmartTask[];
          health?: SystemHealth;
        };
        if (data.ok) {
          setSnapshot(data.snapshot ?? null);
          setTasks(data.tasks ?? []);
          setHealth(data.health ?? null);
        }
      } finally {
        setLoading(false);
      }
    }
    void load();
  }, []);

  if (loading) {
    return <p className="text-sm text-forest-secondary">Loading live D1 overview...</p>;
  }

  return (
    <div className="space-y-6">
      {/* Live KPI Grid */}
      {snapshot && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { label: "Total Listings", value: snapshot.totalListings, sub: `${snapshot.publishedListings} published` },
            { label: "Scheduled Queue", value: snapshot.scheduledListings, sub: `${snapshot.draftListings} total drafts` },
            { label: "Needs Photo", value: snapshot.missingPhotoListings, sub: `${snapshot.missingPriceListings} missing price` },
            { label: "Pending Review", value: snapshot.pendingSubmissions + snapshot.pendingEvents, sub: `${snapshot.pendingRoutes} pending routes` },
          ].map((stat) => (
            <div
              key={stat.label}
              className="rounded-2xl border border-border-island bg-surface p-4 shadow-xs"
            >
              <p className="text-[11px] font-semibold tracking-wider text-forest-muted uppercase">
                {stat.label}
              </p>
              <p className="mt-1 text-2xl font-bold text-ocean">{stat.value}</p>
              <p className="mt-0.5 text-[11px] text-forest-secondary">{stat.sub}</p>
            </div>
          ))}
        </div>
      )}

      {/* Smart Task Center */}
      <div className="rounded-2xl border border-border-island bg-surface p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
              Smart Task Center
            </p>
            <h2 className="mt-0.5 text-lg font-bold text-ocean">
              Items Requiring Your Attention ({tasks.length})
            </h2>
          </div>
        </div>

        {tasks.length === 0 ? (
          <p className="mt-3 text-xs text-forest-secondary">
            Everything looks great! No unresolved data-quality or moderation tasks detected.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {tasks.map((task) => (
              <div
                key={task.key}
                className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-sand bg-cream p-3.5"
              >
                <div className="space-y-0.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${
                        task.priority === "critical"
                          ? "bg-coral-soft text-coral-text"
                          : task.priority === "high"
                            ? "bg-status-warning-bg text-status-warning"
                            : "bg-seaglass-soft text-seaglass-text"
                      }`}
                    >
                      {task.priority}
                    </span>
                    <p className="text-sm font-bold text-ocean">{task.title}</p>
                  </div>
                  <p className="text-xs text-forest-secondary">{task.reason}</p>
                  <p className="text-[11px] text-forest-muted">{task.recommendedAction}</p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    onNavigateTab(
                      task.targetTab === "review"
                        ? "submissions"
                        : task.targetTab === "automation"
                          ? "rotation"
                          : "listings"
                    )
                  }
                  className="btn-press rounded-lg bg-ocean px-3 py-1.5 text-xs font-semibold text-white hover:bg-ocean-light"
                >
                  Open &rarr;
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* System Health */}
      {health && (
        <div className="rounded-2xl border border-border-island bg-surface p-5">
          <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
            System Health &amp; Automation
          </p>
          <div className="mt-3 grid gap-3 text-xs sm:grid-cols-4">
            <div className="rounded-xl border border-sand bg-cream p-3">
              <p className="text-forest-muted">Cloudflare Worker</p>
              <p className="mt-1 font-bold text-seaglass-text uppercase">{health.worker}</p>
            </div>
            <div className="rounded-xl border border-sand bg-cream p-3">
              <p className="text-forest-muted">Cloudflare D1</p>
              <p className="mt-1 font-bold text-ocean">
                {health.d1Connected ? "Connected" : "Not Bound"}
              </p>
            </div>
            <div className="rounded-xl border border-sand bg-cream p-3">
              <p className="text-forest-muted">Cloudflare R2</p>
              <p className="mt-1 font-bold text-ocean">
                {health.r2Connected ? "Connected" : "Not Bound"}
              </p>
            </div>
            <div className="rounded-xl border border-sand bg-cream p-3">
              <p className="text-forest-muted">Cron Trigger</p>
              <p className="mt-1 font-bold text-ocean">{health.cronSchedule}</p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
