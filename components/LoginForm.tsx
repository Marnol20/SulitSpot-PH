"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message?: string;
        user?: { role: string };
      };

      if (!res.ok || !data.ok) {
        setError(data.message ?? "Sign-in failed. Please try again.");
      } else {
        router.push(data.user?.role === "admin" ? "/admin" : "/explore");
        router.refresh();
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-2xl border border-border-island bg-surface p-6 shadow-xs sm:p-8"
    >
      <div>
        <label htmlFor="login-email" className="block text-xs font-semibold text-ocean">
          Email Address
        </label>
        <input
          id="login-email"
          type="email"
          required
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="admin@sulitspot.ph"
          className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
        />
      </div>

      <div>
        <label htmlFor="login-password" className="block text-xs font-semibold text-ocean">
          Password
        </label>
        <input
          id="login-password"
          type="password"
          required
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="mt-1 w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2.5 text-sm text-forest focus:border-ocean focus:bg-surface focus:outline-none"
        />
      </div>

      {error && (
        <div
          role="alert"
          className="rounded-xl border border-coral-border bg-coral-soft px-4 py-3 text-sm text-coral-text"
        >
          {error}
        </div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="btn-press w-full rounded-xl bg-gold px-5 py-3 text-sm font-semibold text-ocean hover:bg-gold-hover disabled:opacity-70"
      >
        {loading ? "Signing in..." : "Sign In"}
      </button>
    </form>
  );
}
