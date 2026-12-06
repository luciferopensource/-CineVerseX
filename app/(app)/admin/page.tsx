import type { Metadata } from "next";
import { AdminView } from "@/components/admin/admin-view";

export const metadata: Metadata = {
  title: "Administration",
  description: "Owner controls for invitations, members and the CineVerseX backend plan.",
};

export default function AdminPage() {
  return <AdminView />;
}
