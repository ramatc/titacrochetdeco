import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Tita Crochet: ramos, flores y amigurumis tejidos a mano";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once at module scope so the route can be prerendered.
// next/og cannot read the woff2 files of next/font, so it gets its own static TTFs.
const [logo, fraunces, dmSans] = await Promise.all([
  readFile(join(process.cwd(), "public/brand/logo-tita.png")),
  readFile(join(process.cwd(), "src/assets/fonts/fraunces-700.ttf")),
  readFile(join(process.cwd(), "src/assets/fonts/dm-sans-400.ttf")),
]);
const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;

/** Share card with the Tita logo beside the tagline. */
export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 64,
          padding: "72px 96px",
          background: "#f5f1e8",
          color: "#24221f",
          fontFamily: "DM Sans",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 624 }}>
          <div style={{ fontFamily: "Fraunces", fontWeight: 700, fontSize: 76, lineHeight: 1, letterSpacing: "-0.025em" }}>
            Pequeñas cosas, tejidas para quedarse.
          </div>
          <div style={{ display: "flex", flexDirection: "column", fontSize: 28, lineHeight: 1.4, color: "#625b52" }}>
            <div>Ramos, flores y amigurumis hechos a mano</div>
            <div>@titacrochetdeco</div>
          </div>
        </div>
        {/* Source is 1200x425; keep the aspect ratio. next/image does not work inside ImageResponse. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="" width={320} height={113} />
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Fraunces", data: fraunces, weight: 700, style: "normal" },
        { name: "DM Sans", data: dmSans, weight: 400, style: "normal" },
      ],
    },
  );
}
