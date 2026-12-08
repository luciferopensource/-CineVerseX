import { headers } from "next/headers";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { DemoProvider } from "@/components/demo-provider";
import { getMemberFromSession } from "@/lib/server/access";

export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: ReactNode }) {
  const member = await getMemberFromSession(await headers());
  if (!member) redirect("/login");

  return (
    <DemoProvider
      initialMember={{
        id: member.userId,
        name: member.displayName,
        username: member.username,
        email: member.email,
        role: member.role,
        groupId: member.groupId,
        joinedAt: member.joinedAt,
      }}
    >
      <AppShell>{children}</AppShell>
    </DemoProvider>
  );
}
