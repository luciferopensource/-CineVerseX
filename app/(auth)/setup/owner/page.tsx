import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { OwnerSetupForm } from "@/components/auth/owner-setup-form";
import { getBootstrapStatus } from "@/lib/server/accounts";

export const metadata: Metadata = {
  title: "Owner setup",
  description: "Create the first owner account for the private CineVerseX group.",
};

export const dynamic = "force-dynamic";

export default async function OwnerSetupPage() {
  const status = await getBootstrapStatus();
  if (status.complete) redirect("/login");
  return <OwnerSetupForm />;
}
