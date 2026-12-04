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

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(referrerEmail)) {
      return NextResponse.json(
        { error: "Invalid referrer email" },
        { status: 400 }
      );
    }
    if (providerEmail && !emailRegex.test(providerEmail)) {
      return NextResponse.json(
        { error: "Invalid provider email" },
        { status: 400 }
      );
    }

    // Insert referral
    const [referral] = await db
      .insert(referrals)
      .values({
        referrerName,
        referrerEmail,
        providerName,
        providerEmail: providerEmail || null,
        providerPhone: providerPhone || null,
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