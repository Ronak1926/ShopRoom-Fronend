import type { ReactNode } from "react";
import CalendarMonthOutlinedIcon from "@mui/icons-material/CalendarMonthOutlined";
import LocationOnOutlinedIcon from "@mui/icons-material/LocationOnOutlined";
import LocationOffOutlinedIcon from "@mui/icons-material/LocationOffOutlined";
import EditOutlinedIcon from "@mui/icons-material/EditOutlined";
import CloseOutlinedIcon from "@mui/icons-material/CloseOutlined";
import CheckOutlinedIcon from "@mui/icons-material/CheckOutlined";
import Avatar from "@/components/ui/Avatar";

interface Props {
  fullName: string;
  email: string;
  createdAt: string;
  allowLocationAccess: boolean;
  editing: boolean;
  saving: boolean;
  onEdit: () => void;
  onCancel: () => void;
  onSave: () => void;
}

const MEMBER_SINCE = new Intl.DateTimeFormat("en-IN", { day: "numeric", month: "long", year: "numeric" });

function Chip({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-(--color-border-default) bg-(--color-bg-page) px-3 py-1 text-[12px] font-medium text-(--color-text-secondary)">
      {icon}
      {children}
    </span>
  );
}

export default function ProfileHero({ fullName, email, createdAt, allowLocationAccess, editing, saving, onEdit, onCancel, onSave }: Props) {
  return (
    <section className="overflow-hidden rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) shadow-(--shadow-xs)">
      <div className="relative h-28 bg-linear-to-br from-(--color-brand-primary) to-(--color-brand-primary-active) sm:h-32">
        <span aria-hidden="true" className="absolute -top-10 -right-6 h-40 w-40 rounded-full bg-white/10" />
        <span aria-hidden="true" className="absolute right-24 -bottom-12 h-32 w-32 rounded-full bg-white/10" />
      </div>

      <div className="flex flex-col gap-4 px-5 pb-6 sm:flex-row sm:items-end sm:justify-between sm:px-8">
        <div className="flex min-w-0 flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
          <Avatar name={fullName} size="2xl" className="-mt-12 ring-4 ring-(--color-bg-surface) sm:-mt-14" />
          <div className="min-w-0 sm:pb-1">
            <h1 className="truncate text-[22px] font-bold leading-tight text-(--color-text-primary) sm:text-[26px]">{fullName}</h1>
            <p className="truncate text-[14px] text-(--color-text-secondary)">{email}</p>
          </div>
        </div>

        {editing ? (
          <div className="flex items-center gap-2 sm:pb-1">
            <button
              type="button"
              onClick={onCancel}
              disabled={saving}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-4 text-[13px] font-semibold text-(--color-text-secondary) transition-colors hover:bg-(--color-bg-surface-hover) disabled:opacity-50"
            >
              <CloseOutlinedIcon sx={{ fontSize: 16 }} /> Cancel
            </button>
            <button
              type="button"
              onClick={onSave}
              disabled={saving}
              className="flex h-10 cursor-pointer items-center gap-1.5 rounded-lg border-0 bg-(--color-brand-primary) px-4 text-[13px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover) disabled:opacity-50"
            >
              <CheckOutlinedIcon sx={{ fontSize: 16 }} /> {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={onEdit}
            className="flex h-10 cursor-pointer items-center justify-center gap-1.5 rounded-lg border-0 bg-(--color-brand-primary-light) px-4 text-[13px] font-semibold text-(--color-brand-primary) transition-opacity hover:opacity-90 sm:mb-1"
          >
            <EditOutlinedIcon sx={{ fontSize: 16 }} /> Edit profile
          </button>
        )}
      </div>

      <div className="flex flex-wrap gap-2 border-t border-(--color-border-default) px-5 py-4 sm:px-8">
        <Chip icon={<CalendarMonthOutlinedIcon sx={{ fontSize: 15 }} />}>
          <span suppressHydrationWarning>Member since {MEMBER_SINCE.format(new Date(createdAt))}</span>
        </Chip>
        <Chip icon={allowLocationAccess ? <LocationOnOutlinedIcon sx={{ fontSize: 15 }} /> : <LocationOffOutlinedIcon sx={{ fontSize: 15 }} />}>
          Location sharing {allowLocationAccess ? "on" : "off"}
        </Chip>
      </div>
    </section>
  );
}
