import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { providers } from "@/lib/db/schema";
import { eq } from "drizzle-orm";

export async function GET() {
  try {
    const rows = await db
      .select({ location: providers.location })
      .from(providers)
      .where(eq(providers.verified, true));
    
    const allSuburbs = [...new Set(rows.map(r => r.location.split(",")[0].trim()))].sort();
    
    return NextResponse.json({ suburbs: allSuburbs });
  } catch (error) {
    console.error("[api/discovery/suburbs] Error:", error);
    return NextResponse.json({ suburbs: [] });
  }
}