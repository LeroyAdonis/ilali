import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db/index";
import { users } from "@/lib/db/schema";

/**
 * Applies the account type chosen on /auth/signup after magic-link verification.
 *
 * Why this route exists: the better-auth magic-link plugin (1.7.31) only
 * persists { email, name } through the link click — new users are created at
 * verification time with the schema default role ("parent"). The signup page
 * therefore carries the Provider choice in the callbackURL
 * (/auth/complete?role=provider) and this session-scoped endpoint applies it.
 *
 * Safety rules:
 *  - Only "provider" is ever accepted (no admin, no arbitrary strings).
 *  - Requires a live session (401 otherwise).
 *  - Only parent -> provider is applied. Providers are untouched (no
 *    downgrade); admins are never modified.
 *  - Idempotent: re-running for an existing provider returns ok.
 */
export async function POST(request: Request) {
  // 1. Validate body — strictly "provider"
  let rawBody: unknown;
  try {
    rawBody = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Request body must be valid JSON" },
      { status: 400 }
    );
  }

  const role = (rawBody as Record<string, unknown> | null)?.role;
  if (role !== "provider") {
    return NextResponse.json(
      { error: "Only provider self-assignment is allowed" },
      { status: 400 }
    );
  }

  // 2. Validate session (same pattern as /api/onboarding)
  const session = await auth.api.getSession({
    headers: request.headers,
  });

  if (!session) {
    return NextResponse.json(
      { error: "You must be signed in to set your account type" },
      { status: 401 }
    );
  }

  const userId = session.user.id;
  const currentRole = (session.user as { role?: string | null }).role;

  // 3. Only promote parent -> provider. Never touch admin, never downgrade.
  if (currentRole !== "parent") {
    return NextResponse.json({
      ok: true,
      role: currentRole ?? "parent",
      applied: false,
    });
  }

  // 4. Apply the role
  try {
    await db
      .update(users)
      .set({ role: "provider" })
      .where(eq(users.id, userId));
  } catch {
    return NextResponse.json(
      { error: "Could not update your account. Please try again." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, role: "provider", applied: true });
}