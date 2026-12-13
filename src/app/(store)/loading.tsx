/** Shown while a store page that isn't ready yet loads (most pages are prebuilt and skip this). */
export default function StoreLoading() {
  return (
    <div className="mx-auto max-w-7xl px-4 pt-8 pb-20 sm:px-6" aria-busy="true" aria-label="Loading">
      <div className="bg-subtle h-3 w-40 animate-pulse rounded" />
      <div className="bg-subtle mt-5 h-9 w-72 max-w-full animate-pulse rounded" />
      <div className="mt-10 grid grid-cols-2 gap-3 sm:gap-4 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }, (_, i) => (
          <div key={i} className="bg-subtle aspect-[4/5] animate-pulse rounded-[16px]" />
        ))}
      </div>
    </div>
  );
}
