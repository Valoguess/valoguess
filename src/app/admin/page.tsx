import { headers as getHeaders } from "next/headers";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import { getAdminOverviewAction } from "@/actions/admin";
import { AdminDashboard } from "./_components/AdminDashboard";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });

  if (!isAdminUser(session?.user)) {
    notFound();
  }

  const initialResult = await getAdminOverviewAction();

  return (
    <AdminDashboard
      adminEmail={session?.user?.email ?? ""}
      initialData={initialResult.data ?? null}
      initialError={initialResult.success ? null : (initialResult.error ?? "Failed to load")}
    />
  );
}
