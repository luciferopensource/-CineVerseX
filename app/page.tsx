import { redirect } from "next/navigation";

/** The invitation gate is the front door for a private library. */
export default function Home() {
  redirect("/login");
}
