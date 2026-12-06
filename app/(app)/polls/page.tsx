import type { Metadata } from "next";
import { PollsView } from "@/components/polls/polls-view";

export const metadata: Metadata = {
  title: "Movie night",
  description: "Vote on what the group watches next, and look back at past verdicts.",
};

export default function PollsPage() {
  return <PollsView />;
}
