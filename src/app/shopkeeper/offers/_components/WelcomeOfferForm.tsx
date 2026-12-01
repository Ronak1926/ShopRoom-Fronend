"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import Switch from "@/components/ui/Switch";
import CouponCard from "@/components/offers/CouponCard";
import { saveOffer, type WelcomeOffer } from "@/features/offers/api";
import { OFFER_SUGGESTIONS, VALID_DAYS_CHOICES, offerSchema, type OfferValues } from "../_schemas/offerSchema";

const field = "w-full rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3 text-sm text-(--color-text-primary) outline-none focus:border-(--color-brand-primary)";

interface Props {
  initial: WelcomeOffer;
  onSaved: (offer: WelcomeOffer) => void;
}

/** Switch the welcome offer on, word it, and see the coupon exactly as a new member will. */
export default function WelcomeOfferForm({ initial, onSaved }: Props) {
  const [message, setMessage] = useState<{ kind: "ok" | "error"; text: string } | null>(null);
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting, isDirty },
    reset,
  } = useForm<OfferValues>({
    resolver: zodResolver(offerSchema),
    defaultValues: { enabled: initial.enabled, title: initial.title, terms: initial.terms ?? "", validDays: initial.validDays },
  });

  const enabled = watch("enabled");
  const title = watch("title");
  const terms = watch("terms");
  const validDays = watch("validDays");

  async function onSubmit(values: OfferValues) {
    setMessage(null);
    try {
      const saved = await saveOffer({ ...values, terms: values.terms || null });
      reset({ enabled: saved.offer.enabled, title: saved.offer.title, terms: saved.offer.terms ?? "", validDays: saved.offer.validDays });
      onSaved(saved.offer);
      setMessage({ kind: "ok", text: saved.message });
    } catch (err) {
      setMessage({ kind: "error", text: (err as { response?: { data?: { message?: string } } })?.response?.data?.message ?? "Couldn't save the offer. Please try again." });
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="grid gap-6 lg:grid-cols-2">
      <section className="flex flex-col gap-5 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <h2 className="text-[16px] font-bold text-(--color-text-primary)">Give new members a coupon</h2>
            <p className="mt-0.5 text-[13px] text-(--color-text-secondary)">{enabled ? "On: everyone who joins from now on gets one." : "Off: new members don't get a coupon."}</p>
          </div>
          <Switch checked={enabled} onChange={(next) => setValue("enabled", next, { shouldDirty: true })} label="Give new members a welcome coupon" />
        </div>

        <div>
          <label htmlFor="offer-title" className="text-[13px] font-semibold text-(--color-text-primary)">
            What do they get?
          </label>
          <input id="offer-title" {...register("title")} maxLength={80} placeholder="10% off your first purchase" className={`${field} mt-1.5 h-11`} />
          {errors.title && <p className="mt-1 text-[12px] text-(--color-danger)">{errors.title.message}</p>}
          <div className="mt-2 flex flex-wrap gap-2">
            {OFFER_SUGGESTIONS.map((suggestion) => (
              <button
                key={suggestion}
                type="button"
                onClick={() => setValue("title", suggestion, { shouldDirty: true, shouldValidate: true })}
                className="cursor-pointer rounded-full border border-(--color-border-default) bg-(--color-bg-page) px-3 py-1 text-[12px] text-(--color-text-secondary) transition-colors hover:border-(--color-brand-primary) hover:text-(--color-brand-primary)"
              >
                {suggestion}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label htmlFor="offer-days" className="text-[13px] font-semibold text-(--color-text-primary)">
            How long is it valid after they join?
          </label>
          <select id="offer-days" {...register("validDays", { valueAsNumber: true })} className={`${field} mt-1.5 h-11 cursor-pointer`}>
            {VALID_DAYS_CHOICES.map((days) => (
              <option key={days} value={days}>
                {days} days
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="offer-terms" className="text-[13px] font-semibold text-(--color-text-primary)">
            Small print <span className="font-normal text-(--color-text-hint)">(optional)</span>
          </label>
          <textarea id="offer-terms" {...register("terms")} maxLength={200} rows={2} placeholder="Minimum purchase of ₹500. One per customer." className={`${field} mt-1.5 resize-none py-2.5`} />
          {errors.terms && <p className="mt-1 text-[12px] text-(--color-danger)">{errors.terms.message}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={isSubmitting || !isDirty}
            className="h-11 cursor-pointer rounded-lg border-0 bg-(--color-brand-primary) px-6 text-[14px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover) disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? "Saving…" : "Save offer"}
          </button>
          {message && (
            <p role={message.kind === "error" ? "alert" : "status"} className={`text-[13px] ${message.kind === "error" ? "text-(--color-danger)" : "text-(--color-success-text)"}`}>
              {message.text}
            </p>
          )}
        </div>
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-[16px] font-bold text-(--color-text-primary)">What a new member sees</h2>
        <CouponCard
          title={title.trim() || "Your offer appears here"}
          code="K7M2-9QXP"
          terms={terms.trim() || null}
          sample
          note={`Valid for ${Number.isFinite(validDays) ? validDays : initial.validDays} days after they join.`}
        />
        <p className="text-[12px] text-(--color-text-hint)">
          It appears on your invite page and QR poster, in the link preview when you share on WhatsApp, and in their room after they join. Each customer gets one coupon, even if they leave and rejoin.
        </p>
      </section>
    </form>
  );
}
