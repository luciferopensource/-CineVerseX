import type { Metadata } from "next";
import { DashboardView } from "@/components/dashboard/dashboard-view";

export const metadata: Metadata = {
  title: "Dashboard",
  description: "Your week in the CineVerseX library: activity, progress and movie night.",
};

export default function DashboardPage() {
  return <DashboardView />;
}
