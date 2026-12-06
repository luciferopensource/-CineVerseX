import type { Metadata } from "next";
import { NotificationsView } from "@/components/notifications/notifications-view";

export const metadata: Metadata = {
  title: "Notifications",
  description: "Recommendations, reviews and movie-night updates from the group.",
};

export default function NotificationsPage() {
  return <NotificationsView />;
}
