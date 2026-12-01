"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import ArrowBackOutlinedIcon from "@mui/icons-material/ArrowBackOutlined";
import PrintOutlinedIcon from "@mui/icons-material/PrintOutlined";
import DownloadOutlinedIcon from "@mui/icons-material/DownloadOutlined";
import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";
import { renderSVG } from "uqr";
import { fetchOffer } from "@/features/offers/api";
import { shareMessage, whatsappUrl } from "@/features/share/shareMessage";
import { apiClient } from "@/utils/apiClient";
import { deleteCookie, getCookie } from "@/utils/cookieUtils";
import PosterSheet, { type PosterOffer } from "./_components/PosterSheet";

interface ShopMe {
  shop: { shopName: string; logoUrl: string | null };
  room: { inviteLink: string } | null;
}

interface Loaded {
  shopName: string;
  logoUrl: string | null;
  link: string;
  offer: PosterOffer | null;
}

type State = { kind: "loading" } | { kind: "ready"; data: Loaded } | { kind: "error"; message: string };

const button = "inline-flex h-10 cursor-pointer items-center gap-2 rounded-lg px-4 text-[13px] font-semibold no-underline transition-colors";

function PosterSkeleton() {
  return (
    <div className="mx-auto h-[480px] w-full max-w-[640px] animate-pulse rounded bg-(--color-bg-surface-hover)" aria-busy="true" aria-label="Loading your poster" />
  );
}

export default function PosterPage() {
  const router = useRouter();
  const [state, setState] = useState<State>({ kind: "loading" });

  useEffect(() => {
    if (!getCookie("shopkeeper_token")) {
      router.replace("/customer/login?tab=shopkeeper");
      return;
    }
    let cancelled = false;
    Promise.all([apiClient.get<ShopMe>("/api/shop/me"), fetchOffer().catch(() => null)])
      .then(([me, overview]) => {
        if (cancelled) return;
        const link = me.data.room?.inviteLink;
        if (!link) return setState({ kind: "error", message: "Your room isn't ready yet, so there is no link to put on a poster." });
        const offer = overview?.offer.enabled ? { title: overview.offer.title, terms: overview.offer.terms, validDays: overview.offer.validDays } : null;
        setState({ kind: "ready", data: { shopName: me.data.shop.shopName, logoUrl: me.data.shop.logoUrl, link, offer } });
      })
      .catch((err: { response?: { status?: number } }) => {
        if (cancelled) return;
        if (err?.response?.status === 401) {
          deleteCookie("shopkeeper_token");
          router.replace("/customer/login?tab=shopkeeper");
        } else {
          setState({ kind: "error", message: "We couldn't load your poster. Please try again." });
        }
      });
    return () => {
      cancelled = true;
    };
  }, [router]);

  function downloadQr(data: Loaded) {
    const url = URL.createObjectURL(new Blob([renderSVG(data.link, { ecc: "M", border: 4 })], { type: "image/svg+xml" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `${data.shopName.replace(/[^a-z0-9]+/gi, "-").replace(/^-|-$/g, "").toLowerCase() || "shop"}-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const data = state.kind === "ready" ? state.data : null;
  const onThisComputerOnly = data ? /^https?:\/\/(localhost|127\.|192\.168\.|10\.)/.test(data.link) : false;

  return (
    <main className="min-h-screen bg-(--color-bg-page) px-4 py-6 print:bg-white print:p-0">
      <div className="mx-auto flex max-w-[860px] flex-col gap-5 print:max-w-none print:gap-0">
        <div className="flex flex-wrap items-center justify-between gap-3 print:hidden">
          <Link href="/shopkeeper/dashboard" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-(--color-text-secondary) hover:text-(--color-text-primary)">
            <ArrowBackOutlinedIcon sx={{ fontSize: 16 }} />
            Dashboard
          </Link>
          {data && (
            <div className="flex flex-wrap gap-2">
              <button type="button" onClick={() => window.print()} className={`${button} border-0 bg-(--color-brand-primary) text-white hover:bg-(--color-brand-primary-hover)`}>
                <PrintOutlinedIcon sx={{ fontSize: 16 }} />
                Print or save as PDF
              </button>
              <button type="button" onClick={() => downloadQr(data)} className={`${button} border border-(--color-border-default) bg-(--color-bg-surface) text-(--color-text-primary) hover:bg-(--color-bg-surface-hover)`}>
                <DownloadOutlinedIcon sx={{ fontSize: 16 }} />
                Download QR
              </button>
              <a
                href={whatsappUrl(shareMessage({ audience: "shopkeeper", shopName: data.shopName, link: data.link, offerTitle: data.offer?.title }))}
                target="_blank"
                rel="noopener noreferrer"
                className={`${button} border border-(--color-border-default) bg-(--color-bg-surface) text-(--color-text-primary) hover:bg-(--color-bg-surface-hover)`}
              >
                Share on WhatsApp
              </a>
            </div>
          )}
        </div>

        {state.kind === "error" && (
          <p role="alert" className="rounded-xl bg-(--color-danger-bg) px-4 py-3 text-[13px] text-(--color-danger) print:hidden">
            {state.message}
          </p>
        )}

        {data && onThisComputerOnly && (
          <p role="status" className="rounded-xl bg-(--color-brand-alert-light) px-4 py-3 text-[13px] text-(--color-brand-alert-text) print:hidden">
            This code points at a link that only works on this computer or network, so customers can&apos;t open it. It will use your real website address once CounterCircle is live.
          </p>
        )}

        {data && !data.offer && (
          <Link
            href="/shopkeeper/offers"
            className="flex items-center gap-3 rounded-xl border border-(--color-border-default) bg-(--color-bg-surface) px-4 py-3 no-underline transition-colors hover:border-(--color-brand-primary) print:hidden"
          >
            <LocalOfferOutlinedIcon sx={{ fontSize: 22, color: "var(--color-brand-primary)" }} />
            <span className="text-[13px] text-(--color-text-secondary)">
              <span className="font-semibold text-(--color-text-primary)">Give people a reason to scan.</span> Add a welcome offer and it appears on this poster.
            </span>
          </Link>
        )}

        {state.kind === "loading" && <PosterSkeleton />}
        {data && <PosterSheet shopName={data.shopName} logoUrl={data.logoUrl} link={data.link} offer={data.offer} />}

        {data && (
          <p className="text-center text-[12px] text-(--color-text-hint) print:hidden">
            Print it on A4, laminate it and stand it by the till. Choose &ldquo;Save as PDF&rdquo; to send it to a print shop.
          </p>
        )}
      </div>
    </main>
  );
}
