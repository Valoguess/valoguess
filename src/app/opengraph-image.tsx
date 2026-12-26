import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";

export const alt = "ValoGuess — VALORANT Guess the Agent, Third Wheel & Callouts";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

const loadAgentDataUrl = (slug: string) => {
  const filePath = path.join(process.cwd(), "src/app/_og", `${slug}.jpg`);
  const base64 = readFileSync(filePath).toString("base64");
  return `data:image/jpeg;base64,${base64}`;
};

type AgentCardSpec = {
  slug: string;
  name: string;
  state: "active" | "out" | "secret";
};

const ROW_ONE: AgentCardSpec[] = [
  { slug: "jett", name: "Jett", state: "secret" },
  { slug: "reyna", name: "Reyna", state: "active" },
  { slug: "omen", name: "Omen", state: "out" },
];

const ROW_TWO: AgentCardSpec[] = [
  { slug: "cypher", name: "Cypher", state: "out" },
  { slug: "killjoy", name: "Killjoy", state: "active" },
  { slug: "clove", name: "Clove", state: "active" },
];

function AgentTile({
  agent,
  src,
}: {
  agent: AgentCardSpec;
  src: string;
}) {
  const isOut = agent.state === "out";
  const isSecret = agent.state === "secret";

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: 128,
        borderRadius: 14,
        overflow: "hidden",
        backgroundColor: "#121720",
        border: isSecret
          ? "3px solid #E5A93C"
          : isOut
            ? "2px solid #262E3D"
            : "2px solid #2D384B",
        position: "relative",
        boxShadow: isSecret
          ? "0 0 24px rgba(229,169,60,0.28)"
          : "0 6px 14px rgba(0,0,0,0.35)",
      }}
    >
      <div
        style={{
          display: "flex",
          width: "100%",
          height: 126,
          position: "relative",
          overflow: "hidden",
          backgroundColor: "#161B24",
        }}
      >
        <img
          src={src}
          alt={agent.name}
          width={128}
          height={126}
          style={{
            width: "100%",
            height: "100%",
            objectFit: "cover",
            opacity: isOut ? 0.3 : 1,
            filter: isOut ? "grayscale(100%)" : "none",
          }}
        />
        {isOut ? (
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "rgba(10,12,18,0.4)",
            }}
          >
            <div
              style={{
                display: "flex",
                backgroundColor: "#E8454E",
                color: "#FAF7F0",
                fontSize: 16,
                fontWeight: 900,
                letterSpacing: 2,
                padding: "4px 12px",
                borderRadius: 6,
                transform: "rotate(-10deg)",
                border: "2px solid #FF8B92",
              }}
            >
              OUT
            </div>
          </div>
        ) : null}
        {isSecret ? (
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 8,
              right: 8,
              backgroundColor: "#E5A93C",
              color: "#14161A",
              fontSize: 11,
              fontWeight: 900,
              letterSpacing: 1,
              padding: "3px 8px",
              borderRadius: 999,
            }}
          >
            SECRET
          </div>
        ) : null}
      </div>
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "7px 8px",
          backgroundColor: isSecret ? "#252015" : "#161C27",
          color: isOut ? "#6E7687" : isSecret ? "#F6C969" : "#E6E2D8",
          fontSize: 14,
          fontWeight: 800,
          letterSpacing: 0.4,
          textDecoration: isOut ? "line-through" : "none",
        }}
      >
        {agent.name}
      </div>
    </div>
  );
}

