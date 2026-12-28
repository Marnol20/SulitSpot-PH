import { NextResponse } from "next/server";
import {
  SESSION_COOKIE_NAME,
  generateSessionToken,
  getAuthD1,
  getSessionCookieOptions,
  hashSessionToken,
  verifyPassword,
} from "@/lib/auth";

interface UserRow {
  id: number;
  email: string;
  password_hash: string;
  role: "user" | "admin";
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { email?: string; password?: string };
    const email = (body.email ?? "").trim().toLowerCase();
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json(
        { ok: false, message: "Please enter both your email and password." },
        { status: 400 }
      );
    }

    const db = await getAuthD1();
    if (!db) {
      return NextResponse.json(
        {
          ok: false,
          message:
            "Sign-in requires the Cloudflare D1 database binding to be connected first.",
        },
        { status: 503 }
      );
    }

    const user = await db
      .prepare("SELECT id, email, password_hash, role FROM users WHERE email = ? LIMIT 1")
      .bind(email)
      .first<UserRow>();

    if (!user || !(await verifyPassword(password, user.password_hash))) {
      return NextResponse.json(
        { ok: false, message: "Invalid email or password." },
        { status: 401 }
      );
    }

    const rawToken = generateSessionToken();
    const tokenHash = await hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString();

    await db
      .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?, ?, ?)")
      .bind(tokenHash, user.id, expiresAt)
      .run();

    const response = NextResponse.json({
      ok: true,
      user: { id: user.id, email: user.email, role: user.role },
    });
    response.cookies.set(SESSION_COOKIE_NAME, rawToken, getSessionCookieOptions());
    return response;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Something went wrong. Please try again." },
      { status: 500 }
    );
  }
}
