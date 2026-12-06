import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";

export const metadata: Metadata = {
  title: "Sign in",
  description: "Step back into the private CineVerseX library.",
};

export default function LoginPage() {
  return <LoginForm />;
}
