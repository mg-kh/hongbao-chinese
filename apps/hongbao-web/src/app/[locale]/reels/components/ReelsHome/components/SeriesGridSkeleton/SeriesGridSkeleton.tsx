/** Poster-shaped placeholders while the series load. */
const SeriesGridSkeleton = () => (
  <div
    role="status"
    aria-busy
    className="grid grid-cols-2 gap-x-3 gap-y-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
  >
    {Array.from({ length: 10 }, (_, i) => (
      <div key={i} className="flex flex-col gap-2">
        <div className="relative aspect-[9/16] overflow-hidden rounded-2xl bg-hongbao-red-50 dark:bg-white/5">
          <div className="hb-reel-shimmer absolute inset-0" />
        </div>
        <span className="h-4 w-4/5 rounded-md bg-hongbao-red-50 dark:bg-white/5" />
        <span className="h-3 w-1/2 rounded-md bg-hongbao-red-50 dark:bg-white/5" />
      </div>
    ))}
  </div>
);

export default SeriesGridSkeleton;
