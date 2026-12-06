import type { Metadata } from "next";
import { RegisterForm } from "@/components/auth/register-form";

export const metadata: Metadata = {
  title: "Redeem an invitation",
  description: "Join the private CineVerseX group with an invitation code.",
};

export default function RegisterPage() {
  return <RegisterForm />;
}
