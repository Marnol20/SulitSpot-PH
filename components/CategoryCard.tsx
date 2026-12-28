import Link from "next/link";
import type { DiscoveryCategory } from "@/lib/categories";

export function CategoryCard({ category }: { category: DiscoveryCategory }) {
  return (
    <Link
      href={`/explore?category=${category.slug}`}
      className="group block h-full rounded-2xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ocean"
    >
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-border-island bg-surface shadow-xs transition-all duration-200 group-hover:-translate-y-0.5 group-hover:border-seaglass group-hover:shadow-md motion-reduce:transition-none motion-reduce:group-hover:translate-y-0">
        <div className="relative aspect-16/10 w-full overflow-hidden bg-sand">
          <img
            src={category.imageSrc}
            alt={category.imageAlt}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
          />
        </div>

        <div className="flex flex-1 flex-col p-5">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-ocean transition-colors group-hover:text-seaglass-text">
              {category.name}
            </h3>
            <span
              aria-hidden="true"
              className="text-sm font-medium text-forest-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:text-seaglass-text motion-reduce:transition-none"
            >
              &rarr;
            </span>
          </div>

          <p className="mt-2 text-sm leading-relaxed text-forest-secondary">
            {category.description}
          </p>

          <ul
            className="mt-4 flex flex-wrap gap-1.5 pt-1"
            aria-label={`${category.name} examples`}
          >
            {category.examples.map((item) => (
              <li
                key={item}
                className="rounded-full bg-sand-subtle px-2.5 py-1 text-xs font-medium text-forest"
              >
                {item}
              </li>
            ))}
          </ul>
        </div>
      </article>
    </Link>
  );
}
