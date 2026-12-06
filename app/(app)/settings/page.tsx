import type { Metadata } from "next";
import { SettingsView } from "@/components/settings/settings-view";

export const metadata: Metadata = {
  title: "Settings",
  description: "Profile, notifications, appearance and data settings for CineVerseX.",
};

export default function SettingsPage() {
  return <SettingsView />;
}
