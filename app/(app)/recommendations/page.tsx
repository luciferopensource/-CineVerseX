import type { Metadata } from "next";
import { RecommendationsView } from "@/components/recommendations/recommendations-view";

export const metadata: Metadata = {
  title: "Recommendations",
  description: "Titles the group has recommended directly to each other, with notes.",
};

export default function RecommendationsPage() {
  return <RecommendationsView />;
}
