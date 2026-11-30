"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Avatar from "@/components/ui/Avatar";
import Switch from "@/components/ui/Switch";
import { getJoinedRooms, setRoomMuted, type JoinedRoom } from "@/features/customer/rooms";
import SettingsCard from "./SettingsCard";

type Load = "loading" | "ready" | "error";

export default function ShopNotificationsCard() {
  const [rooms, setRooms] = useState<JoinedRoom[]>([]);
  const [load, setLoad] = useState<Load>("loading");
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getJoinedRooms().then(
      (next) => {
        if (cancelled) return;
        setRooms([...next].sort((a, b) => a.shopName.localeCompare(b.shopName)));
        setLoad("ready");
      },
      () => {
        if (!cancelled) setLoad("error");
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  async function change(room: JoinedRoom, on: boolean) {
    setError(null);
    setBusy(room.roomId);
    setRooms((prev) => prev.map((r) => (r.roomId === room.roomId ? { ...r, notificationsEnabled: on } : r)));
    try {
      await setRoomMuted(room.roomId, !on);
    } catch {
      setRooms((prev) => prev.map((r) => (r.roomId === room.roomId ? { ...r, notificationsEnabled: !on } : r)));
      setError(`We couldn't change ${room.shopName}. Please try again.`);
    } finally {
      setBusy(null);
    }
  }

  const mutedCount = rooms.filter((r) => !r.notificationsEnabled).length;

  return (
    <SettingsCard
      title="Notifications by shop"
      description={load === "ready" && rooms.length > 0 ? `${rooms.length - mutedCount} of ${rooms.length} shops can send you notifications.` : "Turn individual shops on or off."}
    >
      {load === "loading" ? (
        <div className="flex animate-pulse flex-col gap-3" aria-busy="true" aria-label="Loading your shops">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-12 rounded-lg bg-(--color-bg-surface-hover)" />
          ))}
        </div>
      ) : load === "error" ? (
        <p className="text-[14px] text-(--color-text-secondary)">We couldn&apos;t load your shops. Please refresh and try again.</p>
      ) : rooms.length === 0 ? (
        <p className="text-[14px] text-(--color-text-secondary)">
          You haven&apos;t joined any shops yet.{" "}
          <Link href="/customer/home" className="font-semibold text-(--color-text-link) hover:underline">
            Discover shops
          </Link>
        </p>
      ) : (
        <>
          {error && (
            <p role="alert" className="mb-3 rounded-lg bg-(--color-danger-light) px-3 py-2 text-[13px] text-(--color-danger)">
              {error}
            </p>
          )}
          <ul className="max-h-96 overflow-y-auto">
            {rooms.map((room) => (
              <li key={room.roomId} className="flex items-center gap-3 border-t border-(--color-border-default) py-3 first:border-t-0 first:pt-0">
                <Avatar name={room.shopName} src={room.logoUrl} size="md" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-(--color-text-primary)">{room.shopName}</span>
                  <span className="block truncate text-[12px] text-(--color-text-secondary)">{room.category}</span>
                </span>
                <Switch checked={room.notificationsEnabled} onChange={(on) => change(room, on)} disabled={busy === room.roomId} label={`Notifications from ${room.shopName}`} />
              </li>
            ))}
          </ul>
        </>
      )}
    </SettingsCard>
  );
}
