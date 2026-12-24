import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Lobby",
  description:
    "ValoGuess match lobby. Create or join a private party via link or room code, choose 1v1 Guess the Agent or 4–10 player Callouts, and start playing instantly.",
  alternates: {
    canonical: "/lobby",
  },
  openGraph: {
    title: "Lobby | ValoGuess",
    description:
      "Create a private ValoGuess party for 1v1 Guess the Agent or 4–10 player Callouts. Share a link and start instantly.",
    url: "/lobby",
  },
};

export default function LobbyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
