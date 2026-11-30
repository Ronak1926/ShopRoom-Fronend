"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import Sidebar from "@/components/customer/Sidebar";
import PushNotificationsCard from "@/components/customer/PushNotificationsCard";
import ChangePasswordCard from "@/components/account/ChangePasswordCard";
import SignOutEverywhereCard from "@/components/account/SignOutEverywhereCard";
import { useAppDispatch } from "@/hooks/redux";
import { hydrateToken } from "@/features/auth/authSlice";
import { unregisterCurrentDevice } from "@/features/push/pushDevice";
import { getCookie } from "@/utils/cookieUtils";
import NotificationPreferencesCard from "./NotificationPreferencesCard";
import ShopNotificationsCard from "./ShopNotificationsCard";
import DevicesCard from "./DevicesCard";

export default function CustomerSettings() {
  const router = useRouter();
  const dispatch = useAppDispatch();

  useEffect(() => {
    if (!getCookie("token")) router.replace("/customer/login");
  }, [router]);

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-(--color-bg-page) text-(--color-text-primary) lg:flex-row">
      <Sidebar />
      <div className="min-w-0 flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <div className="mx-auto w-full max-w-(--width-content-max)">
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-(--color-text-primary)">Settings</h1>
            <p className="mt-1 text-[14px] text-(--color-text-secondary)">Choose how and when shops reach you, and keep your account secure.</p>
          </div>

          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div className="flex min-w-0 flex-col gap-6">
              <NotificationPreferencesCard />
              <ShopNotificationsCard />
            </div>
            <div className="flex min-w-0 flex-col gap-6">
              <PushNotificationsCard />
              <DevicesCard />
              <ChangePasswordCard role="customer" onTokenRefreshed={() => dispatch(hydrateToken())} />
              <SignOutEverywhereCard role="customer" onBeforeSignOut={unregisterCurrentDevice} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
