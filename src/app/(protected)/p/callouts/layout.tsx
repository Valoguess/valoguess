import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Callouts",
  description: "5x5 VALORANT team deduction mode on ValoGuess.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function CalloutsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
