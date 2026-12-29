import { bindings, defineConfig, defineWorker, triggers } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "sulitspot-ph",
    entrypoint: "./worker/index.ts",
    compatibilityDate: "2026-12-28",
    // Automatic daily content rotation at 12:05 AM Philippine Standard Time (UTC+8 = 16:05 UTC)
    triggers: [triggers.scheduled({ schedule: "5 16 * * *" })],
    // Enable Workers Logs and Traces for production debugging and observability
    observability: {
      enabled: true,
      traces: {
        enabled: true,
      },
    },
    assets: {
      htmlHandling: "none",
      notFoundHandling: "none",
      runWorkerFirst: ["/*", "!/_next/static/*", "!/*/_next/static/*"],
    },
    env: {
      ASSETS: bindings.assets(),
      DB: bindings.d1({ id: "d1bc32fb-66ae-43dd-9ec9-c811890c0c8f" }),
      MEDIA_BUCKET: bindings.r2({ name: "sulitspot-ph-media" }),
    },
  }),
});
