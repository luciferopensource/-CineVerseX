import type { Metadata } from "next";
import { FriendsView } from "@/components/friends/friends-view";

export const metadata: Metadata = {
  title: "Friends",
  description: "The three members of CineVerseX, their shelves and the invite code.",
};

export default function FriendsPage() {
  return <FriendsView />;
}
