"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Sidebar from "@/components/customer/Sidebar";
import ProfileInfoCard from "./_components/ProfileInfoCard";
import ProfileHero from "./_components/ProfileHero";
import ProfileSkeleton from "./_components/ProfileSkeleton";
import ProfileStats from "./_components/ProfileStats";
import YourShopsCard from "./_components/YourShopsCard";
import PushNotificationsCard from "@/components/customer/PushNotificationsCard";
import {
  customerProfileSchema,
  type CustomerProfileFormValues,
} from "./_schemas/customerProfileSchema";
import DeleteAccountCard from "@/components/account/DeleteAccountCard";
import ExportDataCard from "@/components/account/ExportDataCard";
import RecentActivityCard from "@/components/account/RecentActivityCard";
import TwoStepCard from "@/components/account/TwoStepCard";
import { apiClient } from "@/utils/apiClient";
import { getCookie, deleteCookie } from "@/utils/cookieUtils";
import { useCustomerActivity } from "@/hooks/useCustomerActivity";

interface CustomerData {
  hasPassword: boolean;
  fullName: string;
  email: string;
  allowLocationAccess: boolean;
  createdAt: string;
}

export default function CustomerProfilePage() {
  const router = useRouter();
  const [initialLoading, setInitialLoading] = useState(true);
  const [data, setData] = useState<CustomerData | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const activity = useCustomerActivity();
  const activityReady = activity.status === "ready";

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors },
  } = useForm<CustomerProfileFormValues>({ resolver: zodResolver(customerProfileSchema) });

  useEffect(() => {
    const token = getCookie("token");
    if (!token) {
      router.replace("/customer/login");
      return;
    }

    apiClient
      .get<{ customer: CustomerData }>("/api/customers/me")
      .then((res) => {
        setData(res.data.customer);
        reset({
          fullName: res.data.customer.fullName,
          allowLocationAccess: res.data.customer.allowLocationAccess,
        });
      })
      .catch((err: { response?: { status: number } }) => {
        if (err?.response?.status === 401) {
          deleteCookie("token");
          router.replace("/customer/login");
        }
      })
      .finally(() => setInitialLoading(false));
  }, [router, reset]);

  async function onSubmit(values: CustomerProfileFormValues) {
    setSaving(true);
    try {
      await apiClient.patch("/api/customers/me", values);
      setData((prev) => (prev ? { ...prev, ...values } : prev));
      setIsEditing(false);
    } finally {
      setSaving(false);
    }
  }

  function handleCancel() {
    if (!data) return;
    reset({ fullName: data.fullName, allowLocationAccess: data.allowLocationAccess });
    setIsEditing(false);
  }

  return (
    <div className="flex h-dvh flex-col overflow-hidden bg-(--color-bg-page) text-(--color-text-primary) lg:flex-row">
      <Sidebar />

      <div className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
        {initialLoading ? (
          <ProfileSkeleton />
        ) : data ? (
          <div className="mx-auto w-full max-w-(--width-content-max)">
            <ProfileHero
              fullName={data.fullName}
              email={data.email}
              createdAt={data.createdAt}
              allowLocationAccess={watch("allowLocationAccess") ?? data.allowLocationAccess}
              editing={isEditing}
              saving={saving}
              onEdit={() => setIsEditing(true)}
              onCancel={handleCancel}
              onSave={handleSubmit(onSubmit)}
            />

            <ProfileStats
              roomsJoined={activityReady ? activity.rooms.length : null}
              updates={activityReady ? activity.feed.items.length : null}
              unread={activityReady ? activity.feed.unread : null}
            />

            <div className="mt-6 grid items-start gap-6 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
              <div className="flex min-w-0 flex-col gap-6">
                <ProfileInfoCard
                  fullName={data.fullName}
                  email={data.email}
                  editing={isEditing}
                  register={register}
                  errors={errors}
                  allowLocationAccess={watch("allowLocationAccess") ?? data.allowLocationAccess}
                  usesGoogle={!data.hasPassword}
                />
                <YourShopsCard rooms={activityReady ? activity.rooms : activity.status === "loading" ? null : []} />
                <PushNotificationsCard />
                <RecentActivityCard endpoint="/api/customers/me/security-events" />
              </div>

              <div className="flex min-w-0 flex-col gap-6">
                <TwoStepCard role="customer" usesGoogle={!data.hasPassword} />
                <ExportDataCard
                  endpoint="/api/customers/me/export"
                  usesGoogle={!data.hasPassword}
                  description="A copy of what CounterCircle holds about you as a file: your details, the rooms you've joined, your messages and reactions, and how notifications reached you. Passwords and sign-in tokens are never included."
                />
                <DeleteAccountCard
                  cookieName="token"
                  endpoint="/api/customers/me"
                  usesGoogle={!data.hasPassword}
                  consequences="Permanently deletes your profile, location, messages and the rooms you've joined. This can't be undone."
                />
              </div>
            </div>
          </div>
        ) : (
          <div className="flex h-full items-center justify-center">
            <p className="text-(--color-text-secondary)">Failed to load profile. Please try again.</p>
          </div>
        )}
      </div>
    </div>
  );
}
