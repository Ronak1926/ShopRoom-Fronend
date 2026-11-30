import { ImageResponse } from "next/og";
import { loadBrandLogo, loadOgFonts } from "@/lib/og/assets";
import OgFrame, { OG_COLORS, OG_SIZE } from "@/lib/og/OgFrame";
import { SITE_NAME, SITE_TAGLINE } from "@/lib/site";

export const alt = `${SITE_NAME}: ${SITE_TAGLINE}`;
export const size = OG_SIZE;
export const contentType = "image/png";

const FEATURES = ["Shop rooms", "Customer chat", "Animated notifications"];

const NOTIFICATIONS = [
  { title: "New arrivals are in", body: "Fresh stock just landed.", top: 10, left: 0, rotate: -3 },
  { title: "Back in stock", body: "Your favourites are back.", top: 190, left: 44, rotate: 3 },
];

export default async function OpenGraphImage() {
  const [logoSrc, fonts] = await Promise.all([loadBrandLogo(), loadOgFonts()]);

  return new ImageResponse(
    (
      <OgFrame logoSrc={logoSrc}>
        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 16 }}>
          <div style={{ display: "flex", flexDirection: "column", width: 640 }}>
            <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.08, letterSpacing: -1.5 }}>{SITE_TAGLINE}</div>
            <div style={{ marginTop: 24, fontSize: 27, fontWeight: 500, lineHeight: 1.4, color: "rgba(255,255,255,0.86)" }}>
              Open a room, invite customers with one link, chat with them and send animated notifications.
            </div>
            <div style={{ marginTop: 32, display: "flex", gap: 12 }}>
              {FEATURES.map((feature) => (
                <div
                  key={feature}
                  style={{
                    display: "flex",
                    padding: "10px 20px",
                    borderRadius: 9999,
                    fontSize: 20,
                    fontWeight: 800,
                    background: "rgba(255,255,255,0.16)",
                    border: "1px solid rgba(255,255,255,0.3)",
                  }}
                >
                  {feature}
                </div>
              ))}
            </div>
          </div>

          <div style={{ position: "relative", display: "flex", width: 420, height: 380 }}>
            {NOTIFICATIONS.map((item) => (
              <div
                key={item.title}
                style={{
                  position: "absolute",
                  top: item.top,
                  left: item.left,
                  width: 376,
                  display: "flex",
                  alignItems: "center",
                  gap: 18,
                  padding: 22,
                  borderRadius: 24,
                  background: "#ffffff",
                  color: OG_COLORS.ink,
                  boxShadow: "0 24px 48px rgba(25,25,47,0.35)",
                  transform: `rotate(${item.rotate}deg)`,
                }}
              >
                <div style={{ display: "flex", alignItems: "center", justifyContent: "center", width: 56, height: 56, borderRadius: 9999, background: OG_COLORS.tint }}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={logoSrc} width={38} height={38} alt="" />
                </div>
                <div style={{ display: "flex", flexDirection: "column", flex: 1 }}>
                  <div style={{ fontSize: 15, fontWeight: 500, color: OG_COLORS.inkMuted }}>Your shop · now</div>
                  <div style={{ marginTop: 2, fontSize: 25, fontWeight: 800, letterSpacing: -0.4 }}>{item.title}</div>
                  <div style={{ marginTop: 2, fontSize: 18, fontWeight: 500, color: OG_COLORS.inkMuted }}>{item.body}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </OgFrame>
    ),
    { ...size, fonts },
  );
}
