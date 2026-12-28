import { NextResponse } from "next/server";
import { getMediaBucket } from "@/lib/r2";

interface MediaRouteParams {
  params: Promise<{ key: string[] }>;
}

/**
 * Streams uploaded listing images from Cloudflare R2 with public cache headers.
 */
export async function GET(_request: Request, { params }: MediaRouteParams) {
  const { key } = await params;
  const objectKey = key.join("/");

  if (!objectKey || objectKey.includes("..")) {
    return NextResponse.json({ ok: false, message: "Invalid media key." }, { status: 400 });
  }

  const bucket = await getMediaBucket();
  if (!bucket) {
    return NextResponse.json(
      { ok: false, message: "Media storage not configured." },
      { status: 503 }
    );
  }

  const object = await bucket.get(objectKey);
  if (!object) {
    return NextResponse.json({ ok: false, message: "Image not found." }, { status: 404 });
  }

  return new NextResponse(object.body, {
    status: 200,
    headers: {
      "Content-Type": object.httpMetadata?.contentType ?? "application/octet-stream",
      "Cache-Control": "public, max-age=86400, stale-while-revalidate=604800",
    },
  });
}
