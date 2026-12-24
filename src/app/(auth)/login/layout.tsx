import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In",
  description:
    "Sign in to ValoGuess or jump straight in as a guest to play 1v1 Guess the Agent and 4–10 player Callouts with friends.",
  alternates: {
    canonical: "/login",
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Sign In | ValoGuess",
    description:
      "Play as a guest or sign in to save match history across Guess the Agent and Callouts.",
    url: "/login",
  },
};

export default function LoginLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
