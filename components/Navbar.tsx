"use client";

import { useState } from "react";
import Link from "next/link";

const NAV_LINKS = [
  { href: "/explore", label: "Explore" },
  { href: "/map", label: "Map" },
  { href: "/explore?category=events-and-entertainment", label: "Events" },
  { href: "/saved", label: "Saved" },
  { href: "/submit", label: "Suggest a Spot" },
];

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ocean-border/70 bg-ocean text-cream">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          <img
            src="/images/logo.png"
            alt="SulitSpot PH"
            className="h-9 w-9 rounded-lg object-contain"
          />
          <div className="leading-tight">
            <span className="block text-base font-bold tracking-tight text-white">
              SulitSpot <span className="text-gold">PH</span>
            </span>
            <span className="hidden text-[11px] text-seaglass sm:block">
              Philippine Island Discovery
            </span>
          </div>
        </Link>

        <nav aria-label="Main navigation" className="hidden items-center gap-6 md:flex">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="nav-link-underline text-sm font-medium text-cream/85 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Link
            href="/login"
            className="btn-press rounded-lg border border-ocean-border px-3.5 py-2 text-sm font-semibold text-cream/90 hover:bg-ocean-soft hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            Sign In
          </Link>
          <Link
            href="/explore"
            className="btn-press rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-ocean hover:bg-gold-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Explore Places
          </Link>
        </div>

        <div className="flex items-center gap-2 md:hidden">
          <Link
            href="/explore"
            aria-label="Search and explore Cebu"
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-ocean-border text-cream/90 transition-colors hover:bg-ocean-soft hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <circle cx="11" cy="11" r="7" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M20 20l-3.5-3.5" />
            </svg>
          </Link>
          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
            aria-label={mobileMenuOpen ? "Close navigation menu" : "Open navigation menu"}
            className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-ocean-border text-cream/90 transition-colors hover:bg-ocean-soft hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
          {mobileMenuOpen ? (
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          ) : (
            <svg
              aria-hidden="true"
              className="h-5 w-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          )}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <nav
          id="mobile-navigation"
          aria-label="Mobile navigation"
          className="border-t border-ocean-border bg-ocean px-4 pt-3 pb-4 md:hidden"
        >
          <ul className="space-y-1">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-cream/90 transition-colors hover:bg-ocean-soft hover:text-white"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
          <div className="mt-3 grid grid-cols-2 gap-2 border-t border-ocean-border pt-3">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full rounded-lg border border-ocean-border px-4 py-2.5 text-center text-sm font-semibold text-cream transition-colors hover:bg-ocean-soft"
            >
              Sign In
            </Link>
            <Link
              href="/explore"
              onClick={() => setMobileMenuOpen(false)}
              className="block w-full rounded-lg bg-gold px-4 py-2.5 text-center text-sm font-semibold text-ocean transition-colors hover:bg-gold-hover"
            >
              Explore Places
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
