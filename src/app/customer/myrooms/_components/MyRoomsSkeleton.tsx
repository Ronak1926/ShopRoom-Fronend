const block = "animate-pulse rounded bg-(--color-bg-surface-hover)";

export default function MyRoomsSkeleton() {
  return (
    <div className="mx-auto w-full max-w-(--width-content-max)" aria-busy="true" aria-label="Loading your rooms">
      <div className={`${block} mb-2 h-8 w-40`} />
      <div className={`${block} mb-6 h-4 w-56`} />
      <div className={`${block} mb-5 h-11 w-full rounded-lg`} />
      <div className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface)">
            <div className="flex gap-4 p-5">
              <div className={`${block} h-12 w-12 shrink-0 rounded-full`} />
              <div className="flex flex-1 flex-col gap-2">
                <div className={`${block} h-5 w-40`} />
                <div className={`${block} h-3 w-28`} />
                <div className={`${block} mt-1 h-4 w-full`} />
              </div>
            </div>
            <div className="flex justify-between border-t border-(--color-border-default) px-4 py-2">
              <div className={`${block} h-9 w-36 rounded-lg`} />
              <div className={`${block} h-9 w-20 rounded-lg`} />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
