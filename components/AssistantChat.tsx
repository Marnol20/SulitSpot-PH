"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import type { SampleListing } from "@/lib/sample-listings";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  recommendations?: SampleListing[];
}

const STARTER_PROMPTS = [
  "Island hopping packages in Lapu-Lapu City",
  "Evening and late-night spots in Mandaue",
  "Local dining spots in Cebu City",
];

export function AssistantChat() {
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      role: "assistant",
      text: "Hi! Ask me what to do, where to eat, or how packages compare in Cebu. I only use verified or clearly labeled listings from SulitSpot PH — never invented prices or schedules.",
    },
  ]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed }),
      });
      const data = (await res.json()) as {
        reply?: string;
        recommendations?: SampleListing[];
      };

      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: data.reply ?? "Something went wrong. Please try again.",
          recommendations: data.recommendations,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Something went wrong. Please try again.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  return (
    <div className="overflow-hidden rounded-3xl border border-border-island bg-surface shadow-sm">
      {/* Starter Prompts */}
      <div className="border-b border-sand bg-sand-subtle px-4 py-3 sm:px-6">
        <p className="text-[11px] font-semibold tracking-wider text-seaglass-text uppercase">
          Try asking
        </p>
        <div className="mt-2 flex flex-wrap gap-2">
          {STARTER_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => void sendMessage(prompt)}
              className="btn-press rounded-full border border-border-island bg-surface px-3 py-1 text-xs font-medium text-ocean hover:border-seaglass hover:bg-seaglass-soft"
            >
              {prompt}
            </button>
          ))}
        </div>
      </div>

      {/* Conversation */}
      <div className="max-h-[460px] space-y-4 overflow-y-auto p-4 sm:p-6">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
          >
            <div
              className={
                msg.role === "user"
                  ? "max-w-[85%] rounded-2xl bg-ocean px-4 py-3 text-sm text-white"
                  : "max-w-[92%] space-y-3 rounded-2xl border border-border-island bg-cream px-4 py-3 text-sm text-forest"
              }
            >
              <p className="leading-relaxed">{msg.text}</p>

              {msg.recommendations && msg.recommendations.length > 0 && (
                <div className="grid gap-2.5 pt-1 sm:grid-cols-2">
                  {msg.recommendations.map((rec) => (
                    <Link
                      key={rec.id}
                      href={`/listings/${rec.slug}`}
                      className="block rounded-xl border border-border-island bg-surface p-3 transition-colors hover:border-seaglass"
                    >
                      <p className="text-xs font-bold text-ocean">{rec.title}</p>
                      <p className="mt-0.5 text-[11px] text-seaglass-text">
                        {rec.locationLabel} · {rec.category}
                      </p>
                      <p className="mt-1.5 text-xs font-semibold text-forest">
                        {rec.priceNote}
                      </p>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <p className="text-xs font-medium text-forest-muted">
            Finding places for you...
          </p>
        )}
      </div>

      {/* Input Form */}
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 border-t border-sand bg-surface p-3 sm:p-4"
      >
        <label htmlFor="assistant-input" className="sr-only">
          Ask SulitSpot PH about Cebu places and activities
        </label>
        <input
          id="assistant-input"
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about food, island hopping, nightlife, or Cebu locations..."
          className="w-full rounded-xl border border-border-strong bg-cream px-3.5 py-2.5 text-sm text-forest placeholder:text-forest-muted focus:border-ocean focus:bg-surface focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading}
          className="btn-press shrink-0 rounded-xl bg-gold px-5 py-2.5 text-sm font-semibold text-ocean hover:bg-gold-hover disabled:opacity-70"
        >
          Ask
        </button>
      </form>
    </div>
  );
}
