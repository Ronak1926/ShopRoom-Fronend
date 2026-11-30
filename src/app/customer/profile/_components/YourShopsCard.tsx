import Link from "next/link";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import ChevronRightOutlinedIcon from "@mui/icons-material/ChevronRightOutlined";
import Avatar from "@/components/ui/Avatar";
import type { JoinedRoom } from "@/features/customer/rooms";

const SHOWN = 5;
const JOINED = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "short", year: "numeric" });

interface Props {
  /** null while loading. */
  rooms: JoinedRoom[] | null;
}

export default function YourShopsCard({ rooms }: Props) {
  const recent = rooms ? [...rooms].sort((a, b) => b.joinedAt.localeCompare(a.joinedAt)).slice(0, SHOWN) : null;

  return (
    <section className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-5 shadow-(--shadow-xs) sm:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-bold text-(--color-text-primary)">Your shops</h2>
        {rooms && rooms.length > 0 && (
          <Link href="/customer/myrooms" className="text-[13px] font-semibold text-(--color-text-link) hover:underline">
            See all ({rooms.length})
          </Link>
        )}
      </div>

      {recent === null ? (
        <div className="flex animate-pulse flex-col gap-3" aria-busy="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-(--color-bg-surface-hover)" />
          ))}
        </div>
      ) : recent.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-[14px] text-(--color-text-secondary)">You haven&apos;t joined any shops yet. Join one to get its offers and chat with the owner.</p>
          <Link
            href="/customer/home"
            className="flex h-10 items-center gap-2 rounded-lg bg-(--color-brand-primary-light) px-4 text-[13px] font-semibold text-(--color-brand-primary) transition-opacity hover:opacity-90"
          >
            <ExploreOutlinedIcon sx={{ fontSize: 18 }} /> Discover shops
          </Link>
        </div>
      ) : (
        <ul className="flex flex-col">
          {recent.map((room) => (
            <li key={room.roomId} className="border-t border-(--color-border-default) first:border-t-0">
              <Link href={`/customer/room/${room.roomId}`} className="flex items-center gap-3 rounded-lg py-3 transition-colors hover:bg-(--color-bg-page) sm:px-2">
                <Avatar name={room.shopName} src={room.logoUrl} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-(--color-text-primary)">{room.shopName}</span>
                  <span className="block truncate text-[12px] text-(--color-text-secondary)">
                    {room.category} <span aria-hidden="true">·</span> joined <span suppressHydrationWarning>{JOINED.format(new Date(room.joinedAt))}</span>
                  </span>
                </span>
                <ChevronRightOutlinedIcon sx={{ fontSize: 18 }} className="shrink-0 text-(--color-text-hint)" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
