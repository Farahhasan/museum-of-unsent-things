import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const dynamic = "force-static";
export const alt = "The Museum of Unsent Things — Not every feeling finds its way into words.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const font = (file: string) =>
  readFile(join(process.cwd(), "node_modules/@fontsource/cormorant-garamond/files", file));

/** The preview card shown when the museum's link is shared. */
export default async function OpenGraphImage() {
  const [regular, italic] = await Promise.all([
    font("cormorant-garamond-latin-500-normal.woff"),
    font("cormorant-garamond-latin-400-italic.woff"),
  ]);
  const ink = "#2e221b";
  const soft = "#6e5442";
  const line = "#c9b48f";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          background: "radial-gradient(ellipse 70% 60% at 50% 42%, #fff6e6 0%, #f3e9d8 55%, #e9dcc5 100%)",
          fontFamily: "Cormorant",
          fontWeight: 500,
          fontStyle: "normal",
          color: ink,
          position: "relative",
        }}
      >
        {/* double gallery border */}
        <div style={{ position: "absolute", top: 28, left: 28, right: 28, bottom: 28, border: `1px solid ${line}`, display: "flex" }} />
        <div style={{ position: "absolute", top: 38, left: 38, right: 38, bottom: 38, border: `1px solid ${line}`, opacity: 0.5, display: "flex" }} />

        {/* wax seal */}
        <div
          style={{
            width: 78,
            height: 78,
            borderRadius: 999,
            background: "radial-gradient(circle at 35% 30%, #b5504a, #8c2f2a 55%, #5e1c19)",
            boxShadow: "0 6px 14px rgba(0,0,0,.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#f3d3c8",
            fontStyle: "italic",
            fontWeight: 400,
            fontSize: 40,
            marginBottom: 34,
          }}
        >
          u
        </div>

        <div style={{ fontSize: 104, letterSpacing: 8, lineHeight: 1, fontStyle: "normal", fontWeight: 500 }}>THE MUSEUM</div>
        <div style={{ fontSize: 58, fontStyle: "italic", fontWeight: 400, color: soft, marginTop: 10, letterSpacing: 2 }}>of Unsent Things</div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 36, marginBottom: 30 }}>
          <div style={{ width: 120, height: 1, background: line }} />
          <div style={{ width: 12, height: 12, background: "#a8676a", transform: "rotate(45deg)", margin: "0 22px" }} />
          <div style={{ width: 120, height: 1, background: line }} />
        </div>

        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", fontSize: 36, fontStyle: "italic", fontWeight: 400, color: soft, lineHeight: 1.35 }}>
          <div>Not every feeling finds its way into words.</div>
          <div>Not every word finds its way to someone.</div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [
        { name: "Cormorant", data: regular, style: "normal", weight: 500 },
        { name: "Cormorant", data: italic, style: "italic", weight: 400 },
      ],
    },
  );
}
