import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt =
  "ValoGuess — Free VALORANT Solo & Multiplayer Browser Games";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  const ogDir = path.join(process.cwd(), "src/app/_og");
  const screenshotBase64 = readFileSync(
    path.join(ogDir, "board-showcase.jpg"),
  ).toString("base64");
  const screenshotSrc = `data:image/jpeg;base64,${screenshotBase64}`;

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
          alignItems: "stretch",
          justifyContent: "space-between",
          backgroundColor: "#181A1C",
          backgroundImage:
            "radial-gradient(ellipse 70% 80% at 22% 18%, rgba(255,232,198,0.06), transparent 68%)",
          padding: "56px 0 56px 64px",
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
            width: 448,
            paddingRight: 36,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                width: 10,
                height: 10,
                borderRadius: 2,
                backgroundColor: "#E8454E",
                display: "flex",
              }}
            />
            <span
              style={{
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: 18,
                color: "#989286",
                letterSpacing: 0.4,
              }}
            >
              valoguess.fun
            </span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
            <div
              style={{
                display: "flex",
                fontFamily: "Archivo",
                fontWeight: 900,
                fontSize: 78,
                letterSpacing: -2.8,
                lineHeight: 0.96,
                color: "#F3EFE6",
              }}
            >
              <span>Valo</span>
              <span style={{ color: "#E8454E" }}>Guess</span>
            </div>

            <div
              style={{
                display: "flex",
                fontFamily: "Inter",
                fontWeight: 600,
                fontSize: 28,
                lineHeight: 1.28,
                color: "#D8D2C5",
                letterSpacing: -0.4,
              }}
            >
              VALORANT deduction games in your browser.
            </div>

            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: 8,
                fontFamily: "Inter",
                fontWeight: 500,
                fontSize: 19,
                color: "#989286",
                paddingTop: 6,
              }}
            >
              <span>Solo Map Callouts · Ability Blitz · Kill or Tag?</span>
              <span>1v1 Guess the Agent · 3p Third Wheel · 4–10p Callouts</span>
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
            <span>Free to play</span>
            <span style={{ color: "#4E535D" }}>·</span>
            <span>No sign-up required</span>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            width: 688,
            alignItems: "flex-start",
            justifyContent: "flex-start",
            position: "relative",
          }}
        >
          <div
            style={{
              display: "flex",
              width: 720,
              height: 726,
              borderRadius: 20,
              overflow: "hidden",
              border: "2px solid #343942",
              backgroundColor: "#23262B",
              boxShadow: "0 24px 64px rgba(0,0,0,0.68)",
              marginTop: -6,
            }}
          >
            <img
              src={screenshotSrc}
              alt="ValoGuess gameplay board"
              width={720}
              height={726}
              style={{
                width: 720,
                height: 726,
                objectFit: "cover",
                objectPosition: "top center",
              }}
            />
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
