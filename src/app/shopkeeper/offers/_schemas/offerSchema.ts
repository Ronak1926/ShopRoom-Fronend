import "@/lib/zodJitless";
import { z } from "zod";

/** How long a coupon works after someone joins. */
export const VALID_DAYS_CHOICES = [7, 14, 30, 60, 90] as const;

/** Ready-made wordings, so a shopkeeper can switch the offer on without having to think of one. */
export const OFFER_SUGGESTIONS = ["10% off your first purchase", "Free delivery on your first order", "₹50 off on orders above ₹500", "A free gift with your first purchase"];

export const offerSchema = z.object({
  enabled: z.boolean(),
  title: z.string().trim().min(3, "Describe the offer in a few words (at least 3 characters).").max(80, "Keep it under 80 characters."),
  terms: z.string().trim().max(200, "Keep the small print under 200 characters."),
  validDays: z.number().int().min(1).max(90),
});

export type OfferValues = z.infer<typeof offerSchema>;

export const redeemSchema = z.object({
  code: z.string().trim().min(1, "Type the code the customer shows you."),
});

export type RedeemValues = z.infer<typeof redeemSchema>;
