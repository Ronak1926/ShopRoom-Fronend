interface SwitchProps {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  disabled?: boolean;
}

/** An on/off switch. `label` is announced to screen readers; the visible text sits next to it. */
export default function Switch({ checked, onChange, label, disabled = false }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-0 transition-colors focus-visible:ring-2 focus-visible:ring-(--color-brand-primary)/40 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-(--color-brand-primary)" : "bg-(--color-border-strong)"
      }`}
    >
      <span className={`absolute left-1 h-5 w-5 rounded-full bg-white shadow-(--shadow-xs) transition-transform ${checked ? "translate-x-5" : "translate-x-0"}`} />
    </button>
  );
}
