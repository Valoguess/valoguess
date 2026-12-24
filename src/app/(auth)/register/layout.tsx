import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Register",
  description:
    "Create a ValoGuess account to save match history across Guess the Agent and Callouts and customize your profile.",
  alternates: {
    canonical: "/signup",
  },
  robots: {
    index: false,
    follow: true,
  },
  openGraph: {
    title: "Register | ValoGuess",
    description:
      "Register on ValoGuess to play 1v1 Guess the Agent and 4–10 player Callouts with saved stats.",
    url: "/signup",
  },
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
