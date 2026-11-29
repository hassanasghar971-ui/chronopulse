import { ImageResponse } from "next/og";
import { siteConfig } from "@/config/siteConfig";
import { logoSvg, svgDataUri } from "@/lib/logoSvg";

export const alt = `${siteConfig.name}: ${siteConfig.tagline}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  const [a, b] = siteConfig.nameParts;
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", flexDirection: "column",
          justifyContent: "center", padding: 80, color: "#F8FAFC",
          background: "linear-gradient(135deg,#090D16 0%,#111827 100%)",
        }}
      >
        <div style={{ display: "flex", alignItems: "center" }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={svgDataUri(logoSvg({ background: false }))} width={130} height={130} alt="" />
          <div style={{ display: "flex", marginLeft: 32, fontSize: 92, fontWeight: 800 }}>
            {a}
            <span style={{ color: "#38BDF8" }}>{b}</span>
          </div>
        </div>
        <div style={{ display: "flex", marginTop: 44, fontSize: 42, color: "#CBD5E1" }}>{siteConfig.tagline}</div>
        <div style={{ display: "flex", marginTop: 20, fontSize: 28, color: "#64748B" }}>
          World Clock · Alarm · Timer · Stopwatch · Countdown · Time Zone Map
        </div>
      </div>
    ),
    size,
  );
}
