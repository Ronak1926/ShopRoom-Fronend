import { ImageResponse } from "next/og";
import { loadBrandLogo, loadOgFonts } from "@/lib/og/assets";
import OgFrame, { OG_COLORS, OG_SIZE } from "@/lib/og/OgFrame";
import { SITE_NAME } from "@/lib/site";
import { getInviteShare } from "./_utils/getInviteShare";
import { clipName, drawable, memberLabel, nameFontSize } from "./_utils/inviteShare";
import { loadShopLogo } from "./_utils/loadShopLogo";

export const alt = `An invitation to join a shop's room on ${SITE_NAME}`;
export const size = OG_SIZE;
export const contentType = "image/png";

const FALLBACK_HEADING = "a shop's room";
const FALLBACK_SUBLINE = "Chat with the shop and get updates on new arrivals and offers.";

export default async function InviteImage({ params }: { params: Promise<{ code: string }> }) {
  const { code } = await params;
  const [share, logoSrc, fonts] = await Promise.all([getInviteShare(code), loadBrandLogo(), loadOgFonts()]);
  const shopLogo = await loadShopLogo(share?.logoUrl ?? null);

  const name = share ? drawable(clipName(share.shopName)) : "";
  const heading = name || FALLBACK_HEADING;
  const subline = share ? [drawable(share.category), drawable(share.city)].filter(Boolean).join(" · ") : "";
  const members = share && share.membersCount > 0 ? memberLabel(share.membersCount) : null;

  return new ImageResponse(
    (
      <OgFrame logoSrc={logoSrc}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 56, marginTop: 16 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 232,
              height: 232,
              flexShrink: 0,
              overflow: "hidden",
              borderRadius: 9999,
              background: "#ffffff",
              border: "8px solid rgba(255,255,255,0.35)",
              boxShadow: "0 24px 48px rgba(25,25,47,0.3)",
            }}
          >
            {shopLogo ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={shopLogo} width={216} height={216} alt="" />
            ) : name ? (
              <div style={{ display: "flex", fontSize: 112, fontWeight: 800, color: OG_COLORS.primary }}>{name.charAt(0).toUpperCase()}</div>
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={logoSrc} width={132} height={132} alt="" />
            )}
          </div>

          <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
            <div style={{ fontSize: 30, fontWeight: 500, color: "rgba(255,255,255,0.86)" }}>You&apos;re invited to join</div>
            <div style={{ marginTop: 8, fontSize: nameFontSize(heading), fontWeight: 800, lineHeight: 1.05, letterSpacing: -1.5 }}>{heading}</div>
            <div style={{ marginTop: 16, fontSize: 30, fontWeight: 500, lineHeight: 1.35, color: "rgba(255,255,255,0.86)" }}>{subline || FALLBACK_SUBLINE}</div>

            <div style={{ marginTop: 32, display: "flex", alignItems: "center", gap: 14 }}>
              <div style={{ display: "flex", padding: "12px 26px", borderRadius: 9999, background: "#ffffff", color: OG_COLORS.primary, fontSize: 24, fontWeight: 800 }}>Join the room</div>
              {members && (
                <div
                  style={{
                    display: "flex",
                    padding: "12px 24px",
                    borderRadius: 9999,
                    fontSize: 22,
                    fontWeight: 800,
                    background: "rgba(255,255,255,0.16)",
                    border: "1px solid rgba(255,255,255,0.3)",
                  }}
                >
                  {members}
                </div>
              )}
            </div>
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  );
}
