"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import ExploreOutlinedIcon from "@mui/icons-material/ExploreOutlined";
import Sidebar from "@/components/customer/Sidebar";
import { useCustomerActivity } from "@/hooks/useCustomerActivity";
import { requestReplay } from "@/features/push/tapLink";
import type { FeedItem } from "@/features/push/pushApi";
import { deleteCookie, getCookie } from "@/utils/cookieUtils";
import UpdateCard from "./_components/UpdateCard";
import ShopFilter, { type ShopOption } from "./_components/ShopFilter";
import UpdatesSkeleton from "./_components/UpdatesSkeleton";
import { groupByDay } from "./_utils/groupByDay";

export default function CustomerUpdatesPage() {
  const router = useRouter();
  const { status, rooms, feed, markRead } = useCustomerActivity();
  const [shop, setShop] = useState<string | null>(null);
  const [onlyUnread, setOnlyUnread] = useState(false);

  useEffect(() => {
    if (!getCookie("token")) router.replace("/customer/login");
  }, [router]);

  useEffect(() => {
    if (status === "unauthorized") {
      deleteCookie("token");
      router.replace("/customer/login");
    }
  }, [status, router]);

  const logos = useMemo(() => new Map(rooms.map((r) => [r.roomId, r.logoUrl])), [rooms]);

  const options: ShopOption[] = useMemo(() => {
    const byRoom = new Map<string, ShopOption>();
    for (const item of feed.items) {
      const existing = byRoom.get(item.roomId);
      if (existing) existing.count += 1;
      else byRoom.set(item.roomId, { roomId: item.roomId, shopName: item.shopName, logoUrl: logos.get(item.roomId) ?? null, count: 1 });
    }
    return [...byRoom.values()].sort((a, b) => b.count - a.count || a.shopName.localeCompare(b.shopName));
  }, [feed.items, logos]);

  const visible = useMemo(
    () => feed.items.filter((item) => (shop === null || item.roomId === shop) && (!onlyUnread || !item.read)),
    [feed.items, shop, onlyUnread],
  );
  const groups = useMemo(() => groupByDay(visible), [visible]);

  function play(item: FeedItem) {
    requestReplay({ sendId: item.sendId, receiptToken: item.receiptToken });
    markRead(item.sendId);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-(--color-bg-page) text-(--color-text-primary) lg:flex-row">
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {status === "loading" ? (
          <UpdatesSkeleton />
        ) : status === "error" ? (
          <p className="py-20 text-center text-(--color-text-secondary)">We couldn&apos;t load your updates. Please refresh and try again.</p>
        ) : (
          <div className="mx-auto w-full max-w-(--width-content-max)">
            <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
              <div>
                <h1 className="text-2xl font-bold">Updates</h1>
                <p className="mt-1 text-[14px] text-(--color-text-secondary)">Offers and news from the shops you&apos;ve joined, from the last 30 days.</p>
              </div>
              {feed.items.length > 0 && (
                <button
                  type="button"
                  onClick={() => setOnlyUnread((v) => !v)}
                  aria-pressed={onlyUnread}
                  className={`flex h-9 cursor-pointer items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors ${
                    onlyUnread
                      ? "border-(--color-brand-primary) bg-(--color-brand-primary-light) text-(--color-brand-primary)"
                      : "border-(--color-border-default) bg-(--color-bg-surface) text-(--color-text-secondary) hover:bg-(--color-bg-surface-hover)"
                  }`}
                >
                  Unread only
                  <span className="rounded-full bg-(--color-brand-primary) px-1.5 text-[11px] leading-5 text-white">{feed.unread}</span>
                </button>
              )}
            </div>

            {feed.items.length === 0 ? (
              <div className="flex flex-col items-center rounded-2xl border border-dashed border-(--color-border-default) bg-(--color-bg-surface) px-6 py-16 text-center">
                <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-(--color-brand-primary-light) text-(--color-brand-primary)">
                  <NotificationsNoneOutlinedIcon sx={{ fontSize: 28 }} />
                </span>
                <h2 className="text-[18px] font-bold">No updates yet</h2>
                <p className="mt-1 max-w-sm text-[14px] text-(--color-text-secondary)">
                  When a shop you&apos;ve joined sends an offer or news, it shows up here. Join a few shops to get started.
                </p>
                <Link
                  href="/customer/home"
                  className="mt-5 flex h-11 items-center gap-2 rounded-lg bg-(--color-brand-primary) px-5 text-[14px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover)"
                >
                  <ExploreOutlinedIcon sx={{ fontSize: 18 }} /> Discover shops
                </Link>
              </div>
            ) : (
              <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
                <div className="min-w-0">
                  <div className="mb-4 lg:hidden">
                    <ShopFilter layout="chips" options={options} selected={shop} total={feed.items.length} onSelect={setShop} />
                  </div>

                  {groups.length === 0 ? (
                    <p className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) px-6 py-12 text-center text-[14px] text-(--color-text-secondary)">
                      Nothing matches this filter.
                    </p>
                  ) : (
                    groups.map((group) => (
                      <section key={group.label} className="mb-6 last:mb-0">
                        <h2 className="mb-3 text-[12px] font-semibold tracking-wide text-(--color-text-hint) uppercase">{group.label}</h2>
                        <ul className="grid items-start gap-3 2xl:grid-cols-2">
                          {group.items.map((item) => (
                            <UpdateCard key={item.sendId} item={item} logoUrl={logos.get(item.roomId) ?? null} onPlay={play} />
                          ))}
                        </ul>
                      </section>
                    ))
                  )}
                </div>

                <aside className="sticky top-0 hidden lg:block">
                  <ShopFilter layout="list" options={options} selected={shop} total={feed.items.length} onSelect={setShop} />
                </aside>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
