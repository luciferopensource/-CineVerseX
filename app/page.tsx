import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { getBootstrapStatus } from "@/lib/server/accounts";
import { getMemberFromSession } from "@/lib/server/access";

export const dynamic = "force-dynamic";

/** The invitation gate is the front door for a private library. */
export default async function Home() {
  if (await getMemberFromSession(await headers())) redirect("/dashboard");
  const bootstrap = await getBootstrapStatus();
  if (!bootstrap.complete) redirect("/setup/owner");
  redirect("/login");
}
