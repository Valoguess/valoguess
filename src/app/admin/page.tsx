import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getAdminInitialDataAction } from "@/actions/admin";
import { AdminDashboard } from "./_components/AdminDashboard";

export const instant = false;

export default async function AdminPage() {
  await connection();

  const initial = await getAdminInitialDataAction();
  if (!initial.authorized) {
    notFound();
  }

  return (
    <AdminDashboard
      adminEmail={initial.adminEmail}
      initialOverview={initial.overview.data ?? null}
      initialOverviewError={
        initial.overview.success
          ? null
          : (initial.overview.error ?? "Failed to load")
      }
      initialWebApp={initial.overview.webApp ?? null}
      initialAccounts={initial.accounts.data ?? null}
      initialAccountsError={
        initial.accounts.success
          ? null
          : (initial.accounts.error ?? "Failed to load accounts")
      }
      initialMatches={initial.matches.data ?? null}
      initialMatchesError={
        initial.matches.success
          ? null
          : (initial.matches.error ?? "Failed to load matches")
      }
      initialAnalytics={initial.analytics.data ?? null}
      initialAnalyticsError={
        initial.analytics.success
          ? null
          : (initial.analytics.error ?? "Failed to load analytics")
      }
      initialFeedback={initial.feedback.data ?? null}
      initialFeedbackError={
        initial.feedback.success
          ? null
          : (initial.feedback.error ?? "Failed to load feedback")
      }
    />
  );
}
