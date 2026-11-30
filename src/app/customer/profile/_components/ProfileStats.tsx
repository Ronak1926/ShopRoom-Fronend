import Link from "next/link";
import type { ReactNode } from "react";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import NotificationsNoneOutlinedIcon from "@mui/icons-material/NotificationsNoneOutlined";
import MarkEmailUnreadOutlinedIcon from "@mui/icons-material/MarkEmailUnreadOutlined";

interface Props {
  /** null while loading or when loading failed. */
  roomsJoined: number | null;
  updates: number | null;
  unread: number | null;
}

function Tile({ href, icon, value, label }: { href: string; icon: ReactNode; value: number | null; label: string }) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-4 rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-4 shadow-(--shadow-xs) transition-shadow hover:shadow-(--shadow-md) sm:p-5"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-(--color-brand-primary-light) text-(--color-brand-primary)">{icon}</span>
      <span className="min-w-0">
        {value === null ? (
          <span className="block h-7 w-10 animate-pulse rounded bg-(--color-bg-surface-hover)" aria-label="Loading" />
        ) : (
          <span className="block text-[26px] leading-8 font-bold text-(--color-text-primary)">{value}</span>
        )}
        <span className="block truncate text-[13px] text-(--color-text-secondary)">{label}</span>
      </span>
    </Link>
  );
}

export default function ProfileStats({ roomsJoined, updates, unread }: Props) {
  return (
    <div className="mt-6 grid gap-4 sm:grid-cols-3">
      <Tile href="/customer/myrooms" icon={<StorefrontOutlinedIcon />} value={roomsJoined} label="Shops joined" />
      <Tile href="/customer/updates" icon={<NotificationsNoneOutlinedIcon />} value={updates} label="Updates in 30 days" />
      <Tile href="/customer/updates" icon={<MarkEmailUnreadOutlinedIcon />} value={unread} label="Unread updates" />
    </div>
  );
}
