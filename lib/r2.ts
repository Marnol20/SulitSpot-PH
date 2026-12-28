/**
 * Minimal typed interface for Cloudflare R2 bucket bindings.
 */
export interface R2ObjectBody {
  body: ReadableStream;
  httpMetadata?: {
    contentType?: string;
  };
}

export interface R2Bucket {
  put(
    key: string,
    value: ArrayBuffer | ReadableStream | string,
    options?: { httpMetadata?: { contentType?: string } }
  ): Promise<unknown>;
  get(key: string): Promise<R2ObjectBody | null>;
}

/**
 * Resolves the Cloudflare Workers R2 `MEDIA_BUCKET` binding when configured.
 */
export async function getMediaBucket(): Promise<R2Bucket | null> {
  try {
    const cfWorkers = await import("cloudflare:workers");
    const workerEnv = cfWorkers.env as Record<string, unknown> | undefined;
    const bucket = workerEnv?.MEDIA_BUCKET as R2Bucket | undefined;
    return bucket && typeof bucket.put === "function" ? bucket : null;
  } catch {
    return null;
  }
}
