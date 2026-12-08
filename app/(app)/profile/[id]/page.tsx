import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getMemberFromSession } from "@/lib/server/access";
import { loadGroupMembers } from "@/lib/server/state";
import { ProfileView } from "@/components/profile/profile-view";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const current = await getMemberFromSession(await headers());
  if (!current) return { title: "Profile" };
  const members = await loadGroupMembers(current.groupId);
  const member = members.find((entry) => entry.id === id);
  return {
    title: member ? `${member.name}'s profile` : "Profile",
    description: member?.bio,
  };
}

export default async function MemberProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const current = await getMemberFromSession(await headers());
  if (!current) redirect("/login");
  const members = await loadGroupMembers(current.groupId);
  const member = members.find((entry) => entry.id === id);
  if (!member) notFound();
  return <ProfileView memberId={member.id} />;
}
