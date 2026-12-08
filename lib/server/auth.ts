import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getDb, schema } from "./db";

let authPromise: ReturnType<typeof buildAuth> | null = null;

async function buildAuth() {
  const { env } = await getCloudflareContext({ async: true });
  const secrets = env as {
    BETTER_AUTH_SECRET?: string;
    BETTER_AUTH_URL?: string;
  };

  if (!secrets.BETTER_AUTH_SECRET) {
    throw new Error(
      "BETTER_AUTH_SECRET is not configured. Add it to .dev.vars locally and as a Worker secret in production.",
    );
  }

  const db = await getDb();

  return betterAuth({
    baseURL: secrets.BETTER_AUTH_URL ?? {
      allowedHosts: ["localhost:*", "127.0.0.1:*"],
      protocol: "auto",
    },
    secret: secrets.BETTER_AUTH_SECRET,
    database: drizzleAdapter(db, {
      provider: "sqlite",
      schema,
    }),
    emailAndPassword: {
      enabled: true,
      autoSignIn: true,
      minPasswordLength: 8,
      maxPasswordLength: 128,
    },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
    },
    advanced: {
      database: {
        generateId: () => crypto.randomUUID(),
      },
    },
  });
}

export async function getAuth() {
  if (!authPromise) authPromise = buildAuth();
  return authPromise;
}

export async function getSession(headers: Headers) {
  const auth = await getAuth();
  return auth.api.getSession({ headers });
}
