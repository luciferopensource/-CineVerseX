import type { Metadata } from "next";
import { DiscoverView } from "@/components/discover/discover-view";

export const metadata: Metadata = {
  title: "Discover",
  description: "Search the shared CineVerseX catalogue and find the next film or series.",
};

export default function DiscoverPage() {
  return <DiscoverView />;
}
