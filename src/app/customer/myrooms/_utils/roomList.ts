import type { JoinedRoom } from "@/features/customer/rooms";

export type RoomSort = "recent" | "unread" | "name";

export const SORT_LABELS: Record<RoomSort, string> = {
  recent: "Recent activity",
  unread: "Unread first",
  name: "A to Z",
};

/** When something last happened in the room: its newest message, else when the customer joined. */
export function lastActivity(room: JoinedRoom): number {
  return new Date(room.lastMessage?.at ?? room.joinedAt).getTime();
}

/** Case-insensitive match on the shop's name or category. An empty query keeps every room. */
export function filterRooms(rooms: JoinedRoom[], query: string): JoinedRoom[] {
  const q = query.trim().toLowerCase();
  if (!q) return rooms;
  return rooms.filter((r) => r.shopName.toLowerCase().includes(q) || r.category.toLowerCase().includes(q));
}

/** A new array in the requested order; ties fall back to the shop name so the order never jumps around. */
export function sortRooms(rooms: JoinedRoom[], sort: RoomSort): JoinedRoom[] {
  const byName = (a: JoinedRoom, b: JoinedRoom) => a.shopName.localeCompare(b.shopName);
  const copy = [...rooms];
  switch (sort) {
    case "name":
      return copy.sort(byName);
    case "unread":
      return copy.sort((a, b) => b.unreadCount - a.unreadCount || lastActivity(b) - lastActivity(a) || byName(a, b));
    case "recent":
      return copy.sort((a, b) => lastActivity(b) - lastActivity(a) || byName(a, b));
  }
}

export function totalUnread(rooms: JoinedRoom[]): number {
  return rooms.reduce((sum, r) => sum + r.unreadCount, 0);
}

/** "99+" past the API's cap, so a busy room never shows a number that looks exact when it is not. */
export function unreadLabel(count: number): string {
  return count > 99 ? "99+" : String(count);
}
