import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Leaderboard",
  description:
    "Top ValoGuess players, win streaks, and seasonal standings across 1v1 Guess the Agent and 4–10 player Callouts.",
  alternates: {
    canonical: "/leaderboard",
  },
  openGraph: {
    title: "Leaderboard | ValoGuess",
    description:
      "Check table regulars, fun role titles, and weekly standings across Guess the Agent and Callouts on ValoGuess.",
    url: "/leaderboard",
  },
};

export default function LeaderboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
