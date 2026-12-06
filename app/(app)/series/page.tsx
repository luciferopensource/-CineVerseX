import type { Metadata } from "next";
import { LibraryView } from "@/components/library/library-view";

export const metadata: Metadata = {
  title: "TV series",
  description: "Every series in the shared CineVerseX library, with season and episode tracking.",
};

export default function SeriesPage() {
  return <LibraryView kind="series" />;
}
