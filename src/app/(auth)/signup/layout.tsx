import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up",
  description:
    "Create a free ValoGuess account to save your Guess the Agent and Callouts match history, customize your banner and tagline, and pick a unique username.",
  alternates: {
    canonical: "/signup",
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Sign Up | ValoGuess",
    description:
      "Join ValoGuess to play 1v1 Guess the Agent and 4–10 player Callouts with saved match history.",
    url: "/signup",
  },
};

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
