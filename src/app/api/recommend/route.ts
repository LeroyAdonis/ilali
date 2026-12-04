import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { referrals } from "@/lib/db/schema";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate required fields (minimum viable referral)
    const { referrerName, referrerEmail, providerName, providerEmail, providerPhone, providerCategory, providerLocation, notes } = body;

    if (!referrerName || !referrerEmail || !providerName) {
      return NextResponse.json(
        { error: "Referrer name, email, and provider name are required" },
        { status: 400 }
      );
    }

    // Reject whitespace-only payloads and unbounded input.
    const clean = (value: unknown, max = 200): string | null => {
      if (typeof value !== "string") return null;
      const trimmed = value.trim();
      if (!trimmed) return null;
      return trimmed.slice(0, max);
    };

    const cleanReferrerName = clean(referrerName);
    const cleanProviderName = clean(providerName);
    if (!cleanReferrerName || !cleanProviderName) {
      return NextResponse.json(
        { error: "Referrer name, email, and provider name are required" },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const cleanReferrerEmail = clean(referrerEmail, 254);
    if (!cleanReferrerEmail || !emailRegex.test(cleanReferrerEmail)) {
      return NextResponse.json(
        { error: "Invalid referrer email" },
        { status: 400 }
      );
    }
    const cleanProviderEmail = clean(providerEmail, 254);
    if (cleanProviderEmail && !emailRegex.test(cleanProviderEmail)) {
      return NextResponse.json(
        { error: "Invalid provider email" },
        { status: 400 }
      );
    }

    // Insert referral
    const [referral] = await db
      .insert(referrals)
      .values({
        referrerName: cleanReferrerName,
        referrerEmail: cleanReferrerEmail,
        providerName: cleanProviderName,
        providerEmail: cleanProviderEmail,
        providerPhone: clean(providerPhone, 40),
        providerCategory: clean(providerCategory, 60),
        providerLocation: clean(providerLocation, 120),
        notes: clean(notes, 2000),
        status: "pending",
      })
      .returning();

    // TODO: Send notification email to provider with claim link
    // TODO: Send confirmation email to referrer

    return NextResponse.json({
      success: true,
      referral: {
        id: referral.id,
        providerName: referral.providerName,
        status: referral.status,
        createdAt: referral.createdAt,
      },
    });
  } catch (error) {
    console.error("[api/recommend] Error:", error);
    return NextResponse.json(
      { error: "Failed to submit recommendation" },
      { status: 500 }
    );
  }
}