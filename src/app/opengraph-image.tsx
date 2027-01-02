import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Tita Crochet: ramos, flores y amigurumis tejidos a mano";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

// Read once at module scope so the route can be prerendered.
const logo = await readFile(join(process.cwd(), "public/brand/logo-tita.png"));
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
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 24, maxWidth: 624 }}>
          <div style={{ fontSize: 72, lineHeight: 1.05 }}>
            Pequeñas cosas, tejidas para quedarse.
          </div>
          <div style={{ fontSize: 28, color: "#625b52" }}>
            Ramos, flores y amigurumis hechos a mano · @titacrochetdeco
          </div>
        </div>
        {/* Source is 1200x425; keep the aspect ratio. next/image does not work inside ImageResponse. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoSrc} alt="" width={320} height={113} />
      </div>
    ),
    size,
  );
}
