"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

import { AuthLeftPanel } from "@/components/ui/AuthLeftPanel";
import { ShopkeeperLeftPanel } from "@/components/ui/ShopkeeperLeftPanel";
import { useAppDispatch } from "@/hooks/redux";
import { hydrateToken } from "@/features/auth/authSlice";
import { getCookie } from "@/utils/cookieUtils";
import { nextAfterAuth } from "@/lib/safeRedirect";
import { AuthTabButton } from "@/components/ui/AuthTabButton";
import CustomerForm from "./CustomerForm";
import ShopkeeperForm from "./ShopkeeperForm";

interface Props {
  initialTab: "customer" | "shopkeeper";
}

export default function LoginClient({ initialTab }: Props) {
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [tab, setTab] = useState<"customer" | "shopkeeper">(initialTab);

  useEffect(() => {
    const customerToken = getCookie("token");
    const shopkeeperToken = getCookie("shopkeeper_token");
    if (customerToken) {
      dispatch(hydrateToken());
      router.replace(nextAfterAuth());
    } else if (shopkeeperToken) {
      router.replace("/shopkeeper/dashboard");
    } else {
      dispatch(hydrateToken());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Each tab has its own static address. Changing tabs only swaps what is shown and rewrites the address bar, so
  // there is no navigation and no server work; any other query (such as ?next=) is kept.
  function switchTab(next: "customer" | "shopkeeper") {
    setTab(next);
    const query = new URLSearchParams(window.location.search);
    query.delete("tab");
    const suffix = query.toString();
    window.history.replaceState(null, "", `${next === "shopkeeper" ? "/shopkeeper/login" : "/customer/login"}${suffix ? `?${suffix}` : ""}`);
  }

  const isShopkeeper = tab === "shopkeeper";

  return (
    <div className="flex flex-1 bg-(--color-bg-page)">
      {isShopkeeper ? <ShopkeeperLeftPanel /> : <AuthLeftPanel />}

      <div className="flex min-w-0 flex-1 items-center justify-center px-4 py-8 sm:px-6 sm:py-10">
        <div className="w-full max-w-120">
          <div className="flex items-center gap-2 text-(--color-auth-ink) mb-6 justify-center">
            <Image
              src="/CounterCircleIcon.png"
              alt="CounterCircle"
              width={24}
              height={24}
            />
            <span className="text-[24px] leading-8 tracking-[-1.2px] font-bold">
              CounterCircle
            </span>
          </div>

          <div className="flex rounded-[10px] bg-(--color-auth-input-bg) p-1 mb-6">
            <AuthTabButton active={!isShopkeeper} onClick={() => switchTab("customer")}>
              Customer
            </AuthTabButton>
            <AuthTabButton active={isShopkeeper} onClick={() => switchTab("shopkeeper")}>
              Shopkeeper
            </AuthTabButton>
          </div>

          <div className="rounded-[14px] bg-(--color-bg-surface) px-10 py-10 shadow-(--shadow-md) border border-(--color-border-default)">
            <div className="flex flex-col items-center mb-7">
              <h1 className="text-[26px] font-extrabold text-(--color-auth-ink) tracking-[-0.65px]">
                {isShopkeeper ? "Shopkeeper Login" : "Welcome back"}
              </h1>
              <p className="mt-2 text-[14px] text-(--color-auth-ink-muted) text-center">
                {isShopkeeper
                  ? "Access your shop dashboard."
                  : "Find rooms near your favourite shops."}
              </p>
            </div>

            {isShopkeeper ? <ShopkeeperForm /> : <CustomerForm />}
          </div>

          <div className="mt-8 flex items-center justify-center gap-8 text-[12px] tracking-[2px] uppercase text-(--color-auth-ink-muted)">
            <span>© 2026 COUNTERCIRCLE</span>
            <Link href="/privacy" className="hover:text-(--color-auth-primary)">PRIVACY POLICY</Link>
            <Link href="/help" className="hover:text-(--color-auth-primary)">HELP CENTER</Link>
          </div>
        </div>
      </div>
    </div>
  );
}
