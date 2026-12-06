import type { Metadata } from "next";
import { WatchedView } from "@/components/watched/watched-view";

export const metadata: Metadata = {
  title: "Watched",
  description: "Everything you have finished, grouped by month, with your ratings.",
};

export default function WatchedPage() {
  return <WatchedView />;
}
