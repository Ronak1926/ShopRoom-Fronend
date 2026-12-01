"use client";

import { useState } from "react";
import ContentCopyOutlinedIcon from "@mui/icons-material/ContentCopyOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import { formatDate } from "@/features/billing/format";
import type { CouponStatus } from "@/features/offers/api";

interface CouponCardProps {
  title: string;
  /** Shown as "K7M2-9QXP". */
  code: string;
  terms?: string | null;
  /** Names the shop on a customer's coupon; left out when the shopkeeper is looking at their own. */
  shopName?: string;
  /** When it stops working. Omit for a sample whose expiry is described in `note`. */
  expiresAt?: string;
  /** Replaces the expiry line (used by the shopkeeper's preview, which has no date yet). */
  note?: string;
  status?: CouponStatus;
  /** The shopkeeper's preview: not a real coupon, so nothing to copy. */
  sample?: boolean;
}

const STATUS_BADGE: Record<Exclude<CouponStatus, "active">, { label: string; className: string }> = {
  redeemed: { label: "Used", className: "bg-(--color-bg-surface-hover) text-(--color-text-secondary)" },
  expired: { label: "Expired", className: "bg-(--color-danger-bg) text-(--color-danger)" },
};

/** A welcome coupon as a ticket: what it gets you, the code to show at the counter, and when it runs out. */
export default function CouponCard({ title, code, terms, shopName, expiresAt, note, status = "active", sample = false }: CouponCardProps) {
  const [copied, setCopied] = useState(false);
  const inactive = status !== "active";

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // The code is on screen to read out loud; a blocked clipboard is not an error worth showing.
    }
  }

  return (
    <div className={`rounded-2xl border-2 border-dashed p-5 ${inactive ? "border-(--color-border-default) bg-(--color-bg-page)" : "border-(--color-brand-primary-muted) bg-(--color-brand-primary-light)"}`}>
      <div className="flex items-start gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--color-brand-primary) text-white">
          <LocalOfferOutlinedIcon sx={{ fontSize: 20 }} />
        </span>
        <div className="min-w-0 flex-1">
          {shopName && <p className="text-[12px] font-semibold tracking-wide text-(--color-text-secondary) uppercase">{shopName}</p>}
          <p className="text-[16px] leading-snug font-bold text-(--color-text-primary)">{title}</p>
        </div>
        {status !== "active" && <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${STATUS_BADGE[status].className}`}>{STATUS_BADGE[status].label}</span>}
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 rounded-xl bg-(--color-bg-surface) px-4 py-3">
        <div>
          <p className="text-[11px] font-semibold tracking-wide text-(--color-text-hint) uppercase">{sample ? "Example code" : "Your code"}</p>
          <p className={`font-mono text-[24px] font-bold tracking-widest ${inactive ? "text-(--color-text-hint) line-through" : "text-(--color-text-primary)"}`}>{code}</p>
        </div>
        {!sample && !inactive && (
          <button
            type="button"
            onClick={() => void copy()}
            className="flex h-9 cursor-pointer items-center gap-1.5 rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3 text-[12px] font-semibold text-(--color-text-primary) hover:bg-(--color-bg-surface-hover)"
          >
            {copied ? <CheckOutlinedIcon sx={{ fontSize: 14 }} /> : <ContentCopyOutlinedIcon sx={{ fontSize: 14 }} />}
            {copied ? "Copied" : "Copy"}
          </button>
        )}
      </div>

      <p className="mt-3 text-[12px] text-(--color-text-secondary)">
        {note ?? (status === "redeemed" ? "This coupon has been used." : expiresAt ? `${status === "expired" ? "Expired on" : "Valid until"} ${formatDate(expiresAt)}.` : "")}
        {sample || inactive ? "" : " Show this code at the counter."}
      </p>
      {terms && <p className="mt-1 text-[12px] text-(--color-text-hint)">{terms}</p>}
    </div>
  );
}
