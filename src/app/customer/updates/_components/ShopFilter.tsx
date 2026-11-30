import type { ReactNode } from "react";
import Avatar from "@/components/ui/Avatar";

export interface ShopOption {
  roomId: string;
  shopName: string;
  logoUrl: string | null;
  count: number;
}

interface Props {
  options: ShopOption[];
  selected: string | null;
  total: number;
  onSelect: (roomId: string | null) => void;
  layout: "chips" | "list";
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={`shrink-0 cursor-pointer rounded-full border px-3.5 py-1.5 text-[13px] font-semibold whitespace-nowrap transition-colors ${
        active
          ? "border-(--color-brand-primary) bg-(--color-brand-primary-light) text-(--color-brand-primary)"
          : "border-(--color-border-default) bg-(--color-bg-surface) text-(--color-text-secondary) hover:bg-(--color-bg-surface-hover)"
      }`}
    >
      {children}
    </button>
  );
}

function Row({ active, onClick, count, children }: { active: boolean; onClick: () => void; count: number; children: ReactNode }) {
  return (
    <li>
      <button
        type="button"
        onClick={onClick}
        aria-pressed={active}
        className={`flex w-full cursor-pointer items-center gap-2.5 rounded-lg border-0 px-2.5 py-2 text-left transition-colors ${
          active ? "bg-(--color-brand-primary-light) text-(--color-brand-primary)" : "bg-transparent text-(--color-text-primary) hover:bg-(--color-bg-surface-hover)"
        }`}
      >
        {children}
        <span className="ml-auto shrink-0 text-[12px] font-semibold text-(--color-text-hint)">{count}</span>
      </button>
    </li>
  );
}

/** Filters the feed by shop: scrolling chips on a phone, a list in the side rail on a wide screen. */
export default function ShopFilter({ options, selected, total, onSelect, layout }: Props) {
  if (layout === "chips") {
    return (
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 sm:-mx-6 sm:px-6" role="group" aria-label="Filter by shop">
        <Chip active={selected === null} onClick={() => onSelect(null)}>
          All ({total})
        </Chip>
        {options.map((o) => (
          <Chip key={o.roomId} active={selected === o.roomId} onClick={() => onSelect(o.roomId)}>
            {o.shopName} ({o.count})
          </Chip>
        ))}
      </div>
    );
  }

  return (
    <nav aria-label="Filter by shop" className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-3 shadow-(--shadow-xs)">
      <p className="px-2 pt-1 pb-2 text-[12px] font-semibold tracking-wide text-(--color-text-hint) uppercase">Your shops</p>
      <ul className="flex flex-col gap-0.5">
        <Row active={selected === null} onClick={() => onSelect(null)} count={total}>
          <span className="text-[14px] font-medium">All shops</span>
        </Row>
        {options.map((o) => (
          <Row key={o.roomId} active={selected === o.roomId} onClick={() => onSelect(o.roomId)} count={o.count}>
            <Avatar name={o.shopName} src={o.logoUrl} size="xs" />
            <span className="truncate text-[14px] font-medium">{o.shopName}</span>
          </Row>
        ))}
      </ul>
    </nav>
  );
}
