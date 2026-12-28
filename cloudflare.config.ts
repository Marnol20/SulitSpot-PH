import { bindings, defineConfig, defineWorker } from "cf/config";

export default defineConfig({
  worker: defineWorker({
    name: "sulitspot-ph",
    entrypoint: "vinext/server/fetch-handler",
    compatibilityDate: "2026-12-28",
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
      // Uncomment after creating your free-tier D1 database and R2 bucket in Cloudflare:
      // DB: bindings.d1({ id: "<YOUR_D1_DATABASE_ID>" }),
      // MEDIA_BUCKET: bindings.r2({ bucketName: "sulitspot-ph-media" }),
    },
  }),
});
