"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import FavoriteBorderOutlinedIcon from "@mui/icons-material/FavoriteBorderOutlined";
import Sidebar from "@/components/customer/Sidebar";
import { getJoinedRooms, leaveRoom, setRoomMuted, type JoinedRoom } from "@/features/customer/rooms";
import { deleteCookie, getCookie } from "@/utils/cookieUtils";
import JoinedRoomCard from "./_components/JoinedRoomCard";
import LeaveRoomDialog from "./_components/LeaveRoomDialog";
import MyRoomsSkeleton from "./_components/MyRoomsSkeleton";
import { SORT_LABELS, filterRooms, sortRooms, totalUnread, type RoomSort } from "./_utils/roomList";

type Load = "loading" | "ready" | "error";

const statusOf = (err: unknown) => (err as { response?: { status?: number } })?.response?.status;

export default function MyRoomsPage() {
  const router = useRouter();
  const [rooms, setRooms] = useState<JoinedRoom[]>([]);
  const [load, setLoad] = useState<Load>("loading");
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<RoomSort>("recent");
  const [busyRoom, setBusyRoom] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [leaving, setLeaving] = useState<JoinedRoom | null>(null);
  const [leaveError, setLeaveError] = useState<string | null>(null);
  const [leaveBusy, setLeaveBusy] = useState(false);

  useEffect(() => {
    if (!getCookie("token")) {
      router.replace("/customer/login");
      return;
    }
    getJoinedRooms().then(
      (next) => {
        setRooms(next);
        setLoad("ready");
      },
      (err: unknown) => {
        if (statusOf(err) === 401) {
          deleteCookie("token");
          router.replace("/customer/login");
        } else {
          setLoad("error");
        }
      },
    );
  }, [router]);

  const visible = useMemo(() => sortRooms(filterRooms(rooms, query), sort), [rooms, query, sort]);
  const unread = useMemo(() => totalUnread(rooms), [rooms]);

  async function toggleMute(room: JoinedRoom) {
    const muted = room.notificationsEnabled; // switching to muted when currently on
    setNotice(null);
    setBusyRoom(room.roomId);
    setRooms((prev) => prev.map((r) => (r.roomId === room.roomId ? { ...r, notificationsEnabled: !muted } : r)));
    try {
      await setRoomMuted(room.roomId, muted);
    } catch {
      setRooms((prev) => prev.map((r) => (r.roomId === room.roomId ? { ...r, notificationsEnabled: muted } : r)));
      setNotice(`We couldn't change notifications for ${room.shopName}. Please try again.`);
    } finally {
      setBusyRoom(null);
    }
  }

  async function confirmLeave() {
    if (!leaving) return;
    setLeaveBusy(true);
    setLeaveError(null);
    try {
      await leaveRoom(leaving.roomId);
      setRooms((prev) => prev.filter((r) => r.roomId !== leaving.roomId));
      setLeaving(null);
    } catch {
      setLeaveError("We couldn't leave this room right now. Please try again.");
    } finally {
      setLeaveBusy(false);
    }
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-(--color-bg-page) text-(--color-text-primary) lg:flex-row">
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {load === "loading" ? (
          <MyRoomsSkeleton />
        ) : load === "error" ? (
          <p className="py-20 text-center text-(--color-text-secondary)">We couldn&apos;t load your rooms. Please refresh and try again.</p>
        ) : (
          <div className="mx-auto w-full max-w-(--width-content-max)">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">My Rooms</h1>
                <p className="mt-1 text-[14px] text-(--color-text-secondary)">
                  {rooms.length === 0
                    ? "Shops you join show up here."
                    : `${rooms.length} ${rooms.length === 1 ? "shop" : "shops"}${unread > 0 ? ` · ${unread > 99 ? "99+" : unread} unread` : " · all caught up"}`}
                </p>
              </div>
              <Link
                href="/customer/home"
                className="flex h-10 items-center gap-2 rounded-lg bg-(--color-brand-primary-light) px-4 text-[13px] font-semibold text-(--color-brand-primary) transition-opacity hover:opacity-90"
              >
                <ExploreOutlinedIcon sx={{ fontSize: 18 }} /> Find more shops
              </Link>
            </div>

            {rooms.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-(--color-border-default) bg-(--color-bg-surface) px-6 py-16 text-center">
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-(--color-brand-primary-light) text-(--color-brand-primary)">
                  <FavoriteBorderOutlinedIcon sx={{ fontSize: 28 }} />
                </span>
                <h2 className="text-[18px] font-bold">You haven&apos;t joined any shops yet</h2>
                <p className="mt-1 max-w-sm text-[14px] text-(--color-text-secondary)">Join a shop to get its offers, chat with the owner and hear about new arrivals first.</p>
                <Link
                  href="/customer/home"
                  className="mt-5 flex h-11 items-center gap-2 rounded-lg bg-(--color-brand-primary) px-5 text-[14px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover)"
                >
                  <ExploreOutlinedIcon sx={{ fontSize: 18 }} /> Discover shops
                </Link>
              </div>
            ) : (
              <>
                <div className="mb-5 flex flex-col gap-3 sm:flex-row">
                  <label className="relative flex-1">
                    <span className="sr-only">Search your shops</span>
                    <SearchOutlinedIcon className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-(--color-text-hint)" sx={{ fontSize: 20 }} />
                    <input
                      type="search"
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder="Search your shops"
                      className="h-11 w-full rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) pr-4 pl-11 text-[14px] outline-none focus:border-(--color-brand-primary) focus:ring-2 focus:ring-(--color-brand-primary)/15"
                    />
                  </label>
                  <label className="flex items-center gap-2 text-[13px] text-(--color-text-secondary)">
                    <span className="shrink-0">Sort by</span>
                    <select
                      value={sort}
                      onChange={(e) => setSort(e.target.value as RoomSort)}
                      className="h-11 w-full cursor-pointer rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3 text-[14px] text-(--color-text-primary) outline-none focus:border-(--color-brand-primary) sm:w-auto"
                    >
                      {(Object.keys(SORT_LABELS) as RoomSort[]).map((key) => (
                        <option key={key} value={key}>
                          {SORT_LABELS[key]}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                {notice && (
                  <p role="alert" className="mb-4 rounded-lg bg-(--color-danger-light) px-4 py-3 text-[13px] text-(--color-danger)">
                    {notice}
                  </p>
                )}

                {visible.length === 0 ? (
                  <p className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) px-6 py-12 text-center text-[14px] text-(--color-text-secondary)">
                    No shops match &ldquo;{query.trim()}&rdquo;.
                  </p>
                ) : (
                  <ul className="grid gap-4 md:grid-cols-2 2xl:grid-cols-3">
                    {visible.map((room) => (
                      <JoinedRoomCard
                        key={room.roomId}
                        room={room}
                        busy={busyRoom === room.roomId}
                        onToggleMute={toggleMute}
                        onLeave={(r) => {
                          setLeaveError(null);
                          setLeaving(r);
                        }}
                      />
                    ))}
                  </ul>
                )}
              </>
            )}
          </div>
        )}
      </div>

      {leaving && (
        <LeaveRoomDialog
          shopName={leaving.shopName}
          leaving={leaveBusy}
          error={leaveError}
          onConfirm={confirmLeave}
          onCancel={() => setLeaving(null)}
        />
      )}
    </div>
  );
}
