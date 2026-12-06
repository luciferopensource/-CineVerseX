import type { Metadata } from "next";
import { StatsView } from "@/components/stats/stats-view";

export const metadata: Metadata = {
  title: "Statistics",
  description: "Personal and group viewing statistics for the CineVerseX library.",
};

export default function StatsPage() {
  return <StatsView />;
}
