/**
 * lib/earlyData/rules.ts — Which requests each page needs first, so they can be sent before the page's JavaScript runs.
 *
 * A signed-in page is a client component: it only asks for its data once all of its JavaScript has downloaded and
 * hydrated, which on a slow phone is about 3 s after the address was typed. The requests below are instead sent
 * by a tiny script in the page head the moment the HTML arrives (see script.ts), and handed to the page when it
 * asks (see store.ts). Each string must be exactly the address the page itself requests, query included, in the
 * same order: an address that does not match is simply never used (it costs one wasted request), it cannot give
 * the page wrong data.
 */

import type { SessionFlagRole } from "../../utils/sessionFlags.ts";

export type EarlyRequest = string | { path: string; skipIfSession: string };

export interface EarlyRule {
  role: SessionFlagRole;
  /** Regular expression source, matched against `location.pathname`. `$1` in a request is its first group. */
  pattern: string;
  requests: EarlyRequest[];
  /** The page asks for something different when the address carries a query, so send nothing then. */
  skipWithQuery?: boolean;
}

/** What the shopkeeper's page frame asks for on every page: the plan banner, and the room id for the nav (kept per tab). */
const SHOP_FRAME: EarlyRequest[] = ["/api/shopkeeper/billing", { path: "/api/shop/me", skipIfSession: "shopkeeper_room_id" }];

const ROOM_CHAT = "[A-Za-z0-9_-]+";

export const EARLY_RULES: EarlyRule[] = [
  // ── Customer ──────────────────────────────────────────────────────────────────
  { role: "customer", pattern: "^/customer/home$", requests: ["/api/notifications/feed", "/api/customers/me/rooms", "/api/customers/me", "/api/rooms/discover?sort=nearest&page=0"] },
  { role: "customer", pattern: "^/customer/updates$", requests: ["/api/notifications/feed", "/api/customers/me/rooms"] },
  { role: "customer", pattern: "^/customer/myrooms$", requests: ["/api/notifications/feed", "/api/customers/me/rooms"] },
  { role: "customer", pattern: "^/customer/profile$", requests: ["/api/notifications/feed", "/api/customers/me/rooms", "/api/customers/me", "/api/customers/me/security-events", "/api/customers/me/mfa"] },
  { role: "customer", pattern: "^/customer/settings$", requests: ["/api/notifications/feed", "/api/customers/me/preferences", "/api/customers/me/rooms", "/api/customers/me/devices"] },
  { role: "customer", pattern: "^/customer/map$", requests: ["/api/customers/me"] },
  {
    role: "customer",
    pattern: `^/customer/room/(${ROOM_CHAT})$`,
    requests: ["/api/notifications/feed", "/api/rooms/$1", "/api/customers/me/coupons", "/api/rooms/$1/messages?page=0&limit=50"],
  },

  // ── Shopkeeper ────────────────────────────────────────────────────────────────
  {
    role: "shopkeeper",
    pattern: "^/shopkeeper/dashboard$",
    requests: [
      ...SHOP_FRAME,
      "/api/shop/dashboard",
      "/api/shop/profile",
      "/api/notifications/designs?archived=false&limit=6",
      "/api/notifications/designs?archived=false&status=DRAFT&limit=1",
      "/api/rooms/mine/members",
      "/api/notifications/analytics?days=7",
      "/api/notifications/sends?limit=4",
    ],
  },
  { role: "shopkeeper", pattern: "^/shopkeeper/members$", skipWithQuery: true, requests: [...SHOP_FRAME, "/api/shop/members?page=0&limit=10"] },
  { role: "shopkeeper", pattern: "^/shopkeeper/billing$", requests: SHOP_FRAME },
  {
    role: "shopkeeper",
    pattern: "^/shopkeeper/notifications/history$",
    requests: [
      ...SHOP_FRAME,
      "/api/notifications/designs?archived=false&limit=100",
      "/api/notifications/sends?page=1&limit=8&outcome=all&sort=latest&days=7",
      "/api/notifications/analytics?days=7",
      "/api/notifications/sends?outcome=failed&days=7&limit=1",
    ],
  },
  {
    role: "shopkeeper",
    pattern: "^/shopkeeper/notifications/send$",
    requests: [...SHOP_FRAME, "/api/notifications/designs?status=DRAFT&archived=false&limit=12", "/api/shop/profile", "/api/notifications/capabilities", "/api/notifications/preferences"],
  },
  {
    role: "shopkeeper",
    pattern: "^/shopkeeper/notifications/templates$",
    requests: [...SHOP_FRAME, "/api/notifications/capabilities", "/api/notifications/categories", "/api/notifications/templates?page=1&limit=12&sort=popular"],
  },
  {
    role: "shopkeeper",
    pattern: "^/shopkeeper/notifications/scheduled$",
    requests: [
      ...SHOP_FRAME,
      "/api/notifications/schedules?state=upcoming&limit=50",
      "/api/notifications/schedules?state=completed&limit=50",
      "/api/notifications/designs?archived=false&status=DRAFT&limit=12",
      "/api/notifications/capabilities",
      "/api/notifications/preferences",
    ],
  },
  {
    role: "shopkeeper",
    pattern: "^/shopkeeper/notifications/scheduled/new$",
    requests: [...SHOP_FRAME, "/api/notifications/designs?status=DRAFT&archived=false&limit=12", "/api/shop/profile", "/api/notifications/preferences", "/api/notifications/capabilities"],
  },
  { role: "shopkeeper", pattern: "^/shopkeeper/notifications/preferences$", requests: [...SHOP_FRAME, "/api/notifications/preferences"] },
  { role: "shopkeeper", pattern: "^/shopkeeper/profile$", requests: [...SHOP_FRAME, "/api/shop/profile", "/api/shopkeeper/me/mfa", "/api/shopkeeper/me/security-events"] },
  { role: "shopkeeper", pattern: "^/shopkeeper/settings$", requests: SHOP_FRAME },
  { role: "shopkeeper", pattern: "^/shopkeeper/offers$", requests: [...SHOP_FRAME, "/api/shopkeeper/welcome-offer"] },
  { role: "shopkeeper", pattern: "^/shopkeeper/poster$", requests: [{ path: "/api/shop/me", skipIfSession: "shopkeeper_room_id" }, "/api/shopkeeper/welcome-offer"] },
  { role: "shopkeeper", pattern: `^/shopkeeper/room/(${ROOM_CHAT})$`, requests: ["/api/rooms/$1", "/api/rooms/$1/messages?page=0&limit=50"] },
];
