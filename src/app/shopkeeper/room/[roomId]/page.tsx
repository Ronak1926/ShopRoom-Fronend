"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import Sidebar from "@/components/shopkeeper/Sidebar";
import MyRoom from "./_components/MyRoom";
import RoomSkeleton from "@/components/chat/RoomSkeleton";
import { prefetchRoomMessages } from "@/hooks/useRoomChat";
import { apiClient } from "../../../../utils/apiClient";
import { getCookie } from "../../../../utils/cookieUtils";
import type { RoomDetails } from "@/components/chat/types";

export default function RoomPage() {
  const router = useRouter();
  const params = useParams<{ roomId: string }>();
  const [room, setRoom] = useState<RoomDetails | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = getCookie("shopkeeper_token");
    if (!token) {
      router.replace("/shopkeeper/login");
      return;
    }

    // The chat's history does not depend on the room's details, so both are requested together.
    prefetchRoomMessages(params.roomId);
    apiClient
      .get<RoomDetails>(`/api/rooms/${params.roomId}`)
      .then((res) => setRoom(res.data))
      .catch(() => router.replace("/shopkeeper/dashboard"))
      .finally(() => setLoading(false));
  }, [params.roomId, router]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-(--color-bg-page) text-(--color-text-primary) lg:flex-row">
      <Sidebar />

      {loading ? (
        <RoomSkeleton />
      ) : room ? (
        <MyRoom room={room} />
      ) : (
        <div className="flex-1 flex items-center justify-center text-sm text-(--color-text-hint)">
          Room not found.
        </div>
      )}
    </div>
  );
}
