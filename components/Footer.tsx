export function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-navy-950 text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          <div>
            <p className="text-base font-bold text-white">
              SulitSpot <span className="text-accent-600">PH</span>
            </p>
            <p className="mt-2 max-w-xs text-sm leading-relaxed text-slate-400">
              A practical discovery platform helping Filipino consumers find worthwhile
              places, activities, events, and transparent prices.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Initial Coverage</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Starting with all 53 Cebu Local Government Units (3 highly urbanized cities,
              6 component cities, and 44 municipalities) before expanding nationwide.
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white">Data Transparency</h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-400">
              Listings will be curated with verified sources and last-verified dates. Any
              demo cards shown during early development are clearly labeled.
            </p>
          </div>
        </div>

        <div className="mt-8 flex flex-col gap-2 border-t border-navy-800 pt-6 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>&copy; {new Date().getFullYear()} SulitSpot PH. All rights reserved.</p>
          <p>Milestone 1 · Foundation Build</p>
        </div>
      </div>
    </footer>
  );
}
