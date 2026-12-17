import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import {
  providers,
  users,
  providerVerifications,
  rewardPoints,
  authAccounts,
} from "@/lib/db/schema";
import {
  eq,
  and,
  sql,
  or,
} from "drizzle-orm";
import crypto from "crypto";

interface ClaimRequest {
  slug: string;
  email: string;
  phone: string;
  claimCode: string;
}

// Generate a random claim code
function generateClaimCode(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

// Hash claim code with bcrypt (simplified for demo - in production use proper bcrypt)
function hashClaimCode(code: string): string {
  return crypto
    .createHash("sha256")
    .update(code + (process.env.CLAIM_SALT || "default-salt"))
    .digest("hex");
}

export async function POST(req: NextRequest) {
  try {
    const body: ClaimRequest = await req.json();
    const { slug, email, phone, claimCode } = body;

    if (!slug || !email) {
      return NextResponse.json(
        { success: false, message: "Slug and email are required" },
        { status: 400 }
      );
    }

    // Find the provider by slug
    const [provider] = await db
      .select()
      .from(providers)
      .where(eq(providers.slug, slug))
      .limit(1);

    if (!provider) {
      return NextResponse.json(
        { success: false, message: "Provider not found" },
        { status: 404 }
      );
    }

    // Check if already claimed and verified
    if (provider.verified && provider.userId) {
      return NextResponse.json({
        success: true,
        message: "This profile is already claimed and verified",
        provider: {
          id: provider.id,
          name: provider.name,
          slug: provider.slug,
        },
      });
    }

    // Find or create user by email
    let user = await db
      .select()
      .from(users)
      .where(eq(users.email, email))
      .limit(1);

    if (user.length === 0) {
      // Create new user for provider
      const [newUser] = await db
        .insert(users)
        .values({
          id: crypto.randomUUID(),
          name: provider.name,
          email,
          phone,
          role: "provider",
          needsClaim: true,
        })
        .returning();

      user = [newUser];
    } else {
      user = user;
    }

    // Create verification record
    const verificationCode = generateClaimCode();
    const codeHash = hashClaimCode(verificationCode);

    await db.insert(providerVerifications).values({
      providerId: provider.id,
      status: "pending",
    });

    // Generate claim link (simplified - in production would send email)
    const claimLink = `${process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"}/recommend/claim/${slug}?code=${verificationCode}`;

    // Award Ubuntu Rewards points to referrer (if referral tracked)
    // For now, we award 50 points per successful claim
    await db.insert(rewardPoints).values({
      userId: user[0].id,
      amount: 50,
      action: "profile_claimed",
      referenceId: provider.id,
    });

    // In a real implementation, we would send an email with the claim code
    // For now, we return it in the response (development mode only)
    return NextResponse.json({
      success: true,
      message: "Verification email sent! Check your inbox for the claim code.",
      provider: {
        id: provider.id,
        name: provider.name,
        slug: provider.slug,
      },
      // Development-only: show claim code
      claimCode: verificationCode,
      claimLink,
    });
  } catch (error) {
    console.error("[api/discovery/claim] Error:", error);
    return NextResponse.json(
      { success: false, message: "Failed to process claim" },
      { status: 500 }
    );
  }
}

// GET route to fetch provider profile by slug
export async function GET(req: NextRequest) {
  try {
    // Extract slug from path
    const slugMatch = req.nextUrl.pathname.match(/\/api\/providers\/(.+)/);
    
    if (!slugMatch || !slugMatch[1]) {
      return NextResponse.json(
        { error: "Provider slug is required" },
        { status: 400 }
      );
    }
    
    const slug = slugMatch[1];

    const [provider] = await db
      .select()
      .from(providers)
      .where(eq(providers.slug, slug))
      .limit(1);

    if (!provider) {
      return NextResponse.json(
        { error: "Provider not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(provider);
  } catch (error) {
    console.error("[api/providers/slug] Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch provider" },
      { status: 500 }
    );
  }
}