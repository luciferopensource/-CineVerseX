import type { Metadata } from "next";
import { ProfileView } from "@/components/profile/profile-view";

export const metadata: Metadata = {
  title: "Profile",
  description: "Your CineVerseX profile, ratings, watchlist and reviews.",
};

export default function ProfilePage() {
  return <ProfileView memberId="lucifer" />;
}
