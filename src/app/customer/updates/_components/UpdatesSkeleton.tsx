const block = "animate-pulse rounded bg-(--color-bg-surface-hover)";

export default function UpdatesSkeleton() {
  return (
    <div className="mx-auto w-full max-w-(--width-content-max)" aria-busy="true" aria-label="Loading updates">
      <div className={`${block} mb-2 h-8 w-40`} />
      <div className={`${block} mb-6 h-4 w-72 max-w-full`} />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="flex flex-col gap-3">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex gap-4 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-5">
              <div className={`${block} h-12 w-12 shrink-0 rounded-full`} />
              <div className="flex flex-1 flex-col gap-2">
                <div className={`${block} h-4 w-40`} />
                <div className={`${block} h-3 w-24`} />
                <div className={`${block} h-4 w-full`} />
                <div className={`${block} mt-1 h-9 w-48 rounded-lg`} />
              </div>
            </div>
          ))}
        </div>
        <div className={`${block} hidden h-56 rounded-2xl lg:block`} />
      </div>
    </div>
  );
}
