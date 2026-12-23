import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Callouts (5×5 Word Deduction) — ValoGuess",
  description:
    "Play 4–10 player VALORANT Callouts with your squad. One IGL gives one-word clues, Operatives flip the 5×5 board, and avoid the Spike.",
};

export default function PlayCalloutsLandingPage() {
  redirect("/lobby?mode=callouts");
}
