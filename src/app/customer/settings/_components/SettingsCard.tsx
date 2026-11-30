import type { ReactNode } from "react";

interface Props {
  title: string;
  description?: string;
  children: ReactNode;
}

/** The common frame of a settings section, so every card looks and reads the same. */
export default function SettingsCard({ title, description, children }: Props) {
  return (
    <section className="rounded-2xl border border-(--color-border-default) bg-(--color-bg-surface) p-5 shadow-(--shadow-xs) sm:p-6">
      <h2 className="text-[17px] font-bold text-(--color-text-primary)">{title}</h2>
      {description && <p className="mt-1 mb-5 text-[13px] text-(--color-text-secondary)">{description}</p>}
      {!description && <div className="mb-5" />}
      {children}
    </section>
  );
}
