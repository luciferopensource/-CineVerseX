import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { D1Database } from "@cloudflare/workers-types";
import { drizzle, type DrizzleD1Database } from "drizzle-orm/d1";
import * as schema from "./schema";

export type AppDatabase = DrizzleD1Database<typeof schema>;

export async function getD1() {
  const { env } = await getCloudflareContext({ async: true });
  const binding = (env as { DB?: D1Database }).DB;
  if (!binding) {
    throw new Error(
      "The Cloudflare D1 binding DB is unavailable. Run the app with `npm run dev` or `npm run preview` and verify the DB binding in wrangler.jsonc.",
    );
  }
  return binding;
}

export async function getDb(): Promise<AppDatabase> {
  const d1 = await getD1();
  return drizzle(d1, { schema });
}

export { schema };
