import { redirect } from "next/navigation";

export const instant = false;

export default async function JoinPartyPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  let decoded = "";
  try {
    decoded = decodeURIComponent(code);
  } catch {
    redirect("/lobby");
  }

  const cleanCode = decoded.trim().replace(/^#/, "").toLowerCase();

  if (!cleanCode) {
    redirect("/lobby");
  }

  redirect(`/lobby?party=${encodeURIComponent(cleanCode)}`);
}
