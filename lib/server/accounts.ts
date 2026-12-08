import { getCloudflareContext } from "@opennextjs/cloudflare";
import { getAuth } from "./auth";
import { getD1 } from "./db";
import {
  HttpError,
  isValidEmail,
  isValidUsername,
  normaliseUsername,
  nowIso,
  randomToken,
  requireOwner,
  sha256,
} from "./access";

const BOOTSTRAP_ID = "bootstrap";
const GROUP_SLUG = "cineversex-film-club";

type SignUpResult = {
  headers: Headers;
  response: { user?: { id?: string } } | undefined;
};

type BootstrapInput = {
  secret: string;
  displayName: string;
  username: string;
  email: string;
  password: string;
  headers: Headers;
};

type RegisterInput = {
  token: string;
  displayName: string;
  username: string;
  email: string;
  password: string;
  avatarPreset: string;
  headers: Headers;
};

function constantTimeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let index = 0; index < a.length; index += 1) {
    result |= a.charCodeAt(index) ^ b.charCodeAt(index);
  }
  return result === 0;
}

function validateIdentity(input: {
  displayName: string;
  username: string;
  email: string;
  password: string;
}) {
  if (input.displayName.trim().length < 2 || input.displayName.trim().length > 60) {
    throw new HttpError(400, "Use a display name between 2 and 60 characters.");
  }
  if (!isValidUsername(input.username)) {
    throw new HttpError(400, "Use a username of 3–24 lowercase letters, numbers or underscores.");
  }
  if (!isValidEmail(input.email)) {
    throw new HttpError(400, "Enter a valid email address.");
  }
  if (input.password.length < 8 || input.password.length > 128) {
    throw new HttpError(400, "Use a password between 8 and 128 characters.");
  }
}

async function signUp(input: {
  displayName: string;
  email: string;
  password: string;
  headers: Headers;
}): Promise<SignUpResult> {
  const auth = await getAuth();
  return (await auth.api.signUpEmail({
    body: {
      name: input.displayName,
      email: input.email.trim().toLowerCase(),
      password: input.password,
    },
    headers: input.headers,
    returnHeaders: true,
  })) as SignUpResult;
}

async function removeOrphanAuthUser(userId: string) {
  const d1 = await getD1();
  await d1.batch([
    d1.prepare("DELETE FROM session WHERE user_id = ?").bind(userId),
    d1.prepare("DELETE FROM account WHERE user_id = ?").bind(userId),
    d1.prepare("DELETE FROM user WHERE id = ?").bind(userId),
  ]);
}

function authCookieHeaders(source: Headers): Headers {
  const headers = new Headers();
  for (const cookie of source.getSetCookie()) {
    headers.append("set-cookie", cookie);
  }
  return headers;
}

export async function getBootstrapStatus() {
  const d1 = await getD1();
  const bootstrap = await d1
    .prepare("SELECT owner_user_id, completed_at FROM bootstrap_state WHERE id = ?")
    .bind(BOOTSTRAP_ID)
    .first<{ owner_user_id: string; completed_at: string }>();
  const userCount = await d1.prepare("SELECT COUNT(*) AS n FROM user").first<{ n: number }>();
  const groupCount = await d1.prepare("SELECT COUNT(*) AS n FROM groups").first<{ n: number }>();
  return {
    complete: Boolean(bootstrap),
    ownerUserId: bootstrap?.owner_user_id ?? null,
    userCount: userCount?.n ?? 0,
    groupCount: groupCount?.n ?? 0,
  };
}

