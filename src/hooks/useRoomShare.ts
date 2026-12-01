"use client";

import { useCallback, useEffect, useState } from "react";
import { apiClient } from "@/utils/apiClient";
import { getCookie } from "@/utils/cookieUtils";

interface RoomShareInfo {
  inviteLink: string;
  shopName: string | null;
}

let cached: { token: string; info: Promise<RoomShareInfo | null> } | null = null;

/** The shop's invite link and name, looked up once per sign-in and shared by every page that offers them. */
function loadShareInfo(token: string): Promise<RoomShareInfo | null> {
  if (cached?.token === token) return cached.info;
  const info = apiClient
    .get<{ shop?: { shopName?: string }; room: { inviteLink: string } | null }>("/api/shop/me")
    .then((res) => (res.data.room ? { inviteLink: res.data.room.inviteLink, shopName: res.data.shop?.shopName ?? null } : null))
    .catch(() => {
      cached = null;
      return null;
    });
  cached = { token, info };
  return info;
}

/** Share-room state for pages that do not already know the invite link. */
export function useRoomShare() {
  const [shareInfo, setShareInfo] = useState<RoomShareInfo | null>(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const token = getCookie("shopkeeper_token");
    if (!token) return;
    let cancelled = false;
    loadShareInfo(token).then((info) => !cancelled && setShareInfo(info));
    return () => {
      cancelled = true;
    };
  }, []);

  const openShare = useCallback(() => setOpen(true), []);
  const closeShare = useCallback(() => setOpen(false), []);
  return { inviteLink: shareInfo?.inviteLink ?? null, shopName: shareInfo?.shopName ?? null, open, openShare, closeShare };
}
