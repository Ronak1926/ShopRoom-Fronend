"use client";

import { useEffect, useState } from "react";
import SearchOutlinedIcon from "@mui/icons-material/SearchOutlined";
import NearMeOutlinedIcon from "@mui/icons-material/NearMeOutlined";
import CalendarTodayOutlinedIcon from "@mui/icons-material/CalendarTodayOutlined";
import Avatar from "@/components/ui/Avatar";
import StatusDot from "@/components/ui/StatusDot";
import { apiClient } from "@/utils/apiClient";
import { getCookie } from "@/utils/cookieUtils";
import type { Role } from "@/lib/socket";

interface Member {
  customerId: string;
  customerName: string;
  joinedAt: string;
  distanceKm: number | null;
}

interface MembersResponse {
  members: Member[];
  total: number;
}

interface MembersPanelProps {
  roomId: string;
  role: Role;
  onlineCustomerIds: string[];
}

const COOKIE_BY_ROLE: Record<Role, string> = {
  customer: "token",
  shopkeeper: "shopkeeper_token",
};

const SKELETON_CARDS = [0, 1, 2, 3, 4, 5];
const block = "animate-pulse rounded bg-(--color-bg-surface-hover)";

function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function MembersSkeleton() {
  return (
    <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4" aria-busy="true" aria-label="Loading members">
      {SKELETON_CARDS.map((i) => (
        <div key={i} className="flex items-center gap-3 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-3.5">
          <div className={`${block} h-12 w-12 shrink-0 rounded-full`} />
          <div className="flex flex-1 flex-col gap-2">
            <div className={`${block} h-4 w-32`} />
            <div className={`${block} h-3 w-20`} />
            <div className={`${block} h-3 w-full`} />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * The room's member list: a searchable grid of cards that shows each member's
 * presence, distance from the shop and join date right on the card. It fills the
 * page's width on a desktop and becomes one scrolling column on a phone.
 */
export default function MembersPanel({ roomId, role, onlineCustomerIds }: MembersPanelProps) {
  const [members, setMembers] = useState<Member[]>([]);
  const [totalMembers, setTotalMembers] = useState(0);
  const [loadedPages, setLoadedPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);
  const [moreFailed, setMoreFailed] = useState(false);
  const [search, setSearch] = useState("");

  useEffect(() => {
    let cancelled = false;
    const request = getCookie(COOKIE_BY_ROLE[role])
      ? apiClient.get<MembersResponse>(`/api/rooms/${roomId}/members`, { params: { page: 0 } })
      : Promise.reject(new Error("Not signed in"));

    request
      .then((res) => {
        if (cancelled) return;
        setMembers(res.data.members);
        setTotalMembers(res.data.total);
        setLoadedPages(1);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [roomId, role, attempt]);

  function retry() {
    setFailed(false);
    setLoading(true);
    setAttempt((n) => n + 1);
  }

  async function showMore() {
    setLoadingMore(true);
    setMoreFailed(false);
    try {
      const res = await apiClient.get<MembersResponse>(`/api/rooms/${roomId}/members`, { params: { page: loadedPages } });
      setMembers((prev) => {
        const seen = new Set(prev.map((m) => m.customerId));
        return [...prev, ...res.data.members.filter((m) => !seen.has(m.customerId))];
      });
      setTotalMembers(res.data.total);
      setLoadedPages((n) => n + 1);
    } catch {
      setMoreFailed(true);
    } finally {
      setLoadingMore(false);
    }
  }

  const onlineIds = new Set(onlineCustomerIds);
  const query = search.trim().toLowerCase();
  const filtered = query ? members.filter((m) => m.customerName.toLowerCase().includes(query)) : members;
  const hasMore = members.length < totalMembers;

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-(--color-bg-page)">
      <div className="shrink-0 border-b border-(--color-border-default) bg-(--color-bg-surface)">
        <div className="mx-auto flex w-full max-w-(--width-content-max) flex-col gap-3 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div>
            <h2 className="flex items-center gap-2 text-[15px] font-bold text-(--color-text-primary)">
              Members
              <span className="rounded-full bg-(--color-brand-primary-light) px-2 py-0.5 text-xs font-semibold text-(--color-brand-primary)">
                {totalMembers}
              </span>
            </h2>
            <p className="mt-0.5 flex items-center gap-1.5 text-xs text-(--color-text-secondary)">
              <StatusDot status="online" size={7} />
              {onlineIds.size} online now
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <SearchOutlinedIcon
              sx={{ fontSize: 18, color: "var(--color-text-hint)" }}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2"
            />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search members..."
              aria-label="Search members"
              className="h-10 w-full rounded-xl border border-(--color-border-default) bg-(--color-bg-page) pr-3 pl-9 text-base text-(--color-text-primary) outline-none transition-colors placeholder:text-(--color-text-hint) focus:border-(--color-brand-primary) sm:text-sm"
            />
          </div>
        </div>
      </div>

      <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="mx-auto w-full max-w-(--width-content-max) p-4 sm:p-6">
          {loading && <MembersSkeleton />}

          {!loading && failed && (
            <div className="flex flex-col items-center gap-3 py-12 text-center">
              <p className="text-sm text-(--color-text-secondary)">We couldn&apos;t load the members.</p>
              <button
                type="button"
                onClick={retry}
                className="h-9 cursor-pointer rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-4 text-[13px] font-semibold text-(--color-brand-primary) hover:bg-(--color-brand-primary-light)"
              >
                Try again
              </button>
            </div>
          )}

          {!loading && !failed && filtered.length === 0 && (
            <p className="py-12 text-center text-sm text-(--color-text-hint)">
              {query ? `No members match "${search.trim()}".` : "No members yet."}
            </p>
          )}

          {!loading && !failed && filtered.length > 0 && (
            <ul className="m-0 grid list-none gap-3 p-0 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4">
              {filtered.map((m) => {
                const online = onlineIds.has(m.customerId);
                return (
                  <li
                    key={m.customerId}
                    className="flex items-center gap-3 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-3.5 transition-shadow hover:shadow-(--shadow-md)"
                  >
                    <Avatar name={m.customerName} size="lg" status={online ? "online" : "offline"} />
                    <div className="min-w-0 flex-1">
                      <p className="m-0 truncate text-[14px] font-semibold text-(--color-text-primary)">{m.customerName}</p>
                      <p className={`m-0 text-xs ${online ? "font-medium text-(--color-success)" : "text-(--color-text-hint)"}`}>
                        {online ? "Active now" : "Offline"}
                      </p>
                      <p className="mt-1.5 mb-0 flex flex-wrap items-center gap-x-3 gap-y-1 text-[12px] text-(--color-text-secondary)">
                        <span className="flex items-center gap-1">
                          <NearMeOutlinedIcon sx={{ fontSize: 14 }} />
                          {m.distanceKm !== null ? `${m.distanceKm} km away` : "Distance not shared"}
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarTodayOutlinedIcon sx={{ fontSize: 13 }} />
                          Joined {formatDate(m.joinedAt)}
                        </span>
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {!loading && !failed && hasMore && (
            <div className="mt-5 flex justify-center">
              <button
                type="button"
                onClick={showMore}
                disabled={loadingMore}
                className="h-10 cursor-pointer rounded-xl border border-(--color-border-default) bg-(--color-bg-surface) px-5 text-[13px] font-semibold text-(--color-brand-primary) transition-colors hover:bg-(--color-brand-primary-light) disabled:cursor-not-allowed disabled:opacity-60"
              >
                {loadingMore ? "Loading..." : moreFailed ? "Couldn't load more — try again" : `Show more (${totalMembers - members.length} left)`}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
