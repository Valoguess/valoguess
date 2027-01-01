import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "VALORANT Map Callouts Quiz — GeoGuessr-Style Pinpoint Game | ValoGuess";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const TARGET_X = 70.5;
const TARGET_Y = 39.8;
const GUESS_X = 62.0;
const GUESS_Y = 44.5;

export default function OpenGraphImage() {
  const ogDir = path.join(process.cwd(), "src/app/_og");
  const mapBase64 = readFileSync(
    path.join(ogDir, "map-callouts-ascent.png"),
  ).toString("base64");
  const mapSrc = `data:image/png;base64,${mapBase64}`;

  const archivoBlack = readFileSync(
    path.join(ogDir, "fonts/Archivo-Black.ttf"),
  );
  const interSemiBold = readFileSync(
    path.join(ogDir, "fonts/Inter-SemiBold.ttf"),
  );
  const interMedium = readFileSync(
    path.join(ogDir, "fonts/Inter-Medium.ttf"),
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          backgroundColor: "#16181B",
          backgroundImage:
            "radial-gradient(ellipse 68% 78% at 18% 18%, rgba(52,199,150,0.08), transparent 68%)",
          padding: "48px 56px",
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
            width: 560,
            height: "100%",
            paddingRight: 36,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 12,
                height: 12,
                borderRadius: 3,
                backgroundColor: "#147555",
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
                backgroundColor: "#142621",
                border: "1.5px solid #1C6E52",
                color: "#7ADAB6",
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: 13,
                letterSpacing: 0.8,
                textTransform: "uppercase",
              }}
            >
              Solo · Endless
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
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
              Map Callouts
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
              GeoGuessr for VALORANT. Drop pins on 273 official Riot callouts.
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 10,
                paddingTop: 6,
              }}
            >
              {[
                "All 13 maps including Abyss, Corrode & Summit",
                "Attack / Defend flip and 4× scroll zoom",
                "0–5,000 closeness score with distance line",
              ].map((bullet) => (
                <div
                  key={bullet}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 12,
                    fontFamily: "Inter",
                    fontWeight: 500,
                    fontSize: 18,
                    color: "#B7B0A3",
                  }}
                >
                  <div
                    style={{
                      width: 8,
                      height: 8,
                      borderRadius: 999,
                      backgroundColor: "#34C796",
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
            <span>Play free as guest</span>
            <span style={{ color: "#4E535D" }}>·</span>
            <span>No sign-up required</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 492,
            borderRadius: 24,
            backgroundColor: "#202328",
            border: "2px solid #343942",
            boxShadow: "0 24px 56px rgba(0,0,0,0.55)",
            padding: 18,
            gap: 12,
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "2px 4px",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span
                style={{
                  fontFamily: "Archivo",
                  fontWeight: 900,
                  fontSize: 21,
                  color: "#F3EFE6",
                  letterSpacing: -0.3,
                }}
              >
                Ascent · A Tree
              </span>
            </div>
            <div
              style={{
                display: "flex",
                padding: "4px 12px",
                borderRadius: 8,
                backgroundColor: "#142621",
                border: "1.5px solid #1C6E52",
                color: "#7ADAB6",
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: 14,
              }}
            >
              +4,820 pts
            </div>
          </div>

          <div
            style={{
              display: "flex",
              position: "relative",
              width: 452,
              height: 430,
              borderRadius: 16,
              overflow: "hidden",
              backgroundColor: "#181A1C",
              border: "1.5px solid #2F343D",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <img
              src={mapSrc}
              alt="Ascent minimap"
              width={430}
              height={430}
              style={{
                width: 430,
                height: 430,
                objectFit: "contain",
              }}
            />
            <svg
              width={430}
              height={430}
              viewBox="0 0 100 100"
              style={{
                position: "absolute",
                top: 0,
                left: 11,
              }}
            >
              <circle
                cx={TARGET_X}
                cy={TARGET_Y}
                r="11"
                fill="rgba(52, 199, 150, 0.16)"
                stroke="#34C796"
                strokeWidth="0.9"
                strokeDasharray="2.5 2"
              />
              <line
                x1={GUESS_X}
                y1={GUESS_Y}
                x2={TARGET_X}
                y2={TARGET_Y}
                stroke="#FAF7F0"
                strokeWidth="1.2"
                strokeDasharray="2.2 1.8"
              />
              <circle
                cx={GUESS_X}
                cy={GUESS_Y}
                r="2.9"
                fill="#E8454E"
                stroke="#FAF7F0"
                strokeWidth="1.1"
              />
              <circle
                cx={TARGET_X}
                cy={TARGET_Y}
                r="3.2"
                fill="#147555"
                stroke="#FAF7F0"
                strokeWidth="1.1"
              />
            </svg>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "2px 4px",
              fontSize: 13,
              fontWeight: 600,
              color: "#9E978B",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <div
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 999,
                    backgroundColor: "#E8454E",
                    display: "flex",
                  }}
                />
                <span>Your pin</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 7 }}>
                <div
                  style={{
                    width: 9,
                    height: 9,
                    borderRadius: 999,
                    backgroundColor: "#34C796",
                    display: "flex",
                  }}
                />
                <span>Actual spot</span>
              </div>
            </div>
            <span style={{ color: "#D3CDC0" }}>4.2m off</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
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
