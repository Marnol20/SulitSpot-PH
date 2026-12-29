/**
 * SulitSpot PH — Admin Overview & Smart Task Center Engine.
 * Pure TypeScript (zero external deps) that inspects real D1 records and
 * surfaces prioritized, actionable data-quality and moderation tasks.
 */

export type TaskPriority = "critical" | "high" | "normal" | "info";

export interface SmartTask {
  key: string;
  priority: TaskPriority;
  title: string;
  reason: string;
  recommendedAction: string;
  targetTab: "listings" | "review" | "automation";
  count?: number;
}

export interface AdminSnapshot {
  totalListings: number;
  publishedListings: number;
  draftListings: number;
  scheduledListings: number;
  unverifiedListings: number;
  missingPhotoListings: number;
  missingPriceListings: number;
  pendingSubmissions: number;
  pendingEvents: number;
  upcomingEvents: number;
  pendingRoutes: number;
  recentFailedRuns: number;
}

/**
 * Generates prioritized Smart Tasks strictly from real database counts.
 * Never invents issues or fake statistics.
 */
export function buildSmartTasks(snapshot: AdminSnapshot): SmartTask[] {
  const tasks: SmartTask[] = [];

  if (snapshot.recentFailedRuns > 0) {
    tasks.push({
      key: "failed_automation_runs",
      priority: "critical",
      title: `${snapshot.recentFailedRuns} failed automation run${snapshot.recentFailedRuns > 1 ? "s" : ""} detected`,
      reason: "A recent scheduled or manual rotation encountered an error.",
      recommendedAction: "Open Automation & Health to inspect the error log and re-run.",
      targetTab: "automation",
      count: snapshot.recentFailedRuns,
    });
  }

  if (snapshot.pendingSubmissions > 0) {
    tasks.push({
      key: "pending_submissions",
      priority: "high",
      title: `${snapshot.pendingSubmissions} community submission${snapshot.pendingSubmissions > 1 ? "s" : ""} awaiting review`,
      reason: "Visitors submitted new Cebu places or issue reports via /submit.",
      recommendedAction: "Review and approve or reject in the Unified Review Center.",
      targetTab: "review",
      count: snapshot.pendingSubmissions,
    });
  }

  if (snapshot.pendingEvents > 0) {
    tasks.push({
      key: "pending_events",
      priority: "high",
      title: `${snapshot.pendingEvents} Cebu event${snapshot.pendingEvents > 1 ? "s" : ""} awaiting verification`,
      reason: "Discovered or submitted events require source verification before publishing.",
      recommendedAction: "Verify dates and official source URLs in Review Center.",
      targetTab: "review",
      count: snapshot.pendingEvents,
    });
  }

  if (snapshot.missingPhotoListings > 0) {
    tasks.push({
      key: "missing_photos",
      priority: "high",
      title: `${snapshot.missingPhotoListings} listing${snapshot.missingPhotoListings > 1 ? "s" : ""} missing photos`,
      reason: "Listings without photos are flagged as needs_image.",
      recommendedAction: "Filter by 'Needs Photo' in Curated Listings and paste (Ctrl+V) or upload to R2.",
      targetTab: "listings",
      count: snapshot.missingPhotoListings,
    });
  }

  if (snapshot.unverifiedListings > 0) {
    tasks.push({
      key: "unverified_listings",
      priority: "high",
      title: `${snapshot.unverifiedListings} listing${snapshot.unverifiedListings > 1 ? "s" : ""} missing a verified source URL`,
      reason: "Unverified listings should have an official website or Facebook page attached.",
      recommendedAction: "Edit each listing to attach its official source URL.",
      targetTab: "listings",
      count: snapshot.unverifiedListings,
    });
  }

  if (snapshot.missingPriceListings > 0) {
    tasks.push({
      key: "missing_prices",
      priority: "normal",
      title: `${snapshot.missingPriceListings} listing${snapshot.missingPriceListings > 1 ? "s" : ""} missing PHP price info`,
      reason: "Adding confirmed min/max PHP prices improves budget discovery and AI comparisons.",
      recommendedAction: "Filter by 'Missing Price' in Curated Listings to add confirmed PHP ranges.",
      targetTab: "listings",
      count: snapshot.missingPriceListings,
    });
  }

  if (snapshot.pendingRoutes > 0) {
    tasks.push({
      key: "pending_routes",
      priority: "normal",
      title: `${snapshot.pendingRoutes} transportation route${snapshot.pendingRoutes > 1 ? "s" : ""} pending verification`,
      reason: "Auto-generated Cebu hub routes await fare, duration, and route-code verification.",
      recommendedAction: "Open 'Routes' on the affected listings to verify commute details.",
      targetTab: "listings",
      count: snapshot.pendingRoutes,
    });
  }

  if (snapshot.scheduledListings > 0) {
    tasks.push({
      key: "scheduled_queue",
      priority: "info",
      title: `${snapshot.scheduledListings} listing${snapshot.scheduledListings > 1 ? "s" : ""} queued for automatic publishing`,
      reason: "Your 12:05 AM PHT Cloudflare Cron Trigger will publish these automatically on their scheduled dates.",
      recommendedAction: "No manual action required unless you want to adjust dates.",
      targetTab: "listings",
      count: snapshot.scheduledListings,
    });
  }

  return tasks;
}
