import type { Metadata } from "next";
import { LibraryView } from "@/components/library/library-view";

export const metadata: Metadata = {
  title: "Films",
  description: "Every film in the shared CineVerseX library, rated by IMDb, TMDB and the group.",
};

export default function MoviesPage() {
  return <LibraryView kind="movie" />;
}
