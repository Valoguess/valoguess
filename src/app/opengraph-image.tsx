import { ImageResponse } from "next/og";

export const alt = "ValoGuess — VALORANT Guess the Agent & Callouts Party Games";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "#181A1C",
          backgroundImage:
            "radial-gradient(ellipse 80% 60% at 50% 15%, rgba(255,232,198,0.08), transparent 70%)",
          padding: 48,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            width: "100%",
            height: "100%",
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            backgroundColor: "#23262B",
            border: "2px solid #343942",
            borderRadius: 28,
            padding: 56,
            boxShadow: "0 14px 0 #0F1113",
            position: "relative",
          }}
        >
          <div
            style={{
              position: "absolute",
              top: 0,
              left: 48,
              right: 48,
              height: 8,
              backgroundColor: "#E8454E",
              borderBottomLeftRadius: 8,
              borderBottomRightRadius: 8,
              display: "flex",
            }}
          />

          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div
              style={{
                backgroundColor: "#E8454E",
                color: "#FAF7F0",
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 2,
                textTransform: "uppercase",
                padding: "10px 20px",
                borderRadius: 999,
                display: "flex",
              }}
            >
              Tabletop Game Night
            </div>
            <div
              style={{
                backgroundColor: "#E5A93C",
                color: "#1D1E20",
                fontSize: 20,
                fontWeight: 800,
                letterSpacing: 1.5,
                textTransform: "uppercase",
                padding: "10px 20px",
                borderRadius: 999,
                display: "flex",
              }}
            >
              Instant Party Link · Free
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                fontSize: 96,
                fontWeight: 900,
                letterSpacing: -3,
                lineHeight: 1,
                display: "flex",
                color: "#F3EFE6",
              }}
            >
              <span>Valo</span>
              <span style={{ color: "#E8454E" }}>Guess</span>
            </div>
            <div
              style={{
                fontSize: 32,
                color: "#CCC6B9",
                lineHeight: 1.3,
                maxWidth: 920,
                display: "flex",
              }}
            >
              VALORANT deduction &amp; party games in your browser. Zero downloads, instant guest play.
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <div style={{ display: "flex", gap: 16 }}>
              <div
                style={{
                  backgroundColor: "#147555",
                  color: "#FAF7F0",
                  fontSize: 24,
                  fontWeight: 800,
                  padding: "14px 26px",
                  borderRadius: 14,
                  display: "flex",
                }}
              >
                1v1 Guess the Agent
              </div>
              <div
                style={{
                  backgroundColor: "#1D4ED8",
                  color: "#FAF7F0",
                  fontSize: 24,
                  fontWeight: 800,
                  padding: "14px 26px",
                  borderRadius: 14,
                  display: "flex",
                }}
              >
                4–10p Callouts (5×5)
              </div>
            </div>

            <div
              style={{
                fontSize: 28,
                fontWeight: 700,
                color: "#989286",
                display: "flex",
              }}
            >
              valoguess.fun
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