export default function OpenGraphImage() {
  const images = new Map<string, string>();
  for (const agent of [...ROW_ONE, ...ROW_TWO]) {
    images.set(agent.slug, loadAgentDataUrl(agent.slug));
  }

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "stretch",
          justifyContent: "space-between",
          backgroundColor: "#0E121A",
          backgroundImage:
            "radial-gradient(ellipse 65% 75% at 12% 15%, rgba(232,69,78,0.22), transparent 65%), radial-gradient(ellipse 60% 80% at 92% 85%, rgba(49,144,200,0.28), transparent 68%)",
          padding: "46px 52px",
          fontFamily: "sans-serif",
          position: "relative",
          overflow: "hidden",
        }}
      >
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 6,
            display: "flex",
            backgroundImage: "linear-gradient(90deg, #E8454E 0%, #E5A93C 50%, #3190C8 100%)",
          }}
        />

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 600,
            paddingRight: 24,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
            <div
              style={{
                display: "flex",
                backgroundColor: "#E8454E",
                color: "#FAF7F0",
                fontSize: 14,
                fontWeight: 800,
                letterSpacing: 1.8,
                padding: "8px 16px",
                borderRadius: 999,
              }}
            >
              FREE BROWSER PARTY GAMES
            </div>
            <div
              style={{
                display: "flex",
                backgroundColor: "rgba(255,255,255,0.06)",
                border: "1.5px solid rgba(255,255,255,0.16)",
                color: "#D8D3C8",
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: 1.2,
                padding: "8px 16px",
                borderRadius: 999,
              }}
            >
              INSTANT LINK · NO SIGN-UP
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div
              style={{
                display: "flex",
                fontSize: 88,
                fontWeight: 900,
                letterSpacing: -3.5,
                lineHeight: 0.98,
                color: "#F5F2EB",
              }}
            >
              <span>Valo</span>
              <span style={{ color: "#FF4655" }}>Guess</span>
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 26,
                color: "#C4BFB4",
                lineHeight: 1.32,
                maxWidth: 540,
              }}
            >
              Play VALORANT deduction &amp; party games with friends in seconds.
            </div>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 12 }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#147555",
                  color: "#FAF7F0",
                  fontSize: 19,
                  fontWeight: 800,
                  padding: "11px 18px",
                  borderRadius: 12,
                }}
              >
                1v1 Guess the Agent
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                  backgroundColor: "#E5A93C",
                  color: "#14161A",
                  fontSize: 19,
                  fontWeight: 800,
                  padding: "11px 18px",
                  borderRadius: 12,
                }}
              >
                <span>3p Third Wheel</span>
                <span
                  style={{
                    fontSize: 12,
                    fontWeight: 900,
                    letterSpacing: 1,
                    backgroundColor: "#14161A",
                    color: "#E5A93C",
                    padding: "2px 7px",
                    borderRadius: 6,
                  }}
                >
                  BETA
                </span>
              </div>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  backgroundColor: "#1D4ED8",
                  color: "#FAF7F0",
                  fontSize: 19,
                  fontWeight: 800,
                  padding: "11px 18px",
                  borderRadius: 12,
                }}
              >
                4–10p Callouts 5×5
              </div>
            </div>

            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                fontSize: 22,
                fontWeight: 800,
                color: "#8E99AD",
                letterSpacing: 0.4,
              }}
            >
              <span style={{ color: "#7BC8E7" }}>●</span>
              <span>valoguess.fun</span>
            </div>
          </div>
        </div>

        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "space-between",
            width: 460,
            backgroundColor: "#171D28",
            border: "2px solid #2A3446",
            borderRadius: 24,
            padding: 24,
            boxShadow: "0 18px 42px rgba(0,0,0,0.48)",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              paddingBottom: 14,
              borderBottom: "1.5px solid #252E3F",
            }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: "#FF4655",
                  display: "flex",
                }}
              />
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: "#E5A93C",
                  display: "flex",
                }}
              />
              <div
                style={{
                  width: 10,
                  height: 10,
                  borderRadius: 999,
                  backgroundColor: "#14B88A",
                  display: "flex",
                }}
              />
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 13,
                fontWeight: 800,
                letterSpacing: 1.5,
                color: "#9AA6BC",
              }}
            >
              LIVE TABLE PREVIEW
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              gap: 14,
              alignItems: "center",
              justifyContent: "center",
              paddingTop: 14,
              paddingBottom: 14,
            }}
          >
            <div style={{ display: "flex", gap: 14 }}>
              {ROW_ONE.map((agent) => (
                <AgentTile
                  key={agent.slug}
                  agent={agent}
                  src={images.get(agent.slug) || ""}
                />
              ))}
            </div>
            <div style={{ display: "flex", gap: 14 }}>
              {ROW_TWO.map((agent) => (
                <AgentTile
                  key={agent.slug}
                  agent={agent}
                  src={images.get(agent.slug) || ""}
                />
              ))}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#111620",
              border: "1.5px solid #252E3F",
              borderRadius: 12,
              padding: "10px 14px",
              fontSize: 13,
              fontWeight: 800,
              letterSpacing: 1.4,
              color: "#7BC8E7",
            }}
          >
            30 AGENTS · 245+ CALLOUTS · LIVE MULTIPLAYER
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  );
}
