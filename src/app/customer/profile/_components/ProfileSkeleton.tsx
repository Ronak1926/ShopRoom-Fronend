const block = "animate-pulse rounded bg-(--color-bg-surface-hover)";

function CardSkeleton({ height }: { height: string }) {
  return <div className={`${block} ${height} rounded-2xl`} />;
}

export default function ProfileSkeleton() {
  return (
    <div className="mx-auto w-full max-w-(--width-content-max)" aria-busy="true" aria-label="Loading your profile">
      <div className="overflow-hidden rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface)">
        <div className={`${block} h-28 rounded-none sm:h-32`} />
        <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:px-8">
          <div className={`${block} -mt-12 h-24 w-24 shrink-0 rounded-full ring-4 ring-(--color-bg-surface) sm:-mt-14`} />
          <div className="flex flex-col gap-2 pb-1">
            <div className={`${block} h-6 w-48`} />
            <div className={`${block} h-4 w-64 max-w-full`} />
          </div>
        </div>
        <div className="flex gap-2 border-t border-(--color-border-default) px-5 py-4 sm:px-8">
          <div className={`${block} h-7 w-36 rounded-full`} />
          <div className={`${block} h-7 w-36 rounded-full`} />
        </div>
      </div>
      <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
        <div className="flex flex-col gap-6">
          <CardSkeleton height="h-72" />
          <CardSkeleton height="h-40" />
          <CardSkeleton height="h-56" />
        </div>
        <div className="flex flex-col gap-6">
          <CardSkeleton height="h-48" />
          <CardSkeleton height="h-40" />
          <CardSkeleton height="h-44" />
        </div>
      </div>
    </div>
  );
}
