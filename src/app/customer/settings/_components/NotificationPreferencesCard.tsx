"use client";

import { useEffect, useState } from "react";
import BedtimeOutlinedIcon from "@mui/icons-material/BedtimeOutlined";
import NearMeOutlinedIcon from "@mui/icons-material/NearMeOutlined";
import Switch from "@/components/ui/Switch";
import { formatClock, minutesToTime, timeToMinutes } from "@/features/customer/clock";
import { getPreferences, savePreferences, type Preferences } from "@/features/customer/preferences";
import SettingsCard from "./SettingsCard";

const timeInputCls =
  "h-11 w-full rounded-lg border border-(--color-border-default) bg-(--color-bg-page) px-3 text-[14px] text-(--color-text-primary) outline-none focus:border-(--color-brand-primary) focus:ring-2 focus:ring-(--color-brand-primary)/15 disabled:opacity-50";

type State = { status: "loading" } | { status: "error" } | { status: "ready"; saved: Preferences };

export default function NotificationPreferencesCard() {
  const [state, setState] = useState<State>({ status: "loading" });
  const [enabled, setEnabled] = useState(false);
  const [start, setStart] = useState("22:00");
  const [end, setEnd] = useState("07:00");
  const [radius, setRadius] = useState<string>("any");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);

  function adopt(prefs: Preferences) {
    setState({ status: "ready", saved: prefs });
    setEnabled(prefs.quietHours.enabled);
    setStart(minutesToTime(prefs.quietHours.startMin));
    setEnd(minutesToTime(prefs.quietHours.endMin));
    setRadius(prefs.maxOfferRadiusKm === null ? "any" : String(prefs.maxOfferRadiusKm));
  }

  useEffect(() => {
    let cancelled = false;
    getPreferences().then(
      (prefs) => {
        if (!cancelled) adopt(prefs);
      },
      () => {
        if (!cancelled) setState({ status: "error" });
      },
    );
    return () => {
      cancelled = true;
    };
  }, []);

  // The placeholder is as tall as the loaded card (about 320 px), so the cards below do not jump down when it fills in.
  if (state.status === "loading") {
    return (
      <SettingsCard title="Quiet hours and offers" description="Choose when and how far away you hear from shops.">
        <div className="flex min-h-80 animate-pulse flex-col gap-3" aria-busy="true" aria-label="Loading your preferences">
          <div className="h-12 rounded-lg bg-(--color-bg-surface-hover)" />
          <div className="h-12 rounded-lg bg-(--color-bg-surface-hover)" />
        </div>
      </SettingsCard>
    );
  }
  if (state.status === "error") {
    return (
      <SettingsCard title="Quiet hours and offers" description="Choose when and how far away you hear from shops.">
        <p className="text-[14px] text-(--color-text-secondary)">We couldn&apos;t load your preferences. Please refresh and try again.</p>
      </SettingsCard>
    );
  }

  const startMin = timeToMinutes(start);
  const endMin = timeToMinutes(end);
  const timesValid = startMin !== null && endMin !== null && startMin !== endMin;
  const { saved } = state;
  const savedRadius = saved.maxOfferRadiusKm === null ? "any" : String(saved.maxOfferRadiusKm);
  const changed =
    enabled !== saved.quietHours.enabled ||
    (enabled && (startMin !== saved.quietHours.startMin || endMin !== saved.quietHours.endMin)) ||
    radius !== savedRadius;
  const blocked = enabled && !timesValid;

  async function save() {
    if (blocked) return;
    setSaving(true);
    setMessage(null);
    try {
      const next = await savePreferences({
        quietHours: { enabled, startMin: startMin ?? saved.quietHours.startMin, endMin: endMin ?? saved.quietHours.endMin },
        maxOfferRadiusKm: radius === "any" ? null : Number(radius),
      });
      adopt(next);
      setMessage({ ok: true, text: "Saved. Your new preferences apply to the next notification." });
    } catch {
      setMessage({ ok: false, text: "We couldn't save your preferences. Please try again." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <SettingsCard title="Quiet hours and offers" description="Choose when and how far away you hear from shops.">
      <div className="flex flex-col gap-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex min-w-0 items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--color-brand-primary-light) text-(--color-brand-primary)">
              <BedtimeOutlinedIcon sx={{ fontSize: 20 }} />
            </span>
            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-(--color-text-primary)">Quiet hours</p>
              <p className="text-[13px] text-(--color-text-secondary)">
                {enabled && timesValid ? `No notifications from ${formatClock(startMin)} to ${formatClock(endMin)}.` : "Pause notifications at night. They won't be sent at all while quiet hours are on."}
              </p>
            </div>
          </div>
          <Switch checked={enabled} onChange={setEnabled} label="Quiet hours" />
        </div>

        {enabled && (
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-[12px] font-semibold tracking-wide text-(--color-text-hint) uppercase">
              From
              <input type="time" value={start} onChange={(e) => setStart(e.target.value)} className={`${timeInputCls} font-normal normal-case`} />
            </label>
            <label className="flex flex-col gap-1 text-[12px] font-semibold tracking-wide text-(--color-text-hint) uppercase">
              Until
              <input type="time" value={end} onChange={(e) => setEnd(e.target.value)} className={`${timeInputCls} font-normal normal-case`} />
            </label>
            {!timesValid && (
              <p role="alert" className="text-[13px] text-(--color-danger) sm:col-span-2">
                Pick two different times. A window such as 10:00 pm until 7:00 am is fine.
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-2 border-t border-(--color-border-default) pt-5">
          <div className="flex items-start gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--color-brand-primary-light) text-(--color-brand-primary)">
              <NearMeOutlinedIcon sx={{ fontSize: 20 }} />
            </span>
            <div className="min-w-0">
              <label htmlFor="offer-radius" className="text-[15px] font-semibold text-(--color-text-primary)">
                Offers near me
              </label>
              <p className="text-[13px] text-(--color-text-secondary)">Only get location based offers from shops within this distance. Shops you joined can still message you.</p>
            </div>
          </div>
          <select
            id="offer-radius"
            value={radius}
            onChange={(e) => setRadius(e.target.value)}
            className="h-11 w-full cursor-pointer rounded-lg border border-(--color-border-default) bg-(--color-bg-page) px-3 text-[14px] text-(--color-text-primary) outline-none focus:border-(--color-brand-primary) sm:ml-13 sm:w-60"
          >
            <option value="any">Any distance</option>
            {saved.radiusChoicesKm.map((km) => (
              <option key={km} value={String(km)}>
                Within {km} km
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-3 border-t border-(--color-border-default) pt-5">
          <button
            type="button"
            onClick={save}
            disabled={saving || blocked || !changed}
            aria-busy={saving}
            className="h-11 cursor-pointer rounded-lg border-0 bg-(--color-brand-primary) px-6 text-[14px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover) disabled:cursor-not-allowed disabled:opacity-50"
          >
            {saving ? "Saving…" : "Save preferences"}
          </button>
          {message && (
            <p role={message.ok ? "status" : "alert"} className={`text-[13px] ${message.ok ? "text-(--color-success-text)" : "text-(--color-danger)"}`}>
              {message.text}
            </p>
          )}
        </div>
      </div>
    </SettingsCard>
  );
}
