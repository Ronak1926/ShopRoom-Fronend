"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import QrCode2OutlinedIcon from "@mui/icons-material/QrCode2Outlined";
import ShopkeeperShell from "@/components/shopkeeper/ShopkeeperShell";
import { fetchOffer, type OfferOverview } from "@/features/offers/api";
import RedeemCoupon from "./RedeemCoupon";
import WelcomeOfferForm from "./WelcomeOfferForm";

const block = "animate-pulse rounded bg-(--color-bg-surface-hover)";

function OffersSkeleton() {
  return (
    <div className="mx-auto flex max-w-(--width-content-max) flex-col gap-6" aria-busy="true" aria-label="Loading your welcome offer">
      <div className={`${block} h-9 w-56`} />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className={`${block} h-24 rounded-2xl`} />
        ))}
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <div className={`${block} h-96 rounded-2xl`} />
        <div className={`${block} h-64 rounded-2xl`} />
      </div>
    </div>
  );
}

function Stat({ label, value, note }: { label: string; value: string; note?: string }) {
  return (
    <div className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-5">
      <p className="text-[12px] font-semibold tracking-wide text-(--color-text-hint) uppercase">{label}</p>
      <p className="mt-1 text-[28px] leading-none font-extrabold text-(--color-text-primary)">{value}</p>
      {note && <p className="mt-1.5 text-[12px] text-(--color-text-secondary)">{note}</p>}
    </div>
  );
}

/** The welcome offer: set it up, see how it is doing, and redeem coupons at the counter. */
export default function OffersView() {
  const [overview, setOverview] = useState<OfferOverview | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    fetchOffer()
      .then((data) => !cancelled && setOverview(data))
      .catch(() => !cancelled && setFailed(true));
    return () => {
      cancelled = true;
    };
  }, []);

  const rate = overview && overview.stats.issued > 0 ? `${Math.round((overview.stats.redeemed / overview.stats.issued) * 100)}%` : "—";

  return (
    <ShopkeeperShell>
      {failed ? (
        <p role="alert" className="py-20 text-center text-(--color-text-secondary)">
          We couldn&apos;t load your welcome offer. Please refresh and try again.
        </p>
      ) : !overview ? (
        <OffersSkeleton />
      ) : (
        <div className="mx-auto flex max-w-(--width-content-max) flex-col gap-6">
          <header className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h1 className="text-[26px] font-bold text-(--color-text-primary) sm:text-[28px]">Welcome offer</h1>
              <p className="mt-1 text-[13.5px] text-(--color-text-secondary)">Give every new member a reason to join, and see who comes in to use it.</p>
            </div>
            <Link
              href="/shopkeeper/poster"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-(--color-brand-primary-light) px-4 text-[13px] font-semibold text-(--color-brand-primary) no-underline transition-opacity hover:opacity-90"
            >
              <QrCode2OutlinedIcon sx={{ fontSize: 18 }} />
              Print your QR poster
            </Link>
          </header>

          <div className="grid gap-4 sm:grid-cols-3">
            <Stat label="Coupons given" value={overview.stats.issued.toLocaleString("en-IN")} note="One for each new member" />
            <Stat label="Redeemed" value={overview.stats.redeemed.toLocaleString("en-IN")} note="Used at your counter" />
            <Stat label="Redemption rate" value={rate} note={overview.stats.issued === 0 ? "Appears once someone joins" : "Of all coupons given"} />
          </div>

          <WelcomeOfferForm initial={overview.offer} onSaved={(offer) => setOverview((prev) => (prev ? { ...prev, offer } : prev))} />
          <RedeemCoupon />
        </div>
      )}
    </ShopkeeperShell>
  );
}
