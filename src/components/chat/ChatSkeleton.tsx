const line = "animate-pulse rounded bg-(--color-bg-surface-hover)";

const ROWS: { own: boolean; width: string; lines: number }[] = [
  { own: false, width: "w-56", lines: 2 },
  { own: false, width: "w-72", lines: 1 },
  { own: true, width: "w-48", lines: 1 },
  { own: false, width: "w-64", lines: 2 },
  { own: true, width: "w-60", lines: 2 },
];

/** Placeholder bubbles for the message feed while the conversation loads. */
export default function ChatSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy="true" aria-label="Loading conversation">
      {ROWS.map((row, i) => (
        <div key={i} className={`flex items-end gap-2 ${row.own ? "justify-end" : ""}`}>
          {!row.own && <div className={`${line} h-8 w-8 shrink-0 rounded-full`} />}
          <div className={`flex max-w-5/6 flex-col gap-2 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-3.5 ${row.width}`}>
            {Array.from({ length: row.lines }, (_, n) => (
              <div key={n} className={`${line} h-3 ${n === 0 ? "w-full" : "w-2/3"}`} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
