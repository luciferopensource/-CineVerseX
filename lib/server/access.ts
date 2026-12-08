import { getD1 } from "./db";
import { getSession } from "./auth";

export type AppMember = {
  userId: string;
  groupId: string;
  role: "owner" | "member";
  status: "active" | "suspended";
  email: string;
  name: string;
  username: string;
  displayName: string;
  bio: string;
  avatarPreset: string;
  avatarObjectKey: string | null;
  joinedAt: string;
};

export class HttpError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "HttpError";
    this.status = status;
  }
}

export function jsonError(error: unknown): Response {
  const status = error instanceof HttpError ? error.status : 500;
  if (!(error instanceof HttpError) || status >= 500) {
    console.error("[CineVerseX API]", error);
  }
  const message =
    error instanceof HttpError
      ? error.message
      : "The server could not complete that request. Please try again.";
  return Response.json({ error: message }, { status });
}

export async function getMemberFromSession(headers: Headers): Promise<AppMember | null> {
  const session = await getSession(headers);
  if (!session?.user?.id) return null;

  const d1 = await getD1();
  const row = await d1
    .prepare(
      `SELECT
        gm.group_id,
        gm.role,
        gm.status,
        u.email,
        u.name,
        p.username,
        p.display_name,
        p.bio,
        p.avatar_preset,
        p.avatar_object_key,
        p.joined_at
      FROM group_members gm
      JOIN user u ON u.id = gm.user_id
      JOIN profiles p ON p.user_id = gm.user_id
      WHERE gm.user_id = ? AND gm.status = 'active'
      LIMIT 1`,
    )
    .bind(session.user.id)
    .first<{
      group_id: string;
      role: "owner" | "member";
      status: "active" | "suspended";
      email: string;
      name: string;
      username: string;
      display_name: string;
      bio: string;
      avatar_preset: string;
      avatar_object_key: string | null;
      joined_at: string;
    }>();

  if (!row) return null;

  return {
    userId: session.user.id,
    groupId: row.group_id,
    role: row.role,
    status: row.status,
    email: row.email,
    name: row.name,
    username: row.username,
    displayName: row.display_name,
    bio: row.bio,
    avatarPreset: row.avatar_preset,
    avatarObjectKey: row.avatar_object_key,
    joinedAt: row.joined_at,
  };
}

export async function requireMember(headers: Headers): Promise<AppMember> {
  const member = await getMemberFromSession(headers);
  if (!member) throw new HttpError(401, "Sign in to continue.");
  if (member.status !== "active") throw new HttpError(403, "This account is not active.");
  return member;
}

export async function requireOwner(headers: Headers): Promise<AppMember> {
  const member = await requireMember(headers);
  if (member.role !== "owner") throw new HttpError(403, "Owner access is required.");
  return member;
}

export async function getGroupId(): Promise<string | null> {
  const d1 = await getD1();
  const row = await d1
    .prepare("SELECT id FROM groups ORDER BY created_at ASC LIMIT 1")
    .first<{ id: string }>();
  return row?.id ?? null;
}

export async function sha256(value: string): Promise<string> {
  const data = new TextEncoder().encode(value);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
}

export function randomToken(bytes = 32): string {
  const data = crypto.getRandomValues(new Uint8Array(bytes));
  return btoa(String.fromCharCode(...data))
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "");
}

export function nowIso(): string {
  return new Date().toISOString();
}

export function normaliseUsername(value: string): string {
  return value.trim().toLowerCase();
}

export function isValidUsername(value: string): boolean {
  return /^[a-z0-9_]{3,24}$/.test(normaliseUsername(value));
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
}
