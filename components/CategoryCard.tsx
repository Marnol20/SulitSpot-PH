import Link from "next/link";
import type { DiscoveryCategory } from "@/lib/categories";

function CategoryIcon({ icon }: { icon: DiscoveryCategory["icon"] }) {
  const common = "h-5 w-5 text-accent-600";

  switch (icon) {
    case "utensils":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M4 3v7a3 3 0 003 3v8M7 3v7M10 3v7M17 3v18m0-18c2.2 1 3 3.2 3 6.5S19.2 14 17 15" />
        </svg>
      );
    case "compass":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <circle cx="12" cy="12" r="9" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M15.5 8.5l-2 5-5 2 2-5 5-2z" />
        </svg>
      );
    case "map-pin":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 21s7-5.7 7-11a7 7 0 10-14 0c0 5.3 7 11 7 11z" />
          <circle cx="12" cy="10" r="2.5" />
        </svg>
      );
    case "calendar":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <rect x="3" y="5" width="18" height="16" rx="2" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M16 3v4M8 3v4M3 10h18" />
        </svg>
      );
    case "sparkles":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3l1.8 4.6L18.5 9.5l-4.7 1.9L12 16l-1.8-4.6L5.5 9.5l4.7-1.9L12 3zM5 18l.9 2.1L8 21l-2.1.9L5 24l-.9-2.1L2 21l2.1-.9L5 18z" />
        </svg>
      );
    case "scale":
      return (
        <svg aria-hidden="true" className={common} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v18m-7-4h14M6 7l-3 6h6L6 7zm12 0l-3 6h6l-3-6zM6 7h12" />
        </svg>
      );
  }
}

export function CategoryCard({ category }: { category: DiscoveryCategory }) {
  return (
    <Link
      href={`/explore?category=${category.slug}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent-600"
    >
      <article className="flex h-full flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-xs transition-colors group-hover:border-accent-600/50">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-50">
            <CategoryIcon icon={category.icon} />
          </div>
          <h3 className="text-base font-semibold text-navy-900 group-hover:text-accent-700">
            {category.name}
          </h3>
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600">
          {category.description}
        </p>

        <ul className="mt-4 flex flex-wrap gap-1.5" aria-label={`${category.name} examples`}>
          {category.examples.map((item) => (
            <li
              key={item}
              className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700"
            >
              {item}
            </li>
          ))}
        </ul>
      </article>
    </Link>
  );
}
