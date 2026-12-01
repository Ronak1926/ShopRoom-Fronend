"use client";

import { useState } from "react";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import { formatDate } from "@/features/billing/format";
import type { MyCoupon } from "@/features/offers/api";

/** A customer's unused welcome coupon, kept at the top of the room so the code is always one glance away. */
export default function CouponBanner({ coupon }: { coupon: MyCoupon }) {
  const [dismissed, setDismissed] = useState(false);
  const [copied, setCopied] = useState(false);

  if (dismissed) return null;

  async function copy() {
    try {
      await navigator.clipboard.writeText(coupon.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The code is on screen to read out at the counter; a blocked clipboard is not worth an error.
    }
  }

  return (
    <div role="region" aria-label="Your welcome offer" className="flex shrink-0 items-center gap-3 border-b border-(--color-brand-primary-muted) bg-(--color-brand-primary-light) px-4 py-2.5 sm:px-5">
      <LocalOfferOutlinedIcon sx={{ fontSize: 20, color: "var(--color-brand-primary)" }} className="shrink-0" />
      <div className="flex min-w-0 flex-1 flex-wrap items-center gap-x-3 gap-y-1">
        <p className="min-w-0 text-[13px] text-(--color-text-primary)">
          <span className="font-bold">Your welcome offer:</span> {coupon.title}
        </p>
        <span className="flex items-center gap-2">
          <span className="rounded-md bg-(--color-bg-surface) px-2 py-0.5 font-mono text-[13px] font-bold tracking-wider text-(--color-text-primary)">{coupon.code}</span>
          <button
            type="button"
            onClick={() => void copy()}
            className="flex h-7 cursor-pointer items-center gap-1 rounded-md border border-(--color-brand-primary-muted) bg-(--color-bg-surface) px-2 text-[12px] font-semibold text-(--color-brand-primary) hover:bg-(--color-bg-page)"
          >
            {copied ? <CheckOutlinedIcon sx={{ fontSize: 13 }} /> : <ContentCopyOutlinedIcon sx={{ fontSize: 13 }} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </span>
        <p className="text-[12px] text-(--color-text-secondary)">Valid until {formatDate(coupon.expiresAt)}. Show it at the counter.</p>
      </div>
      <button
        type="button"
        onClick={() => setDismissed(true)}
        aria-label="Hide this offer"
        className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-(--color-text-secondary) hover:bg-(--color-bg-surface)"
      >
        <CloseOutlinedIcon sx={{ fontSize: 16 }} />
      </button>
    </div>
  );
}
