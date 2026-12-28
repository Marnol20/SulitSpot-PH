import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/auth";
import { getMediaBucket } from "@/lib/r2";

const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_FILE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json(
      { ok: false, message: "Admin authentication required." },
      { status: 401 }
    );
  }

  const bucket = await getMediaBucket();
  if (!bucket) {
    return NextResponse.json(
      {
        ok: false,
        message: "Cloudflare R2 MEDIA_BUCKET binding is not configured yet.",
      },
      { status: 503 }
    );
  }

  try {
    const formData = await request.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { ok: false, message: "Please select an image file to upload." },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json(
        { ok: false, message: "Only JPEG, PNG, and WebP images are supported." },
        { status: 400 }
      );
    }

    if (file.size > MAX_FILE_BYTES) {
      return NextResponse.json(
        { ok: false, message: "Image must be 5 MB or smaller." },
        { status: 400 }
      );
    }

    const ext = file.type === "image/png" ? "png" : file.type === "image/webp" ? "webp" : "jpg";
    const key = `listings/${Date.now()}-${crypto.randomUUID()}.${ext}`;
    const buffer = await file.arrayBuffer();

    await bucket.put(key, buffer, {
      httpMetadata: { contentType: file.type },
    });

    return NextResponse.json({
      ok: true,
      key,
      url: `/api/media/${key}`,
    });
  } catch {
    return NextResponse.json(
      { ok: false, message: "Upload failed. Please try again." },
      { status: 500 }
    );
  }
}
