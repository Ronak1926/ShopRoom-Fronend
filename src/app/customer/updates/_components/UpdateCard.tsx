import Link from "next/link";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import StorefrontOutlinedIcon from "@mui/icons-material/StorefrontOutlined";
import Avatar from "@/components/ui/Avatar";
import type { FeedItem } from "@/features/push/pushApi";
import { timeAgo } from "@/utils/timeAgo";

interface Props {
  item: FeedItem;
  logoUrl: string | null;
  onPlay: (item: FeedItem) => void;
}

export default function UpdateCard({ item, logoUrl, onPlay }: Props) {
  return (
    <li>
      <article
        className={`flex gap-4 rounded-2xl border bg-(--color-bg-surface) p-4 shadow-(--shadow-xs) transition-shadow hover:shadow-(--shadow-md) sm:p-5 ${
          item.read ? "border-(--color-border-default)" : "border-(--color-brand-primary-muted)"
        }`}
      >
        <Avatar name={item.shopName} src={logoUrl} size="lg" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-[15px] font-bold text-(--color-text-primary)">{item.shopName}</p>
              <p className="text-[12px] text-(--color-text-hint)" suppressHydrationWarning>
                {timeAgo(item.sentAt)}
              </p>
            </div>
            {!item.read && (
              <span className="shrink-0 rounded-full bg-(--color-brand-primary-light) px-2.5 py-0.5 text-[11px] font-semibold text-(--color-brand-primary)">New</span>
            )}
          </div>

          <p className="mt-2 line-clamp-3 text-[14px] leading-relaxed break-words text-(--color-text-secondary)">{item.message ?? "Sent you a notification"}</p>

          <div className="mt-3 flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => onPlay(item)}
              className="flex h-9 cursor-pointer items-center gap-1 rounded-lg border-0 bg-(--color-brand-primary) px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-(--color-brand-primary-hover)"
            >
              <PlayArrowRoundedIcon sx={{ fontSize: 18 }} /> Play banner
            </button>
            <Link
              href={`/customer/room/${item.roomId}`}
              className="flex h-9 items-center gap-1.5 rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-3.5 text-[13px] font-semibold text-(--color-text-secondary) transition-colors hover:bg-(--color-bg-surface-hover)"
            >
              <StorefrontOutlinedIcon sx={{ fontSize: 16 }} /> Visit room
            </Link>
          </div>
        </div>
      </article>
    </li>
  );
}
