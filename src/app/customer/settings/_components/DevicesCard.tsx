"use client";

import { useEffect, useState } from "react";
import DevicesOutlinedIcon from "@mui/icons-material/DevicesOutlined";
import PhoneAndroidOutlinedIcon from "@mui/icons-material/PhoneAndroidOutlined";
import ComputerOutlinedIcon from "@mui/icons-material/ComputerOutlined";
import { listDevices, removeDevice, type DeviceSummary } from "@/features/customer/preferences";
import { timeAgo } from "@/utils/timeAgo";
import SettingsCard from "./SettingsCard";

type Load = "loading" | "ready" | "error";

export default function DevicesCard() {
  const [devices, setDevices] = useState<DeviceSummary[]>([]);
  const [load, setLoad] = useState<Load>("loading");
  const [confirming, setConfirming] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    listDevices().then(
      (next) => {
        if (cancelled) return;
        setDevices(next);
        setLoad("ready");
      },
      () => {
        if (!cancelled) setLoad("error");
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  async function remove(device: DeviceSummary) {
    setBusy(device.id);
    setError(null);
    try {
      await removeDevice(device.id);
      setDevices((prev) => prev.filter((d) => d.id !== device.id));
      setConfirming(null);
    } catch {
      setError("We couldn't remove that device. Please try again.");
    } finally {
      setBusy(null);
    }
  }

  return (
    <SettingsCard title="Devices that get notifications" description="These browsers and phones receive your push notifications. Remove one you no longer use.">
      {load === "loading" ? (
        <div className="flex animate-pulse flex-col gap-3" aria-busy="true" aria-label="Loading your devices">
          {[0, 1].map((i) => (
            <div key={i} className="h-14 rounded-lg bg-(--color-bg-surface-hover)" />
          ))}
        </div>
      ) : load === "error" ? (
        <p className="text-[14px] text-(--color-text-secondary)">We couldn&apos;t load your devices. Please refresh and try again.</p>
      ) : devices.length === 0 ? (
        <div className="flex items-start gap-3 text-[14px] text-(--color-text-secondary)">
          <DevicesOutlinedIcon className="mt-0.5 shrink-0 text-(--color-text-hint)" />
          <p>No device is set up for notifications yet. Turn on Push Notifications for this browser to add it.</p>
        </div>
      ) : (
        <>
          {error && (
            <p role="alert" className="mb-3 rounded-lg bg-(--color-danger-light) px-3 py-2 text-[13px] text-(--color-danger)">
              {error}
            </p>
          )}
          <ul>
            {devices.map((device) => (
              <li key={device.id} className="flex flex-wrap items-center gap-3 border-t border-(--color-border-default) py-3 first:border-t-0 first:pt-0">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--color-brand-primary-light) text-(--color-brand-primary)">
                  {device.platform === "WEB" ? <ComputerOutlinedIcon sx={{ fontSize: 20 }} /> : <PhoneAndroidOutlinedIcon sx={{ fontSize: 20 }} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[14px] font-semibold text-(--color-text-primary)">{device.device}</span>
                  <span className="block text-[12px] text-(--color-text-secondary)" suppressHydrationWarning>
                    Last active {timeAgo(device.lastSeenAt)}
                  </span>
                </span>
                {confirming === device.id ? (
                  <span className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => remove(device)}
                      disabled={busy === device.id}
                      className="h-9 cursor-pointer rounded-lg border-0 bg-(--color-danger) px-3 text-[13px] font-semibold text-white hover:opacity-90 disabled:opacity-60"
                    >
                      {busy === device.id ? "Removing…" : "Remove"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setConfirming(null)}
                      disabled={busy === device.id}
                      className="h-9 cursor-pointer rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3 text-[13px] font-semibold text-(--color-text-secondary) hover:bg-(--color-bg-surface-hover)"
                    >
                      Keep
                    </button>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirming(device.id)}
                    className="h-9 cursor-pointer rounded-lg border-0 bg-transparent px-3 text-[13px] font-semibold text-(--color-text-secondary) transition-colors hover:bg-(--color-danger-light) hover:text-(--color-danger)"
                  >
                    Remove
                  </button>
                )}
              </li>
            ))}
          </ul>
        </>
      )}
    </SettingsCard>
  );
}
