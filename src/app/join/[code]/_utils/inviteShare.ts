import { SITE_NAME } from "../../../../lib/site.ts";

/** The public fields of an invite that a shared link shows: nothing here is private to the shop. */
export interface InviteShare {
  shopName: string;
  category: string;
  city: string;
  logoUrl: string | null;
  membersCount: number;
  /** What joining earns (the shop's welcome offer), when it has switched one on. */
  offerTitle?: string | null;
}

const MAX_NAME_LENGTH = 48;

/** Basic Latin, Latin-1 and common punctuation: what the bundled Manrope subset can draw. */
const DRAWABLE = /^[ -~ -ÿ–—‘-‟…]+$/;

/** The text if the share image's font can draw all of it, otherwise nothing (no empty boxes for other scripts or emoji). */
export function drawable(text: string): string {
  return DRAWABLE.test(text) ? text : "";
}

export function clipName(name: string): string {
  const trimmed = name.trim();
  return trimmed.length > MAX_NAME_LENGTH ? `${trimmed.slice(0, MAX_NAME_LENGTH - 1).trimEnd()}…` : trimmed;
}

/** Longer names get smaller type so they stay within two lines. */
export function nameFontSize(name: string): number {
  if (name.length <= 14) return 80;
  if (name.length <= 24) return 64;
  if (name.length <= 36) return 52;
  return 44;
}

export function memberLabel(count: number): string {
  return `${count.toLocaleString("en-IN")} ${count === 1 ? "member" : "members"}`;
}

export function inviteTitle(shopName: string): string {
  return `Join ${clipName(shopName)} on ${SITE_NAME}`;
}

export function inviteDescription({ shopName, category, city, offerTitle }: InviteShare): string {
  const where = [category, city].map((part) => part.trim()).filter(Boolean).join(", ");
  const who = where ? `${clipName(shopName)} (${where})` : clipName(shopName);
  const offer = offerTitle?.trim();
  if (offer) return `${who} is on ${SITE_NAME}. Join their room and get ${offer}, plus updates on new arrivals, offers and restocks.`;
  return `${who} is on ${SITE_NAME}. Join their room to chat with the shop and get updates on new arrivals, offers and restocks.`;
}