export async function bootstrapOwner(input: BootstrapInput) {
  const status = await getBootstrapStatus();
  if (status.complete || status.groupCount > 0 || status.userCount > 0) {
    throw new HttpError(409, "CineVerseX has already been initialised.");
  }

  validateIdentity(input);
  const { env } = await getCloudflareContext({ async: true });
  const configuredSecret = (env as { CINEX_BOOTSTRAP_SECRET?: string }).CINEX_BOOTSTRAP_SECRET;
  if (!configuredSecret) {
    throw new HttpError(
      503,
      "Owner setup is not configured. Set CINEX_BOOTSTRAP_SECRET as a Worker secret or in .dev.vars.",
    );
  }
  if (!constantTimeEqual(input.secret, configuredSecret)) {
    throw new HttpError(403, "The request could not be completed.");
  }

  const signedUp = await signUp(input);
  const userId = signedUp.response?.user?.id;
  if (!userId) {
    throw new HttpError(502, "The account could not be created.");
  }
  const now = nowIso();
  const groupId = crypto.randomUUID();
  const profileId = crypto.randomUUID();
  const membershipId = crypto.randomUUID();
  const d1 = await getD1();

  try {
    await d1.batch([
      d1
        .prepare(
          `INSERT INTO groups (id, name, slug, privacy, created_at, updated_at)
           VALUES (?, ?, ?, 'private', ?, ?)`,
        )
        .bind(groupId, "CineVerseX Film Club", GROUP_SLUG, now, now),
      d1
        .prepare(
          `INSERT INTO profiles
            (id, user_id, username, display_name, avatar_preset, bio, joined_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, 'halo', '', ?, ?, ?)`,
        )
        .bind(
          profileId,
          userId,
          normaliseUsername(input.username),
          input.displayName.trim(),
          now,
          now,
          now,
        ),
      d1
        .prepare(
          `INSERT INTO group_members
            (id, group_id, user_id, role, status, joined_at, created_at, updated_at)
           VALUES (?, ?, ?, 'owner', 'active', ?, ?, ?)`,
        )
        .bind(membershipId, groupId, userId, now, now, now),
      d1
        .prepare(
          `INSERT INTO bootstrap_state (id, owner_user_id, completed_at)
           VALUES (?, ?, ?)`,
        )
        .bind(BOOTSTRAP_ID, userId, now),
    ]);
  } catch (error) {
    await removeOrphanAuthUser(userId);
    throw error;
  }

  return {
    userId,
    groupId,
    headers: authCookieHeaders(signedUp.headers),
  };
}

export async function validateInvitation(token: string) {
  if (!token || token.length > 200) return null;
  const tokenHash = await sha256(token);
  const d1 = await getD1();
  return d1
    .prepare(
      `SELECT i.id, i.group_id, i.max_uses, i.redeemed_count, i.expires_at, i.revoked_at
       FROM invitations i
       WHERE i.token_hash = ?
       LIMIT 1`,
    )
    .bind(tokenHash)
    .first<{
      id: string;
      group_id: string;
      max_uses: number;
      redeemed_count: number;
      expires_at: string;
      revoked_at: string | null;
    }>();
}

