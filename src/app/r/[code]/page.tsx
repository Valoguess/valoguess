import { redirect } from "next/navigation";

export const instant = false;

export default async function JoinPartyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const cleanCode = decodeURIComponent(code)
    .trim()
    .replace(/^#/, "")
    .toLowerCase();

  if (!cleanCode) {
    redirect("/lobby");
  }

  redirect(`/lobby?party=${encodeURIComponent(cleanCode)}`);
}
