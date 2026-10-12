export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="mx-auto w-full max-w-[1400px] px-4 py-20 sm:px-6 lg:px-8">
      <span className="sr-only">Loading</span>
      <div className="mb-10 h-3 w-32 animate-pulse bg-linen" />
      <div className="grid grid-cols-2 gap-x-6 gap-y-12 md:grid-cols-3 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div key={index}>
            <div className="aspect-[4/5] w-full animate-pulse bg-linen" />
            <div className="mt-4 h-3.5 w-3/4 animate-pulse bg-linen" />
            <div className="mt-2 h-3 w-1/2 animate-pulse bg-parchment" />
          </div>
        ))}
      </div>
    </div>
  );
}
