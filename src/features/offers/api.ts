/**
 * features/offers/api.ts — The "join and get a coupon" welcome offer.
 *
 * A shopkeeper sets the offer up and redeems coupons at the counter; a customer lists the coupons they hold.
 * The shapes mirror the API (ShopRoom-Backend services/welcomeOffer.service.ts).
 */

import axios from "axios";
import { apiClient } from "@/utils/apiClient";

export interface WelcomeOffer {
  enabled: boolean;
  title: string;
  terms: string | null;
  validDays: number;
}

export interface OfferOverview {
  offer: WelcomeOffer;
  stats: { issued: number; redeemed: number };
}

export type CouponStatus = "active" | "redeemed" | "expired";

export interface Coupon {
  /** Already formatted for people: "K7M2-9QXP". */
  code: string;
  title: string;
  terms: string | null;
  expiresAt: string;
  redeemedAt: string | null;
  status: CouponStatus;
}

export interface MyCoupon extends Coupon {
  roomId: string;
  shopName: string;
}

export interface ShopCoupon extends Coupon {
  customerName: string;
  issuedAt: string;
}

/** What happened when a shopkeeper pressed "Redeem". */
export type RedeemOutcome =
  | { kind: "redeemed"; coupon: ShopCoupon }
  | { kind: "already-redeemed"; coupon: ShopCoupon }
  | { kind: "expired"; coupon: ShopCoupon }
  | { kind: "not-found" };

export async function fetchOffer(): Promise<OfferOverview> {
  const { data } = await apiClient.get<{ data: OfferOverview }>("/api/shopkeeper/welcome-offer");
  return data.data;
}

/** Saves the offer; resolves with what was saved and the message to show. */
export async function saveOffer(offer: WelcomeOffer): Promise<{ offer: WelcomeOffer; message: string }> {
  const { data } = await apiClient.put<{ data: WelcomeOffer; message: string }>("/api/shopkeeper/welcome-offer", offer);
  return { offer: data.data, message: data.message };
}

/** The coupon with this code at the shopkeeper's shop, or null when there is none. */
export async function lookupCoupon(code: string): Promise<ShopCoupon | null> {
  try {
    const { data } = await apiClient.get<{ data: ShopCoupon }>(`/api/shopkeeper/coupons/${encodeURIComponent(code)}`);
    return data.data;
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 404) return null;
    throw err;
  }
}

export async function redeemCoupon(code: string): Promise<RedeemOutcome> {
  try {
    const { data } = await apiClient.post<{ data: ShopCoupon }>(`/api/shopkeeper/coupons/${encodeURIComponent(code)}/redeem`);
    return { kind: "redeemed", coupon: data.data };
  } catch (err) {
    if (axios.isAxiosError<{ data?: ShopCoupon }>(err)) {
      const { status, data } = err.response ?? {};
      if (status === 404) return { kind: "not-found" };
      if (status === 409 && data?.data) return { kind: "already-redeemed", coupon: data.data };
      if (status === 410 && data?.data) return { kind: "expired", coupon: data.data };
    }
    throw err;
  }
}

/** Every coupon the signed-in customer holds, newest first. */
export async function fetchMyCoupons(): Promise<MyCoupon[]> {
  const { data } = await apiClient.get<{ data: MyCoupon[] }>("/api/customers/me/coupons");
  return data.data;
}
