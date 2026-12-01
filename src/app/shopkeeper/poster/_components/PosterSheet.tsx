import Avatar from "@/components/ui/Avatar";
import QrCode from "@/components/ui/QrCode";

export interface PosterOffer {
  title: string;
  terms: string | null;
  validDays: number;
}

interface PosterSheetProps {
  shopName: string;
  logoUrl: string | null;
  /** The invite link the QR code opens. */
  link: string;
  /** The welcome offer, when the shop has switched one on: it becomes the headline. */
  offer: PosterOffer | null;
}

/** "counter.example/join/AB23CD45": the link without its scheme, for people who cannot scan. */
export function shortLink(link: string): string {
  return link.replace(/^https?:\/\//, "").replace(/\/$/, "");
}

const STEPS = ["Open your phone's camera", "Point it at the code", "Tap the link to join"];

/**
 * The counter poster: an A4 sheet (794 x 1123 px at 96 dpi), drawn at that size and scaled down to fit small
 * screens, so what is on screen is what comes out of the printer. The page around it is hidden when printing.
 */
export default function PosterSheet({ shopName, logoUrl, link, offer }: PosterSheetProps) {
  const headline = offer ? `Scan to join & get ${offer.title}` : "Scan to get our offers";
  // A long offer steps the type down so the whole sheet still fits on one page.
  const headlineSize = headline.length <= 40 ? "text-6xl" : headline.length <= 65 ? "text-5xl" : "text-4xl";
  // Lots of text (a long name, offer or small print) makes the QR a little smaller so the footer is never cut off.
  const dense = headline.length > 65 || shopName.length > 28 || (offer?.terms?.length ?? 0) > 100;

  return (
    <article className="poster-sheet mx-auto flex h-280.75 w-198.5 flex-col items-center justify-between gap-5 overflow-hidden border border-(--color-border-default) bg-(--color-bg-surface) px-16 py-10 text-center shadow-(--shadow-lg) zoom-[0.42] sm:zoom-[0.8] lg:zoom-[1] print:border-0 print:shadow-none print:zoom-[1]">
      <div className="flex flex-col items-center gap-3">
        <Avatar name={shopName} src={logoUrl} size="2xl" />
        <p className="text-[32px] leading-tight font-extrabold text-(--color-text-primary)">{shopName}</p>
      </div>

      <div className="flex flex-col items-center gap-3">
        <h1 className={`${headlineSize} leading-[1.1] font-extrabold tracking-tight text-balance text-(--color-brand-primary)`}>{headline}</h1>
        <p className="max-w-140 text-[22px] leading-snug text-(--color-text-secondary)">
          New arrivals, offers and restock alerts from {shopName}, straight to your phone.
        </p>
      </div>

      <div className="rounded-4xl border-[6px] border-(--color-brand-primary) p-3">
        <QrCode value={link} label={`QR code for joining ${shopName}`} className={dense ? "h-76 w-76" : "h-95 w-95"} />
      </div>

      <div className="flex flex-col items-center gap-5">
        <ol className="m-0 flex list-none gap-8 p-0 text-left">
          {STEPS.map((step, i) => (
            <li key={step} className="flex w-47.5 items-center gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-(--color-brand-primary) text-[20px] font-bold text-white">{i + 1}</span>
              <span className="text-[18px] leading-tight font-semibold text-(--color-text-primary)">{step}</span>
            </li>
          ))}
        </ol>
        <p className="text-[18px] text-(--color-text-secondary)">
          No app to download. Or open <span className="font-bold text-(--color-text-primary)">{shortLink(link)}</span>
        </p>
        {offer && (
          <p className="max-w-155 text-[15px] leading-snug text-(--color-text-hint)">
            {offer.terms ? `${offer.terms} ` : ""}Your coupon is valid for {offer.validDays} {offer.validDays === 1 ? "day" : "days"} after you join. One per customer.
          </p>
        )}
        <p className="text-[14px] font-semibold tracking-wide text-(--color-text-hint) uppercase">Powered by CounterCircle</p>
      </div>
    </article>
  );
}
