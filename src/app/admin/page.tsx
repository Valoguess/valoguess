import { headers as getHeaders } from "next/headers";
import { notFound } from "next/navigation";
import { auth } from "@/lib/auth";
import { isAdminUser } from "@/lib/admin";
import {
  getAdminOverviewAction,
  getAdminAccountsAction,
  getAdminMatchesAction,
  getAdminAnalyticsAction,
  getAdminFeedbackAction,
} from "@/actions/admin";
import { AdminDashboard } from "./_components/AdminDashboard";

export const instant = false;

export default async function AdminPage() {
  const headers = await getHeaders();
  const session = await auth.api.getSession({ headers });

  if (!isAdminUser(session?.user)) {
    notFound();
  }

  const [
    overviewResult,
    accountsResult,
    matchesResult,
    analyticsResult,
    feedbackResult,
  ] = await Promise.all([
    getAdminOverviewAction(),
    getAdminAccountsAction(),
    getAdminMatchesAction(),
    getAdminAnalyticsAction(),
    getAdminFeedbackAction(),
  ]);

  return (
    <AdminDashboard
      adminEmail={session?.user?.email ?? ""}
      initialOverview={overviewResult.data ?? null}
      initialOverviewError={
        overviewResult.success ? null : (overviewResult.error ?? "Failed to load")
      }
      initialWebApp={overviewResult.webApp ?? null}
      initialAccounts={accountsResult.data ?? null}
      initialAccountsError={
        accountsResult.success ? null : (accountsResult.error ?? "Failed to load accounts")
      }
      initialMatches={matchesResult.data ?? null}
      initialMatchesError={
        matchesResult.success ? null : (matchesResult.error ?? "Failed to load matches")
      }
      initialAnalytics={analyticsResult.data ?? null}
      initialAnalyticsError={
        analyticsResult.success
          ? null
          : (analyticsResult.error ?? "Failed to load analytics")
      }
      initialFeedback={feedbackResult.data ?? null}
      initialFeedbackError={
        feedbackResult.success
          ? null
          : (feedbackResult.error ?? "Failed to load feedback")
      }
    />
  );
}
