"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useDiscovery } from "@/components/DiscoveryProvider";
import type { SampleListing } from "@/lib/sample-listings";

interface ChatMessage {
  role: "user" | "assistant";
  text: string;
  recommendations?: SampleListing[];
}

const GREETING_DISMISSED_KEY = "sulitspot_ai_greeting_dismissed";

const INITIAL_MESSAGE: ChatMessage = {
  role: "assistant",
  text: "Hi! Welcome to SulitSpot PH. What are you looking for today? I can help you discover places, activities, events, prices, and commute directions around Cebu.",
};

const QUICK_LOCATIONS = [
  { slug: "cebu-city", name: "Cebu City" },
  { slug: "lapu-lapu-city", name: "Lapu-Lapu City" },
  { slug: "mandaue-city", name: "Mandaue City" },
  { slug: "moalboal", name: "Moalboal" },
];

const INTEREST_CHIPS = [
  { slug: "food-and-dining", label: "Food & Dining" },
  { slug: "activities-and-adventures", label: "Island Hopping & Outdoor" },
  { slug: "happy-hours-and-nightlife", label: "Happy Hours & Nightlife" },
];

/**
 * Location-Aware Floating SulitSpot AI Companion (powered by /images/aichar.png).
 * Shares live location, category, budget, and time state with /map via DiscoveryProvider.
 */
