"use client";

import Link from "next/link";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import Avatar from "@/components/ui/Avatar";
import type { FeedItem } from "@/features/push/pushApi";
import { timeAgo } from "@/utils/timeAgo";
import type { RoomCard } from "../types";
import RoomStrip from "./RoomStrip";

const NEAR_LIMIT = 8;
const ACTIVE_LIMIT = 8;

interface Props {
  updates: FeedItem[];
  rooms: RoomCard[];
  joiningRoomId: string | null;
  onJoin: (room: RoomCard) => void;
  onPlay: (item: FeedItem) => void;
}

export default function DiscoverHighlights({ updates, rooms, joiningRoomId, onJoin, onPlay }: Props) {
  const near = rooms
    .filter((r) => !r.isJoined && r.distanceKm !== null)
    .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
    .slice(0, NEAR_LIMIT);
  const nearIds = new Set(near.map((r) => r.roomId));
  const active = rooms.filter((r) => !r.isJoined && r.activeToday && !nearIds.has(r.roomId)).slice(0, ACTIVE_LIMIT);

  // Nothing to show means no block at all: an empty wrapper still adds its margin and nudges the page down.
  if (updates.length === 0 && near.length === 0 && active.length === 0) return null;

  return (
    <div className="mb-2">
      {updates.length > 0 && (
        <section className="mb-8" aria-label="Latest from your shops">
          <div className="mb-3 flex items-end justify-between gap-3">
            <div>
              <h2 className="text-[17px] font-bold text-(--color-text-primary)">Latest from your shops</h2>
              <p className="text-[13px] text-(--color-text-secondary)">Fresh offers and news from the shops you joined.</p>
            </div>
            <Link href="/customer/updates" className="shrink-0 text-[13px] font-semibold text-(--color-text-link) hover:underline">
              See all
            </Link>
          </div>
          <ul className="grid gap-3 md:grid-cols-3">
            {updates.map((item) => (
              <li key={item.sendId} className="flex flex-col gap-3 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-4 shadow-(--shadow-xs)">
                <div className="flex items-center gap-3">
                  <Avatar name={item.shopName} size="md" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-[14px] font-bold text-(--color-text-primary)">{item.shopName}</p>
                    <p className="text-[12px] text-(--color-text-hint)" suppressHydrationWarning>
                      {timeAgo(item.sentAt)}
                    </p>
                  </div>
                  {!item.read && <span aria-label="New" className="h-2.5 w-2.5 shrink-0 rounded-full bg-(--color-brand-primary)" />}
                </div>
                <p className="line-clamp-2 text-[14px] break-words text-(--color-text-secondary)">{item.message ?? "Sent you a notification"}</p>
                <button
                  type="button"
                  onClick={() => onPlay(item)}
                  className="mt-auto flex h-9 w-fit cursor-pointer items-center gap-1 rounded-lg border-0 bg-(--color-brand-primary-light) px-3 text-[13px] font-semibold text-(--color-brand-primary) transition-opacity hover:opacity-90"
                >
                  <PlayArrowRoundedIcon sx={{ fontSize: 18 }} /> Play banner
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      <RoomStrip title="Near you" subtitle="The closest shops you haven't joined yet." rooms={near} joiningRoomId={joiningRoomId} onJoin={onJoin} />
      <RoomStrip title="Busy today" subtitle="Shops that posted or chatted in the last day." rooms={active} joiningRoomId={joiningRoomId} onJoin={onJoin} />
    </div>
  );
}
