import NearMeOutlinedIcon from "@mui/icons-material/NearMeOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import Avatar from "@/components/ui/Avatar";
import { formatCount, type RoomCard } from "../types";

interface Props {
  title: string;
  subtitle: string;
  rooms: RoomCard[];
  joiningRoomId: string | null;
  onJoin: (room: RoomCard) => void;
}

/** A row of compact shop cards that scrolls sideways, for a short "worth a look" list. */
export default function RoomStrip({ title, subtitle, rooms, joiningRoomId, onJoin }: Props) {
  if (rooms.length === 0) return null;

  return (
    <section className="mb-8" aria-label={title}>
      <div className="mb-3">
        <h2 className="text-[17px] font-bold text-(--color-text-primary)">{title}</h2>
        <p className="text-[13px] text-(--color-text-secondary)">{subtitle}</p>
      </div>
      <ul className="-mx-5 flex snap-x gap-3 overflow-x-auto px-5 pb-2">
        {rooms.map((room) => (
          <li key={room.roomId} className="w-64 shrink-0 snap-start">
            <article className="flex h-full flex-col gap-3 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-4 shadow-(--shadow-xs) transition-shadow hover:shadow-(--shadow-md)">
              <div className="flex items-center gap-3">
                <Avatar name={room.shopName} src={room.logoUrl} size="lg" />
                <div className="min-w-0">
                  <p className="truncate text-[15px] font-bold text-(--color-text-primary)">{room.shopName}</p>
                  <p className="truncate text-[12px] text-(--color-text-secondary)">{room.category}</p>
                </div>
              </div>
              <p className="flex items-center gap-3 text-[12px] text-(--color-text-secondary)">
                {room.distanceKm !== null && (
                  <span className="flex items-center gap-1">
                    <NearMeOutlinedIcon sx={{ fontSize: 14 }} /> {room.distanceKm} km
                  </span>
                )}
                <span className="flex items-center gap-1">
                  <PeopleOutlinedIcon sx={{ fontSize: 14 }} /> {formatCount(room.membersCount)}
                </span>
                {room.activeToday && <span className="rounded-full bg-(--color-success-light) px-2 py-0.5 font-semibold text-(--color-success-text)">Active today</span>}
              </p>
              <button
                type="button"
                onClick={() => onJoin(room)}
                disabled={joiningRoomId === room.roomId}
                className="mt-auto h-10 cursor-pointer rounded-lg border-0 bg-(--color-brand-primary) text-[13px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover) disabled:opacity-60"
              >
                {joiningRoomId === room.roomId ? "Joining…" : "Join room"}
              </button>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
