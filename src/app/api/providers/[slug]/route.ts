import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { providers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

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