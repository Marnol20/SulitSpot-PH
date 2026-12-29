import fetchHandler from "vinext/server/fetch-handler";
import { runDailyRotation, type RotationD1 } from "../lib/daily-rotation-core";
import { syncEventLifecycle, type EventD1 } from "../lib/events-engine";

interface WorkerEnv {
  DB?: RotationD1 & EventD1;
  [key: string]: unknown;
}

interface ScheduledController {
  cron: string;
  scheduledTime: number;
  noRetry?: () => void;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException?: () => void;
}

/**
 * Custom Cloudflare Worker entrypoint for SulitSpot PH.
 * - Delegates all HTTP traffic to vinext's Next.js App Router fetch handler.
 * - Executes automatic daily content rotation via Cloudflare Cron Triggers
 *   at 12:05 AM Philippine Standard Time (5 16 * * * UTC).
 */
const worker = {
  async fetch(request: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response> {
    return (fetchHandler as {
      fetch(req: Request, env: WorkerEnv, ctx: ExecutionContext): Promise<Response>;
    }).fetch(request, env, ctx);
  },

  async scheduled(
    controller: ScheduledController,
    env: WorkerEnv,
    ctx: ExecutionContext
  ): Promise<void> {
    const task = (async () => {
      const scheduledAt = new Date(controller.scheduledTime || Date.now());
      console.log(
        `[SulitSpot Cron] Starting daily rotation (cron="${controller.cron}", utc="${scheduledAt.toISOString()}")`
      );

      if (!env.DB) {
        console.error("[SulitSpot Cron] Skipped: D1 binding (DB) is not configured.");
        return;
      }

      const result = await runDailyRotation(env.DB, "cron", scheduledAt);
      if (result.ok) {
        console.log(
          `[SulitSpot Cron] Completed (${result.status}) for ${result.rotationDate}: ${result.message}`
        );
      } else {
        console.error(
          `[SulitSpot Cron] Failed for ${result.rotationDate}: ${result.message}`
        );
      }

      const eventSync = await syncEventLifecycle(env.DB, scheduledAt);
      console.log(
        `[SulitSpot Cron] Event lifecycle sync (${eventSync.todayPht}): ok=${eventSync.ok}`
      );
    })();

    ctx.waitUntil(task);
  },
};

export default worker;
