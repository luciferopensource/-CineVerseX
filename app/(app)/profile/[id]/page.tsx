import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { memberById, members } from "@/lib/fixtures";
import type { MemberId } from "@/lib/types";
import { ProfileView } from "@/components/profile/profile-view";

export function generateStaticParams() {
  return members.map((member) => ({ id: member.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const member = memberById[id as MemberId];
  return {
    title: member ? `${member.name}'s profile` : "Profile",
    description: member?.bio,
  };
}

export default async function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const member = memberById[id as MemberId];
  if (!member) notFound();
  return <ProfileView memberId={member.id} />;
}
