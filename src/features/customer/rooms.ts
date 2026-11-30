import { apiClient } from "@/utils/apiClient";
import { shareInFlight } from "@/utils/sharedRequest";

export interface JoinedRoom {
  roomId: string;
  shopName: string;
  category: string;
  logoUrl: string | null;
  membersCount: number;
  joinedAt: string;
  /** False when the customer muted this shop's notifications. */
  notificationsEnabled: boolean;
  /** The newest message the customer can see in the room. */
  lastMessage: { text: string; at: string; fromShop: boolean } | null;
  /** Messages from others since the room was last read; the API counts up to 99. */
  unreadCount: number;
}

/** The rooms the signed-in customer has joined, newest membership first as the API returns them. */
export async function getJoinedRooms(): Promise<JoinedRoom[]> {
  return shareInFlight("customer-rooms", async () => {
    const { data } = await apiClient.get<{ rooms: JoinedRoom[] }>("/api/customers/me/rooms");
    return data.rooms;
  });
}

/** Turns a shop's notifications off or on for this customer only. */
export async function setRoomMuted(roomId: string, muted: boolean): Promise<void> {
  await apiClient.patch(`/api/customers/me/rooms/${encodeURIComponent(roomId)}`, { notificationsEnabled: !muted });
}

/** Leaves the room: the customer stops receiving its messages and notifications. */
export async function leaveRoom(roomId: string): Promise<void> {
  await apiClient.delete(`/api/shop/room/${encodeURIComponent(roomId)}/leave`);
}
