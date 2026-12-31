import { redirect } from "next/navigation";

export const instant = false;

export default function DailyPage() {
  redirect("/lobby?mode=solo");
}
