"use client";

import Link from "next/link";
import MarkEmailUnreadOutlinedIcon from "@mui/icons-material/MarkEmailUnreadOutlined";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import MapOutlinedIcon from "@mui/icons-material/MapOutlined";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import type { ReactNode } from "react";
import Avatar from "@/components/ui/Avatar";
import type { FeedItem } from "@/features/push/pushApi";
import { timeAgo } from "@/utils/timeAgo";
import type { RoomCard } from "../types";
import { greetingName } from "../_utils/greetingName";
import RoomStrip from "./RoomStrip";

const NEAR_LIMIT = 8;
const ACTIVE_LIMIT = 8;

interface Props {
  name: string;
  /** null while the activity is loading. */
  shopsJoined: number | null;
  unread: number | null;
  updates: FeedItem[];
  rooms: RoomCard[];
  joiningRoomId: string | null;
  onJoin: (room: RoomCard) => void;
  onPlay: (item: FeedItem) => void;
}

function greeting(now = new Date()): string {
  const hour = now.getHours();
  return hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
}

function Pill({ href, icon, children }: { href: string; icon: ReactNode; children: ReactNode }) {
  return (
    <Link
      href={href}
      className="flex h-9 items-center gap-2 rounded-full bg-white/15 px-3.5 text-[13px] font-semibold text-white ring-1 ring-white/20 transition-colors hover:bg-white/25"
    >
      {icon}
      {children}
    </Link>
  );
}

export default function DiscoverHighlights({ name, shopsJoined, unread, updates, rooms, joiningRoomId, onJoin, onPlay }: Props) {
  const first = greetingName(name);
  const near = rooms
    .filter((r) => !r.isJoined && r.distanceKm !== null)
    .sort((a, b) => (a.distanceKm ?? 0) - (b.distanceKm ?? 0))
    .slice(0, NEAR_LIMIT);
  const nearIds = new Set(near.map((r) => r.roomId));
  const active = rooms.filter((r) => !r.isJoined && r.activeToday && !nearIds.has(r.roomId)).slice(0, ACTIVE_LIMIT);

  return (
    <div className="mb-2">
      <section className="relative mb-6 overflow-hidden rounded-2xl bg-linear-to-br from-(--color-brand-primary) to-(--color-brand-primary-active) px-5 py-5 text-white shadow-(--shadow-brand-card) sm:px-7 sm:py-6">
        <span aria-hidden="true" className="pointer-events-none absolute -top-20 -right-12 h-56 w-56 rounded-full bg-white/8" />
        <span aria-hidden="true" className="pointer-events-none absolute -right-2 -bottom-24 h-48 w-48 rounded-full border border-white/10" />
        <div className="relative">
          <p className="text-[12px] font-semibold tracking-widest text-white/75 uppercase" suppressHydrationWarning>
            {greeting()}
          </p>
          <p className="mt-1 text-2xl leading-tight font-bold tracking-tight text-balance sm:text-[28px]">
            {first ? `Hi ${first}, see what's new near you` : "See what's new near you"}
          </p>
          <p className="mt-1.5 max-w-xl text-[14px] text-white/80">Offers from your shops, new rooms around you, and what is busy today.</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Pill href="/customer/updates" icon={<MarkEmailUnreadOutlinedIcon sx={{ fontSize: 18 }} />}>
              {unread === null ? "Updates" : unread > 0 ? `${unread} unread ${unread === 1 ? "update" : "updates"}` : "No unread updates"}
            </Pill>
            <Pill href="/customer/myrooms" icon={<StorefrontOutlinedIcon sx={{ fontSize: 18 }} />}>
              {shopsJoined === null ? "My shops" : `${shopsJoined} ${shopsJoined === 1 ? "shop" : "shops"} joined`}
            </Pill>
            <Pill href="/customer/map" icon={<MapOutlinedIcon sx={{ fontSize: 18 }} />}>
              Open map
            </Pill>
          </div>
        </div>
      </section>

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
