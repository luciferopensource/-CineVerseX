import type { Metadata } from "next";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { ProfileView } from "@/components/profile/profile-view";
import { getMemberFromSession } from "@/lib/server/access";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your CineVerseX profile, ratings, watchlist and reviews.",
};

export const dynamic = "force-dynamic";

export default async function ProfilePage() {
  const member = await getMemberFromSession(await headers());
  if (!member) redirect("/login");
  return <ProfileView memberId={member.userId} />;
}
