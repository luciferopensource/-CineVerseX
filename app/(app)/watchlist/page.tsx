import type { Metadata } from "next";
import { WatchlistView } from "@/components/watchlist/watchlist-view";

export const metadata: Metadata = {
  title: "Watchlist",
  description: "Your personal queue inside the shared CineVerseX library.",
};

export default function WatchlistPage() {
  return <WatchlistView />;
}