export function FloatingAIAssistant() {
  const pathname = usePathname() ?? "/";
  const router = useRouter();
  const discovery = useDiscovery();

  const [open, setOpen] = useState(false);
  const [showGreeting, setShowGreeting] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([INITIAL_MESSAGE]);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    try {
      const dismissed = window.sessionStorage.getItem(GREETING_DISMISSED_KEY);
      if (!dismissed) {
        const timer = window.setTimeout(() => setShowGreeting(true), 1200);
        return () => window.clearTimeout(timer);
      }
    } catch {
      // Ignore storage errors
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, open]);

  function dismissGreeting() {
    setShowGreeting(false);
    try {
      window.sessionStorage.setItem(GREETING_DISMISSED_KEY, "1");
    } catch {
      // Ignore
    }
  }

  function openChat() {
    dismissGreeting();
    setOpen(true);
  }

  async function handleUseCurrentLocation() {
    setMessages((prev) => [
      ...prev,
      { role: "user", text: "Use My Current Location" },
    ]);
    const granted = await discovery.requestCurrentLocation();
    if (granted) {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "Got it! I'm now using your current location (synced with the map). What are you in the mood for — food, island hopping, or nightlife?",
        },
      ]);
    } else {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          text: "No problem! You can pick a Cebu city or town below, and I'll update the map for you.",
        },
      ]);
    }
  }

  function handlePickLocation(slug: string, name: string) {
    discovery.setManualLocation(slug, name);
    setMessages((prev) => [
      ...prev,
      { role: "user", text: `Explore ${name}` },
      {
        role: "assistant",
        text: `Great choice! I've set your location to ${name}. What are you in the mood for today?`,
      },
    ]);
  }

  async function sendMessage(
    text: string,
    overrides?: { category?: string; lgu?: string; locationName?: string }
  ) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const recentHistory = messages.slice(-6).map((m) => ({ role: m.role, text: m.text }));
    setMessages((prev) => [...prev, { role: "user", text: trimmed }]);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          history: recentHistory,
          context: {
            pathname,
            category: overrides?.category ?? discovery.categorySlug,
            lgu: overrides?.lgu ?? discovery.lguSlug,
            locationName: overrides?.locationName ?? discovery.locationName,
            latitude: discovery.latitude,
            longitude: discovery.longitude,
            budget: discovery.budgetTier,
            time: discovery.timePeriod,
          },
        }),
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
        { role: "assistant", text: "Something went wrong. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void sendMessage(input);
  }

  function handleShowOnMap(rec: SampleListing) {
    discovery.focusListingOnMap(rec.slug, rec.lguSlug, rec.locationLabel);
    setOpen(false);
    if (pathname !== "/map") {
      router.push("/map");
    }
  }

  return (
    <div
      className="pointer-events-none fixed right-3 bottom-20 z-50 flex flex-col items-end gap-3 sm:right-6 md:bottom-6"
      style={{ marginBottom: "env(safe-area-inset-bottom)" }}
    >
      {/* Chat Window */}
      {open && (
        <section
          role="dialog"
          aria-label="SulitSpot AI Discovery Assistant"
          className="pointer-events-auto flex max-h-[74dvh] w-[calc(100vw-1.5rem)] max-w-[400px] flex-col overflow-hidden rounded-3xl border border-border-island bg-surface shadow-2xl shadow-ocean/25"
        >
          {/* Header */}
          <div className="flex items-center justify-between gap-3 bg-ocean px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <img
                src="/images/aichar.png"
                alt="SulitSpot AI"
                className="h-10 w-10 rounded-full border border-gold/50 bg-cream/10 object-contain p-0.5"
              />
              <div className="leading-tight">
                <p className="text-sm font-bold text-white">SulitSpot AI</p>
                <p className="text-[11px] text-seaglass">
                  {discovery.locationName
                    ? `Location: ${discovery.locationName}`
                    : "Cebu Discovery Companion"}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setMessages([INITIAL_MESSAGE])}
                className="rounded-lg px-2 py-1 text-[11px] font-medium text-cream/80 transition-colors hover:bg-ocean-soft hover:text-white"
              >
                Clear
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close SulitSpot AI chat"
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-cream/85 transition-colors hover:bg-ocean-soft hover:text-white"
              >
                <svg aria-hidden="true" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 space-y-3 overflow-y-auto bg-cream/60 p-4">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={msg.role === "user" ? "flex justify-end" : "flex justify-start"}
              >
                <div
                  className={
                    msg.role === "user"
                      ? "max-w-[85%] rounded-2xl rounded-br-sm bg-ocean px-3.5 py-2.5 text-xs leading-relaxed text-white sm:text-sm"
                      : "max-w-[94%] space-y-2.5 rounded-2xl rounded-bl-sm border border-border-island bg-surface px-3.5 py-2.5 text-xs leading-relaxed text-forest shadow-2xs sm:text-sm"
                  }
                >
                  <p>{msg.text}</p>

                  {msg.recommendations && msg.recommendations.length > 0 && (
                    <div className="space-y-2 pt-1">
                      {msg.recommendations.map((rec) => (
                        <div
                          key={rec.id}
                          className="rounded-xl border border-border-island bg-cream p-2.5"
                        >
                          <div className="flex items-center gap-2.5">
                            {rec.imageSrc && (
                              <img
                                src={rec.imageSrc}
                                alt={rec.title}
                                className="h-12 w-12 shrink-0 rounded-lg object-cover"
                              />
                            )}
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-ocean">
                                {rec.title}
                              </p>
                              <p className="truncate text-[11px] text-seaglass-text">
                                {rec.locationLabel} · {rec.priceNote}
                              </p>
                            </div>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5 border-t border-sand pt-2">
                            <button
                              type="button"
                              onClick={() => handleShowOnMap(rec)}
                              className="btn-press rounded-lg bg-ocean px-2.5 py-1 text-[11px] font-semibold text-white hover:bg-ocean-soft"
                            >
                              Show on Map
                            </button>
                            <Link
                              href={`/listings/${rec.slug}`}
                              onClick={() => setOpen(false)}
                              className="btn-press rounded-lg border border-border-strong bg-surface px-2.5 py-1 text-[11px] font-semibold text-ocean hover:bg-sand-subtle"
                            >
                              View Details
                            </Link>
                            <a
                              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                                `${rec.locationLabel}, Cebu, Philippines`
                              )}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="btn-press rounded-lg bg-gold/30 px-2.5 py-1 text-[11px] font-semibold text-ocean hover:bg-gold/50"
                            >
                              Directions &nearr;
                            </a>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}

            {/* Guided Discovery Chips */}
            {discovery.locationSource === "none" ? (
              <div className="space-y-2 pt-1">
                <button
                  type="button"
                  onClick={() => void handleUseCurrentLocation()}
                  className="btn-press inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-gold px-3 py-2 text-xs font-bold text-ocean hover:bg-gold-hover"
                >
                  Use My Current Location
                </button>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_LOCATIONS.map((loc) => (
                    <button
                      key={loc.slug}
                      type="button"
                      onClick={() => handlePickLocation(loc.slug, loc.name)}
                      className="btn-press rounded-full border border-border-island bg-surface px-3 py-1 text-[11px] font-medium text-ocean hover:border-seaglass hover:bg-seaglass-soft"
                    >
                      {loc.name}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {INTEREST_CHIPS.map((chip) => (
                  <button
                    key={chip.slug}
                    type="button"
                    onClick={() => {
                      discovery.setCategorySlug(chip.slug);
                      void sendMessage(chip.label, { category: chip.slug });
                    }}
                    className="btn-press rounded-full border border-border-island bg-surface px-3 py-1.5 text-[11px] font-medium text-ocean hover:border-seaglass hover:bg-seaglass-soft"
                  >
                    {chip.label}
                  </button>
                ))}
              </div>
            )}

            {loading && (
              <p className="text-xs font-medium text-forest-muted">
                Finding places for you...
              </p>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Bar */}
          <form
            onSubmit={handleSubmit}
            className="flex items-center gap-2 border-t border-sand bg-surface p-3"
          >
            <label htmlFor="floating-ai-input" className="sr-only">
              Ask SulitSpot AI
            </label>
            <input
              id="floating-ai-input"
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about food, tours, budget, or time..."
              className="w-full rounded-xl border border-border-strong bg-cream px-3 py-2 text-xs text-forest placeholder:text-forest-muted focus:border-ocean focus:bg-surface focus:outline-none sm:text-sm"
            />
            <button
              type="submit"
              disabled={loading}
              className="btn-press shrink-0 rounded-xl bg-gold px-4 py-2 text-xs font-semibold text-ocean hover:bg-gold-hover disabled:opacity-70 sm:text-sm"
            >
              Send
            </button>
          </form>
        </section>
      )}

      {/* Dismissible Initial Greeting Bubble */}
      {!open && showGreeting && (
        <div className="pointer-events-auto relative max-w-[260px] rounded-2xl border border-border-island bg-surface p-3.5 shadow-lg shadow-ocean/15">
          <button
            type="button"
            onClick={dismissGreeting}
            aria-label="Dismiss greeting"
            className="absolute top-2 right-2 inline-flex h-6 w-6 items-center justify-center rounded-full text-xs text-forest-muted hover:bg-sand-subtle hover:text-ocean"
          >
            &times;
          </button>
          <p className="pr-5 text-xs font-bold text-ocean">
            Hi! Looking for somewhere to go?
          </p>
          <p className="mt-1 text-[11px] leading-relaxed text-forest-secondary">
            I can help you discover places, activities, events, and great deals.
          </p>
          <button
            type="button"
            onClick={openChat}
            className="btn-press mt-2.5 inline-flex rounded-lg bg-gold px-3 py-1.5 text-[11px] font-semibold text-ocean hover:bg-gold-hover"
          >
            Let&apos;s Explore
          </button>
        </div>
      )}

      {/* Floating AIChar Mascot Trigger */}
      <button
        type="button"
        onClick={() => (open ? setOpen(false) : openChat())}
        aria-label={open ? "Close SulitSpot AI assistant" : "Open SulitSpot AI assistant"}
        aria-expanded={open}
        className="pointer-events-auto group relative flex h-16 w-16 items-center justify-center rounded-full border-2 border-gold/70 bg-ocean shadow-lg shadow-ocean/30 transition-all duration-300 hover:scale-105 hover:border-gold hover:shadow-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean active:scale-95 sm:h-20 sm:w-20"
      >
        <img
          src="/images/aichar.png"
          alt="SulitSpot AI mascot"
          className="animate-float-gentle h-14 w-14 object-contain drop-shadow-sm sm:h-[74px] sm:w-[74px]"
        />
      </button>
    </div>
  );
}
