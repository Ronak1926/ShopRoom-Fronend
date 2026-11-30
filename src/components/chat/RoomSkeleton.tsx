import ChatSkeleton from "./ChatSkeleton";

const block = "animate-pulse rounded bg-(--color-bg-surface-hover)";

/** The whole room page (header, conversation, composer) while the room details load. */
export default function RoomSkeleton() {
  return (
    <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-(--color-bg-page)" aria-busy="true" aria-label="Loading room">
      <div className="flex shrink-0 items-center gap-3 border-b border-(--color-border-default) bg-(--color-bg-surface) px-4 py-2.5 sm:px-5">
        <div className={`${block} h-12 w-12 shrink-0 rounded-full`} />
        <div className="flex flex-col gap-2">
          <div className={`${block} h-4 w-36`} />
          <div className={`${block} h-3 w-28`} />
        </div>
        <div className={`${block} ml-auto hidden h-10 w-72 rounded-xl sm:block`} />
      </div>
      <div className="min-h-0 flex-1 overflow-hidden px-3 py-4 sm:px-5">
        <div className="mx-auto w-full max-w-(--width-content-max)">
          <ChatSkeleton />
        </div>
      </div>
      <div className="shrink-0 border-t border-(--color-border-default) bg-(--color-bg-surface) px-3 py-3 sm:px-5">
        <div className={`${block} mx-auto h-11 w-full max-w-(--width-content-max) rounded-2xl`} />
      </div>
    </div>
  );
}
