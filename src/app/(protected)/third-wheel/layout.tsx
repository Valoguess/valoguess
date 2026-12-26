import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Third Wheel",
  description: "1v2 tactical deduction where the Third Wheel picks clues to stump both guessers.",
};

export default function ThirdWheelLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
