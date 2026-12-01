import LocalOfferOutlinedIcon from "@mui/icons-material/LocalOfferOutlined";

/** What joining earns: the shop's welcome offer, shown on the invite page above the sign-in choices. */
export default function OfferBanner({ title, validDays }: { title: string; validDays: number }) {
  return (
    <div className="mt-5 flex items-start gap-3 rounded-xl border-2 border-dashed border-(--color-brand-primary-muted) bg-(--color-brand-primary-light) px-4 py-3 text-left">
      <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-(--color-brand-primary) text-white">
        <LocalOfferOutlinedIcon sx={{ fontSize: 17 }} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-semibold tracking-wide text-(--color-brand-primary) uppercase">Welcome offer</p>
        <p className="text-[15px] leading-snug font-bold text-(--color-auth-ink)">Join and get {title}</p>
        <p className="mt-0.5 text-[12px] text-(--color-auth-ink-muted)">Your coupon is valid for {validDays} {validDays === 1 ? "day" : "days"} after you join.</p>
      </div>
    </div>
  );
}
