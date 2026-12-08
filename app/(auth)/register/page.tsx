import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Redeem an invitation",
  description: "Join the private CineVerseX group with an invitation token.",
};

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ invite?: string }>;
}) {
  const query = await searchParams;
  return <RegisterForm initialToken={query.invite ?? ""} />;
}
