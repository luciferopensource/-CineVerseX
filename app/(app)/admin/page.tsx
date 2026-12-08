import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { AdminView } from "@/components/admin/admin-view";
import { getMemberFromSession } from "@/lib/server/access";

export const metadata: Metadata = {
  title: "Administration",
  description: "Owner controls for invitations, members and the CineVerseX backend.",
};

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const member = await getMemberFromSession(await headers());
  if (!member) redirect("/login");
  if (member.role !== "owner") redirect("/dashboard");
  return <AdminView />;
}
