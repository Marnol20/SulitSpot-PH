import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminModerationPanel } from "@/components/AdminModerationPanel";
import { requireAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "Admin Moderation — SulitSpot PH",
  description: "Protected admin dashboard for reviewing Cebu submissions and listings.",
};

export default async function AdminPage() {
  const admin = await requireAdmin();
  if (!admin) {
    redirect("/login");
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border-island pb-6">
        <div>
          <p className="text-xs font-semibold tracking-wider text-seaglass-text uppercase">
            Admin Dashboard
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-ocean sm:text-3xl">
            Moderation &amp; Curation
          </h1>
          <p className="mt-1 text-sm text-forest-secondary">
            Signed in as <span className="font-semibold text-ocean">{admin.email}</span>
          </p>
        </div>

        <form action="/api/auth/logout" method="POST">
          <button
            type="submit"
            className="btn-press rounded-xl border border-border-strong bg-surface px-4 py-2 text-xs font-semibold text-ocean hover:bg-sand-subtle"
          >
            Sign Out
          </button>
        </form>
      </div>

      <div className="mt-8">
        <AdminModerationPanel />
      </div>
    </div>
  );
}
