import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { providers, categories } from "@/lib/db/schema";
import { eq, and, sql, inArray } from "drizzle-orm";

// Age range to category mapping for matching
const AGE_CATEGORY_MAP: Record<string, string[]> = {
  "0-3": ["arts-culture", "emotional-intelligence", "music-lessons", "dance"],
  "4-7": ["arts-culture", "sports", "music-lessons", "dance", "education", "emotional-intelligence", "drama"],
  "8-12": ["arts-culture", "sports", "education", "music-lessons", "drama", "coding", "martial-arts"],
  "13-17": ["sports", "education", "music-lessons", "martial-arts", "coding", "drama"],
};

export async function GET() {
  try {
    const rows = await db.select().from(categories).orderBy(categories.name);
    return NextResponse.json(rows);
  } catch (error) {
    console.error("[api/discovery/categories] Error:", error);
    return NextResponse.json([]);
  }
}