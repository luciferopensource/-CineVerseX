import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { PersonView } from "@/components/people/person-view";
import { MetadataError, getTmdbPerson } from "@/lib/server/metadata";

interface PersonPageProps {
  params: Promise<{ id: string }>;
}

async function resolvePerson(id: string) {
  const personId = Number(id);
  if (!Number.isInteger(personId) || personId <= 0) return null;
  try {
    return await getTmdbPerson(personId);
  } catch (error) {
    if (error instanceof MetadataError) return null;
    throw error;
  }
}

export async function generateMetadata({ params }: PersonPageProps): Promise<Metadata> {
  const { id } = await params;
  const person = await resolvePerson(id);
  if (!person) return { title: "Person not found · CineVerseX" };
  return {
    title: person.name,
    description: person.biography.slice(0, 155) || `Credits for ${person.name}.`,
  };
}

export default async function PersonPage({ params }: PersonPageProps) {
  const { id } = await params;
  const person = await resolvePerson(id);
  if (!person) notFound();
  return <PersonView person={person} />;
}
