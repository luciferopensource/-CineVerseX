import type { Metadata } from "next";
import { ReviewsView } from "@/components/reviews/reviews-view";

export const metadata: Metadata = {
  title: "Reviews",
  description: "Every review the group has published, with ratings and reactions.",
};

export default function ReviewsPage() {
  return <ReviewsView />;
}
