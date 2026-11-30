"use client";

import { useRouter } from "next/navigation";
import type { ReactNode } from "react";
import type { UseFormRegister, FieldErrors } from "react-hook-form";
import PersonOutlinedIcon from "@mui/icons-material/PersonOutlined";
import EmailOutlinedIcon from "@mui/icons-material/EmailOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import VpnKeyOutlinedIcon from "@mui/icons-material/VpnKeyOutlined";
import LogoutOutlinedIcon from "@mui/icons-material/LogoutOutlined";
import type { CustomerProfileFormValues } from "../_schemas/customerProfileSchema";

interface Props {
  fullName: string;
  email: string;
  editing: boolean;
  register: UseFormRegister<CustomerProfileFormValues>;
  errors: FieldErrors<CustomerProfileFormValues>;
  allowLocationAccess: boolean;
  usesGoogle: boolean;
}

const inputCls =
  "h-11 w-full rounded-lg border border-(--color-border-default) bg-(--color-bg-page) px-3.5 text-[14px] text-(--color-text-primary) outline-none transition-colors focus:border-(--color-brand-primary) focus:ring-2 focus:ring-(--color-brand-primary)/15";

function Field({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-(--color-brand-primary-light) text-(--color-brand-primary)">{icon}</span>
      <div className="min-w-0 flex-1">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-(--color-text-hint)">{label}</p>
        <div className="mt-0.5 break-words text-[15px] font-medium text-(--color-text-primary)">{children}</div>
      </div>
    </div>
  );
}

export default function ProfileInfoCard({ fullName, email, editing, register, errors, allowLocationAccess, usesGoogle }: Props) {
  const router = useRouter();

  return (
    <section className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-5 shadow-(--shadow-xs) sm:p-6">
      <div className="mb-5 flex items-center justify-between gap-3">
        <h2 className="text-[17px] font-bold text-(--color-text-primary)">Personal details</h2>
        {editing && <span className="rounded-full bg-(--color-brand-primary-light) px-3 py-1 text-[12px] font-semibold text-(--color-brand-primary)">Editing</span>}
      </div>

      <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
        <Field icon={<PersonOutlinedIcon sx={{ fontSize: 20 }} />} label="Full name">
          {editing ? (
            <>
              <input className={`${inputCls} mt-1`} placeholder="Your full name" aria-label="Full name" aria-invalid={!!errors.fullName} {...register("fullName")} />
              {errors.fullName?.message && <p className="mt-1 text-[12px] font-normal text-(--color-danger)">{errors.fullName.message}</p>}
            </>
          ) : (
            fullName
          )}
        </Field>

        <Field icon={<VpnKeyOutlinedIcon sx={{ fontSize: 20 }} />} label="Sign-in method">
          {usesGoogle ? "Google account" : "Email and password"}
        </Field>

        <div className="sm:col-span-2">
          <Field icon={<EmailOutlinedIcon sx={{ fontSize: 20 }} />} label="Email address">
            {email}
          </Field>
        </div>

        <div className="rounded-xl border border-(--color-border-default) bg-(--color-bg-page) p-4 sm:col-span-2">
          <div className="flex items-center justify-between gap-4">
            <Field icon={<LocationOnOutlinedIcon sx={{ fontSize: 20 }} />} label="Location sharing">
              {editing ? "Choose below" : allowLocationAccess ? "Enabled" : "Disabled"}
              <p className="mt-0.5 text-[13px] font-normal text-(--color-text-secondary)">Used to show shops and rooms near you. You can turn it off any time.</p>
            </Field>
            {editing && (
              <label className="relative inline-flex shrink-0 cursor-pointer items-center">
                <input type="checkbox" role="switch" aria-label="Share my location" className="peer sr-only" {...register("allowLocationAccess")} />
                <span className="h-7 w-12 rounded-full bg-(--color-border-strong) transition-colors peer-checked:bg-(--color-brand-primary) peer-focus-visible:ring-2 peer-focus-visible:ring-(--color-brand-primary)/40" />
                <span className="absolute top-1 left-1 h-5 w-5 rounded-full bg-white shadow-(--shadow-xs) transition-transform peer-checked:translate-x-5" />
              </label>
            )}
          </div>
        </div>
      </div>

      <div className="mt-6 border-t border-(--color-border-default) pt-5">
        <button
          type="button"
          onClick={() => router.push("/customer/logout")}
          className="flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-xl border-0 bg-(--color-danger-light) text-[14px] font-semibold text-(--color-danger) transition-opacity hover:opacity-90 sm:w-auto sm:px-6"
        >
          <LogoutOutlinedIcon sx={{ fontSize: 18 }} />
          Sign out
        </button>
      </div>
    </section>
  );
}
