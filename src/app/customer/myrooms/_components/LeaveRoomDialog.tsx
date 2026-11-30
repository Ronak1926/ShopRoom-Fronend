"use client";

import { useEffect, useRef } from "react";

interface Props {
  shopName: string;
  leaving: boolean;
  error: string | null;
  onConfirm: () => void;
  onCancel: () => void;
}

/** Asks before leaving a room. Cancel has focus first, Escape cancels, and nothing can be clicked behind it. */
export default function LeaveRoomDialog({ shopName, leaving, error, onConfirm, onCancel }: Props) {
  const cancelRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    cancelRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !leaving) onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [leaving, onCancel]);

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="leave-room-title">
      <button type="button" aria-label="Close" onClick={onCancel} disabled={leaving} className="absolute inset-0 cursor-default border-0 bg-black/40" />
      <div className="relative w-full max-w-md rounded-2xl bg-(--color-bg-surface) p-6 shadow-(--shadow-lg)">
        <h2 id="leave-room-title" className="text-[18px] font-bold text-(--color-text-primary)">
          Leave {shopName}?
        </h2>
        <p className="mt-2 text-[14px] leading-relaxed text-(--color-text-secondary)">
          You&apos;ll stop getting this shop&apos;s offers and messages, and its chat will disappear from your list. You can join again later from Discover.
        </p>
        {error && (
          <p role="alert" className="mt-3 rounded-lg bg-(--color-danger-light) px-3 py-2 text-[13px] text-(--color-danger)">
            {error}
          </p>
        )}
        <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            ref={cancelRef}
            type="button"
            onClick={onCancel}
            disabled={leaving}
            className="h-11 cursor-pointer rounded-lg border border-(--color-border-default) bg-(--color-bg-surface) px-5 text-[14px] font-semibold text-(--color-text-primary) transition-colors hover:bg-(--color-bg-surface-hover) disabled:opacity-50"
          >
            Stay
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={leaving}
            aria-busy={leaving}
            className="h-11 cursor-pointer rounded-lg border-0 bg-(--color-danger) px-5 text-[14px] font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-60"
          >
            {leaving ? "Leaving…" : "Leave room"}
          </button>
        </div>
      </div>
    </div>
  );
}