export async function registerWithInvitation(input: RegisterInput) {
  validateIdentity(input);
  const invitation = await validateInvitation(input.token);
  const now = nowIso();
  if (
    !invitation ||
    invitation.revoked_at ||
    invitation.redeemed_count >= invitation.max_uses ||
    invitation.expires_at <= now
  ) {
    throw new HttpError(400, "That invitation is not valid or has expired.");
  }

  const d1 = await getD1();
  const reservation = await d1
    .prepare(
      `UPDATE invitations
       SET redeemed_count = redeemed_count + 1
       WHERE id = ? AND revoked_at IS NULL
         AND redeemed_count < max_uses AND expires_at > ?`,
    )
    .bind(invitation.id, now)
    .run();

  if ((reservation.meta?.changes ?? 0) !== 1) {
    throw new HttpError(400, "That invitation is no longer available.");
  }

  let signedUp: SignUpResult;
  try {
    signedUp = await signUp(input);
  } catch (error) {
    await d1
      .prepare("UPDATE invitations SET redeemed_count = MAX(0, redeemed_count - 1) WHERE id = ?")
      .bind(invitation.id)
      .run();
    throw error;
  }

  const userId = signedUp.response?.user?.id;
  if (!userId) {
    await d1
      .prepare("UPDATE invitations SET redeemed_count = MAX(0, redeemed_count - 1) WHERE id = ?")
      .bind(invitation.id)
      .run();
    throw new HttpError(502, "The account could not be created.");
  }

  try {
    await d1.batch([
      d1
        .prepare(
          `INSERT INTO profiles
            (id, user_id, username, display_name, avatar_preset, bio, joined_at, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, '', ?, ?, ?)`,
        )
        .bind(
          crypto.randomUUID(),
          userId,
          normaliseUsername(input.username),
          input.displayName.trim(),
          input.avatarPreset || "halo",
          now,
          now,
          now,
        ),
      d1
        .prepare(
          `INSERT INTO group_members
            (id, group_id, user_id, role, status, joined_at, created_at, updated_at)
           VALUES (?, ?, ?, 'member', 'active', ?, ?, ?)`,
        )
        .bind(crypto.randomUUID(), invitation.group_id, userId, now, now, now),
      d1
        .prepare(
          `INSERT INTO invitation_redemptions (id, invitation_id, user_id, redeemed_at)
           VALUES (?, ?, ?, ?)`,
        )
        .bind(crypto.randomUUID(), invitation.id, userId, now),
    ]);
  } catch (error) {
    await removeOrphanAuthUser(userId);
    await d1
      .prepare("UPDATE invitations SET redeemed_count = MAX(0, redeemed_count - 1) WHERE id = ?")
      .bind(invitation.id)
      .run();
    throw error;
  }

  return {
    userId,
    groupId: invitation.group_id,
    headers: authCookieHeaders(signedUp.headers),
  };
}

export async function createInvitation(
  headers: Headers,
  input: { maxUses: number; expiresAt: string },
) {
  const owner = await requireOwner(headers);
  if (!Number.isInteger(input.maxUses) || input.maxUses < 1 || input.maxUses > 10) {
    throw new HttpError(400, "An invitation can be used between 1 and 10 times.");
  }
  if (Number.isNaN(new Date(input.expiresAt).getTime()) || new Date(input.expiresAt) <= new Date()) {
    throw new HttpError(400, "Choose a future expiry date.");
  }

  const token = randomToken(32);
  const tokenHash = await sha256(token);
  const id = crypto.randomUUID();
  const now = nowIso();
  const d1 = await getD1();
  await d1
    .prepare(
      `INSERT INTO invitations
        (id, token_hash, group_id, created_by_user_id, max_uses, redeemed_count, expires_at, created_at)
       VALUES (?, ?, ?, ?, ?, 0, ?, ?)`,
    )
    .bind(id, tokenHash, owner.groupId, owner.userId, input.maxUses, input.expiresAt, now)
    .run();

  return { id, token, maxUses: input.maxUses, expiresAt: input.expiresAt };
}

export async function listInvitations(headers: Headers) {
  const owner = await requireOwner(headers);
  const d1 = await getD1();
  const result = await d1
    .prepare(
      `SELECT i.id, i.max_uses, i.redeemed_count, i.expires_at, i.revoked_at, i.created_at,
        p.display_name AS created_by
       FROM invitations i
       JOIN profiles p ON p.user_id = i.created_by_user_id
       WHERE i.group_id = ?
       ORDER BY i.created_at DESC`,
    )
    .bind(owner.groupId)
    .all<{
      id: string;
      max_uses: number;
      redeemed_count: number;
      expires_at: string;
      revoked_at: string | null;
      created_at: string;
      created_by: string;
    }>();
  return result.results ?? [];
}

export async function revokeInvitation(headers: Headers, invitationId: string) {
  const owner = await requireOwner(headers);
  const d1 = await getD1();
  const result = await d1
    .prepare(
      `UPDATE invitations SET revoked_at = ?
       WHERE id = ? AND group_id = ? AND revoked_at IS NULL`,
    )
    .bind(nowIso(), invitationId, owner.groupId)
    .run();
  if ((result.meta?.changes ?? 0) !== 1) {
    throw new HttpError(404, "Invitation not found or already revoked.");
  }
}

export function sessionCookieHeaders(headers: Headers): Headers {
  return authCookieHeaders(headers);
}
