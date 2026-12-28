"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const MOBILE_TABS = [
  {
    href: "/",
    label: "Home",
    match: (path: string) => path === "/",
    icon: "home" as const,
  },
  {
    href: "/explore",
    label: "Explore",
    match: (path: string) => path.startsWith("/explore") || path.startsWith("/listings"),
    icon: "search" as const,
  },
  {
    href: "/#categories",
    label: "Categories",
    match: () => false,
    icon: "grid" as const,
  },
  {
    href: "/explore?category=events-and-entertainment",
    label: "Events",
    match: () => false,
    icon: "calendar" as const,
  },
  {
    href: "/map",
    label: "Map",
    match: (path: string) => path.startsWith("/map"),
    icon: "pin" as const,
  },
];

function TabIcon({
  icon,
  active,
}: {
  icon: "home" | "search" | "grid" | "calendar" | "pin";
  active: boolean;
}) {
  const cls = active ? "h-5 w-5 text-ocean" : "h-5 w-5 text-forest-muted";

  switch (icon) {
    case "home":
      return (
        <svg aria-hidden="true" className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M3 10.5L12 3l9 7.5V20a1 1 0 01-1 1h-5.5v-6.5h-5V21H4a1 1 0 01-1-1v-9.5z" />
        </svg>
      );
    case "search":
      return (
        <svg aria-hidden="true" className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
          <circle cx="11" cy="11" r="7" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M20 20l-3.5-3.5" />
        </svg>
      );
    case "grid":
      return (
        <svg aria-hidden="true" className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    case "calendar":
      return (
        <svg aria-hidden="true" className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case "pin":
      return (
        <svg aria-hidden="true" className={cls} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2.2 : 1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-5.7 7-11a7 7 0 10-14 0c0 5.3 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
  }
}

/**
 * Native-style 5-tab Android & iOS bottom navigation bar shown only on mobile (< 768px).
 * Respects iOS safe-area-inset-bottom and uses 44px+ touch targets.
 */
export function MobileBottomNav() {
  const pathname = usePathname() ?? "/";

  return (
    <nav
      aria-label="Mobile bottom navigation"
      className="fixed inset-x-0 bottom-0 z-50 border-t border-border-island bg-surface/95 backdrop-blur-md md:hidden"
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <ul className="grid grid-cols-5">
        {MOBILE_TABS.map((tab) => {
          const active = tab.match(pathname);
          return (
            <li key={tab.label}>
              <Link
                href={tab.href}
                className="flex min-h-14 flex-col items-center justify-center gap-0.5 px-1 py-1.5 text-[10px] font-semibold transition-colors active:bg-sand-subtle"
              >
                <span
                  className={
                    active
                      ? "flex h-7 w-10 items-center justify-center rounded-full bg-gold/30"
                      : "flex h-7 w-10 items-center justify-center rounded-full"
                  }
                >
                  <TabIcon icon={tab.icon} active={active} />
                </span>
                <span className={active ? "text-ocean" : "text-forest-muted"}>
                  {tab.label}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
