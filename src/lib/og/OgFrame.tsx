import type { ReactNode } from "react";
import { SITE_NAME } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 };

// next/og renders with its own engine: inline styles and flexbox only, no Tailwind classes and
// no CSS variables. These mirror --color-auth-primary, --color-brand-primary-active,
// --color-auth-ink and --color-auth-ink-muted in globals.css.
export const OG_COLORS = {
  gradient: "linear-gradient(135deg, #3a2db0 0%, #4329bb 45%, #6c47ff 100%)",
  primary: "#4329bb",
  ink: "#19192f",
  inkMuted: "#474554",
  tint: "#eeedfe",
  tintText: "#3c3489",
};

export const OG_FONT = "Manrope";

/** The brand gradient, soft rings and the CounterCircle header that every share image has. */
export default function OgFrame({ logoSrc, children }: { logoSrc: string; children: ReactNode }) {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        position: "relative",
        overflow: "hidden",
        fontFamily: OG_FONT,
        color: "#ffffff",
        background: OG_COLORS.gradient,
      }}
    >
      <div style={{ position: "absolute", top: -230, right: -170, width: 640, height: 640, borderRadius: 9999, border: "2px solid rgba(255,255,255,0.14)", display: "flex" }} />
      <div style={{ position: "absolute", top: -130, right: -70, width: 440, height: 440, borderRadius: 9999, border: "2px solid rgba(255,255,255,0.1)", display: "flex" }} />
      <div style={{ position: "absolute", bottom: -280, left: -220, width: 560, height: 560, borderRadius: 9999, background: "rgba(255,255,255,0.06)", display: "flex" }} />

      <div style={{ position: "relative", width: "100%", height: "100%", display: "flex", flexDirection: "column", padding: "56px 80px" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 18 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 68, height: 68, borderRadius: 20, background: "#ffffff" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={logoSrc} width={46} height={46} alt="" />
          </div>
          <div style={{ fontSize: 36, fontWeight: 800, letterSpacing: -0.5 }}>{SITE_NAME}</div>
        </div>
        {children}
      </div>
    </div>
  );
}
