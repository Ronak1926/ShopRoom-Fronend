"use client";

import { useCallback, useEffect, useState } from "react";
import { getFeed, type Feed } from "@/features/push/pushApi";
import { getJoinedRooms, type JoinedRoom } from "@/features/customer/rooms";

export type ActivityStatus = "loading" | "ready" | "error" | "unauthorized";

interface State {
  status: ActivityStatus;
  rooms: JoinedRoom[];
  feed: Feed;
}

const EMPTY_FEED: Feed = { items: [], unread: 0 };

/**
 * The customer's joined rooms and recent notifications, loaded together. `unauthorized` means the session is
 * gone (the page sends the person to the login page); `error` means a load failed for any other reason.
 */
export function useCustomerActivity() {
  const [state, setState] = useState<State>({ status: "loading", rooms: [], feed: EMPTY_FEED });

  useEffect(() => {
    let cancelled = false;
    Promise.all([getJoinedRooms(), getFeed()]).then(
      ([rooms, feed]) => {
        if (!cancelled) setState({ status: "ready", rooms, feed });
      },
      (err: unknown) => {
        if (cancelled) return;
        const unauthorized = (err as { response?: { status?: number } })?.response?.status === 401;
        setState((prev) => ({ ...prev, status: unauthorized ? "unauthorized" : "error" }));
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  /** Marks one update as read in the list (the server counts the open when the banner is replayed). */
  const markRead = useCallback((sendId: string) => {
    setState((prev) => {
      const target = prev.feed.items.find((item) => item.sendId === sendId);
      if (!target || target.read) return prev;
      return {
        ...prev,
        feed: { items: prev.feed.items.map((item) => (item.sendId === sendId ? { ...item, read: true } : item)), unread: Math.max(0, prev.feed.unread - 1) },
      };
    });
  }, []);

  return { ...state, markRead };
}
