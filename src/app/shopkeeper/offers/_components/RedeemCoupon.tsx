"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import CouponCard from "@/components/offers/CouponCard";
import { lookupCoupon, redeemCoupon, type ShopCoupon } from "@/features/offers/api";
import { formatDate } from "@/features/billing/format";
import { redeemSchema, type RedeemValues } from "../_schemas/offerSchema";

type Result =
  | { kind: "none" }
  | { kind: "not-found" }
  | { kind: "found"; coupon: ShopCoupon }
  | { kind: "redeemed"; coupon: ShopCoupon }
  | { kind: "error"; message: string };

function apiMessage(err: unknown, fallback: string): string {
  return (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? fallback;
}

/**
 * The counter: type the code a customer shows, check who it belongs to and what it is worth, then mark it used.
 * Checking first means a wrong or already-used code is caught before anyone hands over a discount.
 */
export default function RedeemCoupon() {
  const [result, setResult] = useState<Result>({ kind: "none" });
  const [redeeming, setRedeeming] = useState(false);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<RedeemValues>({ resolver: zodResolver(redeemSchema), defaultValues: { code: "" } });

  async function check({ code }: RedeemValues) {
    setResult({ kind: "none" });
    try {
      const coupon = await lookupCoupon(code);
      setResult(coupon ? { kind: "found", coupon } : { kind: "not-found" });
    } catch (err) {
      setResult({ kind: "error", message: apiMessage(err, "Couldn't check that code. Please try again.") });
    }
  }

  async function redeem(coupon: ShopCoupon) {
    setRedeeming(true);
    try {
      const outcome = await redeemCoupon(coupon.code);
      if (outcome.kind === "not-found") setResult({ kind: "not-found" });
      else if (outcome.kind === "redeemed") setResult({ kind: "redeemed", coupon: outcome.coupon });
      else setResult({ kind: "found", coupon: outcome.coupon });
    } catch (err) {
      setResult({ kind: "error", message: apiMessage(err, "Couldn't redeem that coupon. Please try again.") });
    } finally {
      setRedeeming(false);
    }
  }

  function another() {
    reset({ code: "" });
    setResult({ kind: "none" });
  }

  return (
    <section className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-6">
      <h2 className="text-[16px] font-bold text-(--color-text-primary)">Redeem a coupon at the counter</h2>
      <p className="mt-1 text-[13px] text-(--color-text-secondary)">A customer shows you their code. Type it in to check it, then mark it used so it can&apos;t be used twice.</p>

      <form onSubmit={handleSubmit(check)} noValidate className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-start">
        <div className="flex-1">
          <label htmlFor="coupon-code" className="sr-only">
            Coupon code
          </label>
          <input
            id="coupon-code"
            {...register("code")}
            autoComplete="off"
            autoCapitalize="characters"
            spellCheck={false}
            placeholder="K7M2-9QXP"
            className="h-11 w-full rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3 font-mono text-base tracking-widest text-(--color-text-primary) uppercase outline-none focus:border-(--color-brand-primary)"
          />
          {errors.code && <p className="mt-1 text-[12px] text-(--color-danger)">{errors.code.message}</p>}
        </div>
        <button
          type="submit"
          disabled={isSubmitting}
          className="h-11 cursor-pointer rounded-lg border-0 bg-(--color-brand-primary) px-6 text-[14px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover) disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSubmitting ? "Checking…" : "Check code"}
        </button>
      </form>

      {result.kind === "not-found" && (
        <p role="alert" className="mt-4 rounded-lg bg-(--color-danger-bg) px-4 py-3 text-[13px] text-(--color-danger)">
          There is no coupon with that code at your shop. Check the letters and numbers and try again.
        </p>
      )}
      {result.kind === "error" && (
        <p role="alert" className="mt-4 rounded-lg bg-(--color-danger-bg) px-4 py-3 text-[13px] text-(--color-danger)">
          {result.message}
        </p>
      )}

      {(result.kind === "found" || result.kind === "redeemed") && (
        <div className="mt-4 flex flex-col gap-3">
          <p className="text-[13px] text-(--color-text-secondary)">
            Issued to <span className="font-semibold text-(--color-text-primary)">{result.coupon.customerName}</span> on {formatDate(result.coupon.issuedAt)}.
          </p>
          <CouponCard title={result.coupon.title} code={result.coupon.code} terms={result.coupon.terms} expiresAt={result.coupon.expiresAt} status={result.coupon.status} note={result.coupon.status === "redeemed" && result.coupon.redeemedAt ? `Used on ${formatDate(result.coupon.redeemedAt)}.` : undefined} sample={result.coupon.status !== "active"} />

          {result.kind === "redeemed" && (
            <p role="status" className="rounded-lg bg-(--color-success-light) px-4 py-3 text-[13px] font-semibold text-(--color-success-text)">
              Redeemed. Give {result.coupon.customerName} their offer.
            </p>
          )}
          {result.kind === "found" && result.coupon.status === "active" && (
            <button
              type="button"
              onClick={() => void redeem(result.coupon)}
              disabled={redeeming}
              className="h-12 cursor-pointer rounded-lg border-0 bg-(--color-success) text-[15px] font-bold text-white transition-opacity hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {redeeming ? "Redeeming…" : "Mark as redeemed"}
            </button>
          )}
          {result.kind === "found" && result.coupon.status === "redeemed" && (
            <p role="alert" className="rounded-lg bg-(--color-brand-alert-light) px-4 py-3 text-[13px] font-semibold text-(--color-brand-alert-text)">
              This coupon has already been used. Don&apos;t give the offer again.
            </p>
          )}
          {result.kind === "found" && result.coupon.status === "expired" && (
            <p role="alert" className="rounded-lg bg-(--color-danger-bg) px-4 py-3 text-[13px] font-semibold text-(--color-danger)">
              This coupon has expired.
            </p>
          )}
          <button type="button" onClick={another} className="h-9 w-fit cursor-pointer rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-4 text-[13px] font-semibold text-(--color-text-secondary) hover:bg-(--color-bg-surface-hover)">
            Check another code
          </button>
        </div>
      )}
    </section>
  );
}
