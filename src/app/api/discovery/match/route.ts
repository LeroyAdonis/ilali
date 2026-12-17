import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { providers, categories } from "@/lib/db/schema";
import { eq, and, sql, inArray, or, ilike } from "drizzle-orm";
import { mapProvider } from "@/lib/db/mappers";
import type { Provider } from "@/lib/types";

// Age range to category mapping for matching
const AGE_CATEGORY_MAP: Record<string, string[]> = {
  "0-3": ["arts-culture", "emotional-intelligence", "music-lessons", "dance"],
  "4-7": ["arts-culture", "sports", "music-lessons", "dance", "education", "emotional-intelligence", "drama"],
  "8-12": ["arts-culture", "sports", "education", "music-lessons", "drama", "coding", "martial-arts"],
  "13-17": ["sports", "education", "music-lessons", "martial-arts", "coding", "drama"],
};

interface MatchRequest {
  age: string;
  interests: string[];
  suburb: string;
}

interface MatchResult {
  provider: Provider & { distance: string };
  matchScore: number;
  matchReasons: string[];
}

export async function POST(req: NextRequest) {
  try {
    const body: MatchRequest = await req.json();
    const { age, interests, suburb } = body;

    if (!age || !interests || interests.length === 0 || !suburb) {
      return NextResponse.json(
        { error: "Missing required fields: age, interests, suburb" },
        { status: 400 }
      );
    }

    // Get categories for mapping
    const allCategories = await db.select().from(categories);
    const categoryMap = new Map(allCategories.map(c => [c.id, c]));

    // Determine relevant categories based on age and interests
    const ageCategories = AGE_CATEGORY_MAP[age] || [];
    const relevantCategories = [...new Set([...ageCategories, ...interests])];

    // Find matching providers
    let matchedProviders = await db
      .select()
      .from(providers)
      .where(
        and(
          eq(providers.verified, true),
          inArray(providers.category, relevantCategories)
        )
      )
      .orderBy(providers.name);

    // Filter by location (suburb) if there are nearby providers
    const nearbyProviders = matchedProviders.filter(p => 
      p.location.toLowerCase().includes(suburb.toLowerCase())
    );

    const results: MatchResult[] = (nearbyProviders.length > 0 ? nearbyProviders : matchedProviders)
      .map(p => {
        const cat = categoryMap.get(p.category);
        const inLocation = p.location.toLowerCase().includes(suburb.toLowerCase());
        
        // Calculate match score (0-100)
        let score = 50;
        const reasons: string[] = [];

        // Age match
        if (p.ageMin <= parseInt(age.split("-")[1].split(" ")[0]) && p.ageMax >= parseInt(age.split("-")[0].split(" ")[0])) {
          score += 20;
          reasons.push("Age range matches");
        }

        // Category match
        if (relevantCategories.includes(p.category)) {
          score += 20;
          reasons.push(p.category.replace("-", " ") === p.category ? p.category : 
            (cat?.name || p.category));
        }

        // Location proximity
        if (inLocation) {
          score += 10;
          reasons.push("Located in " + suburb);
        }

        // Tags match
        if (p.tags && interests.some(i => p.tags!.includes(i))) {
          score += 10;
          reasons.push("Tag match");
        }

        // Verified badge
        if (p.verified) {
          score += 5;
          reasons.push("Verified provider");
        }

        // Rating bonus
        const rating = Number(p.rating) || 0;
        if (rating >= 4.5) {
          score += 5;
          reasons.push("Highly rated");
        }

        return {
          provider: {
            ...mapProvider(p, allCategories),
            distance: inLocation ? "Nearby" : "Close match",
          },
          matchScore: Math.min(100, score),
          matchReasons: reasons.slice(0, 3),
        };
      })
      .sort((a, b) => b.matchScore - a.matchScore)
      .slice(0, 12);

    return NextResponse.json({ providers: results });
  } catch (error) {
    console.error("[api/discovery/match] Error:", error);
    return NextResponse.json(
      { error: "Failed to find matches" },
      { status: 500 }
    );
  }
}