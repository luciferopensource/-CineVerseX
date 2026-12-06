import type { Metadata } from "next";
import { CollectionsView } from "@/components/collections/collections-view";

export const metadata: Metadata = {
  title: "Collections",
  description: "Themed shelves built from the shared CineVerseX library.",
};

export default function CollectionsPage() {
  return <CollectionsView />;
}
