import type { ReactNode } from "react";

interface InfoTileProps {
  icon: ReactNode;
  label: string;
  children: ReactNode;
  className?: string;
}

/** A labelled fact with a tinted icon — one tile of the Room Info details grid. */
export default function InfoTile({ icon, label, children, className = "" }: InfoTileProps) {
  return (
    <div className={`flex items-center gap-3 rounded-xl border border-(--color-border-default) bg-(--color-bg-page) p-3 ${className}`}>
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-(--color-brand-primary-light) text-(--color-brand-primary)">
        {icon}
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-(--color-text-hint) uppercase">{label}</p>
        <div className="text-[14px] leading-snug font-medium wrap-break-word text-(--color-text-primary)">{children}</div>
      </div>
    </div>
  );
}
