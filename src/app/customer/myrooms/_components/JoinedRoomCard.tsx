import Link from "next/link";
import NotificationsActiveOutlinedIcon from "@mui/icons-material/NotificationsActiveOutlined";
import NotificationsOffOutlinedIcon from "@mui/icons-material/NotificationsOffOutlined";
import ExitToAppOutlinedIcon from "@mui/icons-material/ExitToAppOutlined";
import PeopleOutlinedIcon from "@mui/icons-material/PeopleOutlined";
import Avatar from "@/components/ui/Avatar";
import type { JoinedRoom } from "@/features/customer/rooms";
import { timeAgo } from "@/utils/timeAgo";
import { unreadLabel } from "../_utils/roomList";

interface Props {
  room: JoinedRoom;
  busy: boolean;
  onToggleMute: (room: JoinedRoom) => void;
  onLeave: (room: JoinedRoom) => void;
}

export default function JoinedRoomCard({ room, busy, onToggleMute, onLeave }: Props) {
  const muted = !room.notificationsEnabled;
  const hasUnread = room.unreadCount > 0;

  return (
    <li className="group relative">
      <article
        className={`flex flex-col rounded-2xl border bg-(--color-bg-surface) shadow-(--shadow-xs) transition-shadow hover:shadow-(--shadow-md) ${
          hasUnread ? "border-(--color-brand-primary-muted)" : "border-(--color-border-default)"
        }`}
      >
        <Link href={`/customer/room/${room.roomId}`} className="flex flex-1 gap-4 rounded-t-2xl p-4 sm:p-5" aria-label={`Open ${room.shopName}`}>
          <span className="relative shrink-0">
            <Avatar name={room.shopName} src={room.logoUrl} size="lg" />
            {hasUnread && (
              <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-(--color-danger-dot) px-1 text-[11px] leading-none font-bold text-white ring-2 ring-(--color-bg-surface)">
                {unreadLabel(room.unreadCount)}
              </span>
            )}
          </span>

          <span className="min-w-0 flex-1">
            <span className="flex items-start justify-between gap-3">
              <span className="min-w-0">
                <span className="block truncate text-[16px] font-bold text-(--color-text-primary)">{room.shopName}</span>
                <span className="flex items-center gap-1.5 text-[12px] text-(--color-text-secondary)">
                  <span className="truncate">{room.category}</span>
                  <span aria-hidden="true">·</span>
                  <span className="flex shrink-0 items-center gap-0.5">
                    <PeopleOutlinedIcon sx={{ fontSize: 13 }} /> {room.membersCount}
                  </span>
                </span>
              </span>
              {room.lastMessage && (
                <span className="shrink-0 text-[12px] text-(--color-text-hint)" suppressHydrationWarning>
                  {timeAgo(room.lastMessage.at)}
                </span>
              )}
            </span>

            <span className={`mt-2 line-clamp-2 block text-[14px] break-words ${hasUnread ? "font-medium text-(--color-text-primary)" : "text-(--color-text-secondary)"}`}>
              {room.lastMessage ? (
                <>
                  <span className="font-semibold">{room.lastMessage.fromShop ? "Shop: " : ""}</span>
                  {room.lastMessage.text}
                </>
              ) : (
                <span className="text-(--color-text-hint) italic">No messages yet. Say hello!</span>
              )}
            </span>
          </span>
        </Link>

        <div className="flex items-center justify-between gap-2 border-t border-(--color-border-default) px-3 py-2 sm:px-4">
          <button
            type="button"
            onClick={() => onToggleMute(room)}
            disabled={busy}
            aria-pressed={muted}
            className={`flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border-0 px-3 text-[13px] font-semibold transition-colors disabled:opacity-50 ${
              muted
                ? "bg-(--color-bg-page) text-(--color-text-secondary) hover:bg-(--color-bg-surface-hover)"
                : "bg-(--color-brand-primary-light) text-(--color-brand-primary) hover:opacity-90"
            }`}
          >
            {muted ? <NotificationsOffOutlinedIcon sx={{ fontSize: 17 }} /> : <NotificationsActiveOutlinedIcon sx={{ fontSize: 17 }} />}
            {muted ? "Muted" : "Notifications on"}
          </button>

          <button
            type="button"
            onClick={() => onLeave(room)}
            disabled={busy}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-transparent px-3 text-[13px] font-semibold text-(--color-text-secondary) transition-colors hover:bg-(--color-danger-light) hover:text-(--color-danger) disabled:opacity-50"
          >
            <ExitToAppOutlinedIcon sx={{ fontSize: 17 }} /> Leave
          </button>
        </div>
      </article>
    </li>
  );
}
