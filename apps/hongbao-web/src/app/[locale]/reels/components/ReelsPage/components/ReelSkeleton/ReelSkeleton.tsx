/** Placeholder in the shape of a reel card while the feed loads. */
const ReelSkeleton = () => (
  <div
    role="status"
    aria-busy
    className="flex h-full w-full items-center justify-center px-2 py-2 sm:py-4 lg:py-6"
  >
    <div className="relative h-full w-full overflow-hidden bg-gradient-to-b from-[#3d0f0f] via-[#2a0a0a] to-[#1a0d07] ring-1 ring-hongbao-gold-300/30 sm:aspect-[9/16] sm:w-auto sm:max-w-full">
      <div className="hb-reel-shimmer absolute inset-0" />
      <div className="absolute inset-x-4 bottom-7 flex flex-col gap-2.5 pr-16 lg:pr-0">
        <span className="h-4 w-16 rounded-full bg-hongbao-gold-300/30" />
        <span className="h-5 w-3/4 rounded-md bg-white/15" />
        <span className="h-4 w-1/2 rounded-md bg-white/10" />
        <span className="h-3 w-full rounded-md bg-white/10" />
        <span className="h-3 w-2/3 rounded-md bg-white/10" />
      </div>
      <div className="absolute bottom-24 right-3 flex flex-col gap-5 lg:hidden">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} className="h-12 w-12 rounded-full bg-white/10" />
        ))}
      </div>
    </div>
  </div>
);

export default ReelSkeleton;
