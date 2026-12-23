import type { Metadata } from "next";
import { redirect } from "next/navigation";

export const metadata: Metadata = {
  title: "Guess the Agent — ValoGuess",
  description:
    "Play 1v1 VALORANT Guess Who with friends. Ask yes/no questions, stamp out suspects, and deduce your rival's secret agent.",
};

export default function GuessAgentLandingPage() {
  redirect("/lobby?mode=guess-agent");
}
