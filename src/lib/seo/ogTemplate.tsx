import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const OG_SIZE = {
  width: 1200,
  height: 630,
};

export const OG_CONTENT_TYPE = "image/png";

type OgTone = "red" | "mint" | "brass" | "blue" | "neutral";

export interface ModeOgConfig {
  badge: string;
  accentColor: string;
  title: string;
  subtitle: string;
  bullets: string[];
  footerLeft?: string;
  previewTitle: string;
  previewTag: string;
  previewItems: Array<{
    label: string;
    sub?: string;
    tone?: OgTone;
  }>;
}

const TONE_STYLES: Record<
  OgTone,
  { bg: string; border: string; text: string; sub: string }
> = {
  red: {
    bg: "#2D1A1C",
    border: "#8F2229",
    text: "#FAF7F0",
    sub: "#F0A5AA",
  },
  mint: {
    bg: "#142621",
    border: "#1C6E52",
    text: "#FAF7F0",
    sub: "#7ADAB6",
  },
  brass: {
    bg: "#292214",
    border: "#9A6D1D",
    text: "#FAF7F0",
    sub: "#F2C66D",
  },
  blue: {
    bg: "#162033",
    border: "#1E40AF",
    text: "#FAF7F0",
    sub: "#93C5FD",
  },
  neutral: {
    bg: "#262930",
    border: "#3B4049",
    text: "#EDE8DE",
    sub: "#9E978B",
  },
};

export function renderModeOgImage(config: ModeOgConfig) {
  const fontDir = path.join(process.cwd(), "src/app/_og/fonts");
  const archivoBlack = readFileSync(path.join(fontDir, "Archivo-Black.ttf"));
  const interSemiBold = readFileSync(path.join(fontDir, "Inter-SemiBold.ttf"));
  const interMedium = readFileSync(path.join(fontDir, "Inter-Medium.ttf"));

  const useTwoColGrid = config.previewItems.length >= 4;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "stretch",
          justifyContent: "space-between",
          backgroundColor: "#16181B",
          backgroundImage:
            "radial-gradient(ellipse 68% 78% at 18% 18%, rgba(255,232,198,0.06), transparent 68%)",
          padding: "56px 60px",
          fontFamily: "Inter",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 590,
            paddingRight: 40,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                backgroundColor: config.accentColor,
                display: "flex",
              }}
            />
            <span
              style={{
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: 18,
                color: "#9E978B",
                letterSpacing: 0.4,
              }}
            >
              valoguess.fun
            </span>
            <div
              style={{
                display: "flex",
                padding: "5px 14px",
                borderRadius: 999,
                backgroundColor: "#23262B",
                border: `1.5px solid ${config.accentColor}`,
                color: "#F3EFE6",
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: 14,
                letterSpacing: 0.8,
                textTransform: "uppercase",
              }}
            >
              {config.badge}
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Archivo",
                fontWeight: 900,
                fontSize: 64,
                letterSpacing: -2,
                lineHeight: 0.98,
                color: "#F3EFE6",
              }}
            >
              {config.title}
            </div>

            <div
              style={{
                display: "flex",
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: 25,
                lineHeight: 1.32,
                color: "#D3CDC0",
                letterSpacing: -0.3,
              }}
            >
              {config.subtitle}
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                paddingTop: 6,
              }}
            >
              {config.bullets.map((bullet) => (
                <div
                  key={bullet}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    fontFamily: "Inter",
                    fontWeight: 500,
                    fontSize: 19,
                    color: "#B7B0A3",
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      backgroundColor: config.accentColor,
                      display: "flex",
                    }}
                  />
                  <span>{bullet}</span>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 14,
              fontFamily: "Inter",
              fontWeight: 600,
              fontSize: 17,
              color: "#C4BEB2",
            }}
          >
            <span>{config.footerLeft ?? "Free to play"}</span>
            <span style={{ color: "#4E535D" }}>·</span>
            <span>No sign-up required</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            width: 490,
          }}
        >
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 18,
              padding: 28,
              borderRadius: 24,
              backgroundColor: "#202328",
              border: "2px solid #343942",
              boxShadow: "0 24px 56px rgba(0,0,0,0.55)",
            }}
          >
            <div
              style={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                paddingBottom: 14,
                borderBottom: "1.5px solid #2F343D",
              }}
            >
              <span
                style={{
                  fontFamily: "Archivo",
                  fontWeight: 900,
                  fontSize: 22,
                  color: "#F3EFE6",
                  letterSpacing: -0.4,
                }}
              >
                {config.previewTitle}
              </span>
              <span
                style={{
                  display: "flex",
                  padding: "4px 12px",
                  borderRadius: 8,
                  backgroundColor: config.accentColor,
                  color: config.accentColor === "#E5A93C" ? "#1D1E20" : "#FAF7F0",
                  fontFamily: "Inter",
                  fontWeight: 600,
                  fontSize: 13,
                  letterSpacing: 0.6,
                  textTransform: "uppercase",
                }}
              >
                {config.previewTag}
              </span>
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 12,
              }}
            >
              {config.previewItems.map((item) => {
                const tone = TONE_STYLES[item.tone ?? "neutral"];
                return (
                  <div
                    key={item.label}
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: 4,
                      width: useTwoColGrid ? 210 : "100%",
                      padding: "16px 18px",
                      borderRadius: 14,
                      backgroundColor: tone.bg,
                      border: `1.5px solid ${tone.border}`,
                    }}
                  >
                    <span
                      style={{
                        fontFamily: "Archivo",
                        fontWeight: 900,
                        fontSize: 21,
                        color: tone.text,
                      }}
                    >
                      {item.label}
                    </span>
                    {item.sub ? (
                      <span
                        style={{
                          fontFamily: "Inter",
                          fontWeight: 500,
                          fontSize: 14,
                          color: tone.sub,
                        }}
                      >
                        {item.sub}
                      </span>
                    ) : null}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        {
          name: "Archivo",
          data: archivoBlack,
          weight: 900,
          style: "normal",
        },
        {
          name: "Inter",
          data: interSemiBold,
          weight: 600,
          style: "normal",
        },
        {
          name: "Inter",
          data: interMedium,
          weight: 500,
          style: "normal",
        },
      ],
    },
  );
}
