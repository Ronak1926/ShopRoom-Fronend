import assert from "node:assert/strict";
import { describe, it } from "node:test";
import type { JoinedRoom } from "@/features/customer/rooms";
import { filterRooms, sortRooms, totalUnread, unreadLabel } from "./roomList.ts";

const room = (over: Partial<JoinedRoom> & { shopName: string }): JoinedRoom => ({
  roomId: over.shopName,
  category: "Clothing",
  logoUrl: null,
  membersCount: 1,
  joinedAt: "2026-01-01T00:00:00.000Z",
  notificationsEnabled: true,
  lastMessage: null,
  unreadCount: 0,
  ...over,
});

const msg = (at: string) => ({ text: "hi", at, fromShop: true });

describe("sortRooms", () => {
  const rooms = [
    room({ shopName: "Bravo", lastMessage: msg("2026-03-01T00:00:00.000Z"), unreadCount: 0 }),
    room({ shopName: "Alpha", lastMessage: msg("2026-02-01T00:00:00.000Z"), unreadCount: 5 }),
    room({ shopName: "Charlie", joinedAt: "2026-04-01T00:00:00.000Z" }),
  ];

  it("puts the most recently active first, using the join date when there is no message", () => {
    assert.deepEqual(sortRooms(rooms, "recent").map((r) => r.shopName), ["Charlie", "Bravo", "Alpha"]);
  });

  it("puts rooms with unread messages first, then by activity", () => {
    assert.deepEqual(sortRooms(rooms, "unread").map((r) => r.shopName), ["Alpha", "Charlie", "Bravo"]);
  });

  it("sorts by name, and does not change the original array", () => {
    const before = rooms.map((r) => r.shopName);
    assert.deepEqual(sortRooms(rooms, "name").map((r) => r.shopName), ["Alpha", "Bravo", "Charlie"]);
    assert.deepEqual(rooms.map((r) => r.shopName), before);
  });

  it("breaks ties by name so the order is stable", () => {
    const tied = [room({ shopName: "Zed" }), room({ shopName: "Amy" })];
    assert.deepEqual(sortRooms(tied, "recent").map((r) => r.shopName), ["Amy", "Zed"]);
  });
});

describe("filterRooms", () => {
  const rooms = [room({ shopName: "Ethnic Weaves", category: "Clothing" }), room({ shopName: "Fresh Basket", category: "Food & Grocery" })];

  it("matches the name or the category, ignoring case and spaces around it", () => {
    assert.deepEqual(filterRooms(rooms, "  weaves ").map((r) => r.shopName), ["Ethnic Weaves"]);
    assert.deepEqual(filterRooms(rooms, "GROCERY").map((r) => r.shopName), ["Fresh Basket"]);
  });

  it("keeps everything for an empty query and nothing for no match", () => {
    assert.equal(filterRooms(rooms, "").length, 2);
    assert.equal(filterRooms(rooms, "   ").length, 2);
    assert.equal(filterRooms(rooms, "zzz").length, 0);
  });
});

describe("unread helpers", () => {
  it("adds up unread messages across rooms", () => {
    assert.equal(totalUnread([room({ shopName: "a", unreadCount: 3 }), room({ shopName: "b", unreadCount: 4 })]), 7);
    assert.equal(totalUnread([]), 0);
  });

  it("shows 99+ past the cap", () => {
    assert.equal(unreadLabel(7), "7");
    assert.equal(unreadLabel(99), "99");
    assert.equal(unreadLabel(100), "99+");
  });
});
