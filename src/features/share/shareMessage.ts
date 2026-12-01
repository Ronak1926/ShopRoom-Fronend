/**
 * features/share/shareMessage.ts — The words that go out with a room's invite link, on WhatsApp and in the
 * phone's share sheet. Written for who is sending: a shopkeeper inviting their customers sounds different
 * from a customer telling a friend about a shop, and the link should name the shop it is for.
 */

export interface ShareContext {
  /** Who is sharing: a shopkeeper inviting customers, or a customer telling a friend. */
  audience: "shopkeeper" | "customer";
  shopName?: string | null;
  link: string;
  /** What joining earns (the shop's welcome offer), when it is known. */
  offerTitle?: string | null;
}

export function shareMessage({ audience, shopName, link, offerTitle }: ShareContext): string {
  const name = shopName?.trim();
  const offer = offerTitle?.trim();

  if (!name) {
    return audience === "shopkeeper"
      ? `Join my shop's room on CounterCircle to get our latest offers, new arrivals and restock alerts:\n${link}`
      : `Join this shop's room on CounterCircle to get their offers, new arrivals and updates:\n${link}`;
  }
  if (audience === "shopkeeper") {
    return offer
      ? `${name} is now on CounterCircle! Join our room and get ${offer}, plus our latest offers and new arrivals:\n${link}`
      : `${name} is now on CounterCircle! Join our room to get our latest offers, new arrivals and restock alerts:\n${link}`;
  }
  return offer
    ? `Join ${name} on CounterCircle and get ${offer}:\n${link}`
    : `Join ${name} on CounterCircle to get their offers, new arrivals and updates:\n${link}`;
}

/** Opens WhatsApp (the app on a phone, WhatsApp Web on a computer) with the message ready to send to anyone. */
export function whatsappUrl(message: string): string {
  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
