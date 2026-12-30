import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Third Wheel",
  description: "3-player tactical deduction where the Third Wheel picks clues to stump both guessers.",
  robots: { index: false, follow: false },
};

export default function ThirdWheelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
