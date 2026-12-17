import Header from "@/components/Header";
import ProviderCard from "@/components/ProviderCard";
import { Suspense } from "react";
import VerificationBadge from "@/components/verification/VerificationBadge";
import Link from "next/link";
import { ArrowLeft, MapPin, Save } from "lucide-react";

interface MatchedProvider {
  id: string;
  name: string;
  slug: string;
  category: string;
  categorySlug: string;
  description: string;
  providerName: string;
  location: string;
  distance: string;
  ageRange: string;
  ageMin: number;
  ageMax: number;
  rating: number;
  reviewCount: number;
  price: string;
  priceValue: number;
  priceLabel: string;
  image: string;
  isFree?: boolean;
  verified?: boolean;
  tags?: string[];
  phone?: string;
  matchScore: number;
  matchReasons: string[];
}

interface ResultPageProps {
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
}

// Age range display
function getAgeRangeLabel(age: string): string {
  const ranges: Record<string, string> = {
    "0-3": "0-3 years",
    "4-7": "4-7 years",
    "8-12": "8-12 years",
    "13-17": "13-17 years",
  };
  return ranges[age] || age;
}

// Interest category display
function getInterestLabels(interests: string[]): string[] {
  const labels: Record<string, string> = {
    "arts-culture": "Arts & Culture",
    "sports": "Sports",
    "music-lessons": "Music",
    "education": "Education",
    "holiday-programs": "Holiday Programs",
    "emotional-intelligence": "Mindfulness",
    "drama": "Drama",
    "dance": "Dance",
    "coding": "Coding",
    "swimming": "Swimming",
    "martial-arts": "Martial Arts",
    "outdoor": "Outdoor Adventures",
  };
  return interests.map(i => labels[i] || i.split("-").map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(" "));
}

export default async function ResultPage({ searchParams }: ResultPageProps) {
  const params = await searchParams;
  
  const age = typeof params.age === "string" ? params.age : "4-7";
  const interests = typeof params.interests === "string" 
    ? params.interests.split(",").filter(i => i)
    : ["sports", "education"];
  const suburb = typeof params.suburb === "string" ? params.suburb : "Claremont";

  // Fetch matched providers
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 
    process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : 
    "http://localhost:3000";

  let matchedProviders: MatchedProvider[] = [];

  try {
    const res = await fetch(`${baseUrl}/api/discovery/match`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ age, interests, suburb }),
      cache: "no-store",
    });

    if (res.ok) {
      const data = await res.json();
      matchedProviders = data.providers || [];
    }
  } catch (error) {
    console.error("Failed to fetch matches:", error);
  }

  const ageLabel = getAgeRangeLabel(age);
  const interestLabels = getInterestLabels(interests);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <Header />
      
      <main className="flex-1">
        {/* Hero Section */}
        <section className="bg-ilali-50 border-b border-ink/10">
          <div className="mx-auto max-w-4xl px-4 py-8 sm:py-12">
            <Link
              href="/recommend"
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-medium text-ink-soft hover:bg-paper transition-colors mb-4"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to search
            </Link>
            
            <h1 className="font-display text-[clamp(1.8rem,5vw,2.5rem)] font-bold text-ink mb-3">
              Your matches for {ageLabel}
            </h1>
            
            <p className="text-lg text-ink-soft mb-4">
              In and around <strong className="text-teal">{suburb}</strong>
            </p>

            <div className="flex flex-wrap items-center gap-2 mb-6">
              <span className="text-xs rounded-full bg-paper px-3 py-1 text-ink-soft border border-ink/15">
                {suburb}
              </span>
              {interestLabels.map(label => (
                <span
                  key={label}
                  className="text-xs rounded-full bg-teal/10 px-3 py-1 text-teal-deep-2"
                >
                  {label}
                </span>
              ))}
            </div>

            <p className="text-sm text-ink-faint">
              {matchedProviders.length} vetted provider{matchedProviders.length !== 1 ? "s" : ""} found
            </p>
          </div>
        </section>

        {/* Results Grid */}
        <section className="py-8">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            {matchedProviders.length > 0 ? (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {matchedProviders.map((provider) => (
                  <div key={provider.id} className="group">
                    <ProviderCard
                      provider={{
                        id: provider.id,
                        name: provider.name,
                        slug: provider.slug,
                        category: provider.category,
                        categorySlug: provider.categorySlug,
                        description: provider.description,
                        providerName: provider.providerName,
                        location: provider.location,
                        distance: provider.distance,
                        ageRange: provider.ageRange,
                        ageMin: provider.ageMin,
                        ageMax: provider.ageMax,
                        rating: provider.rating,
                        reviewCount: provider.reviewCount,
                        price: provider.price,
                        priceValue: provider.priceValue,
                        priceLabel: provider.priceLabel,
                        image: provider.image,
                        isFree: provider.isFree,
                        verified: provider.verified,
                        tags: provider.tags,
                        phone: provider.phone,
                      }}
                      matchScore={provider.matchScore}
                      matchReasons={provider.matchReasons}
                      verificationBadge={
                        <Suspense fallback={null}>
                          <VerificationBadge providerId={provider.id} />
                        </Suspense>
                      }
                      accentColor="teal"
                    />
                    
                    {/* Claim Button - for unverified providers to claim their profile */}
                    {!provider.verified && (
                      <div className="mt-2">
                        <Link
                          href={`/recommend/claim/${provider.slug}`}
                          className="inline-flex items-center justify-center gap-2 rounded-lg border border-teal-deep-2 bg-teal-deep-2/5 px-3 py-1.5 text-xs font-medium text-teal-deep-2 hover:bg-teal-deep-2/10 transition-colors"
                        >
                          <Save className="h-3 w-3" />
                          Claim this profile
                        </Link>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="rounded-xl border border-ink/10 bg-white p-12 text-center shadow-sm">
                <MapPin className="h-8 w-8 text-ink-faint mx-auto mb-4" />
                <h3 className="font-display text-lg font-semibold text-ink mb-2">
                  No exact matches found
                </h3>
                <p className="text-sm text-ink-faint mb-4 max-w-md mx-auto">
                  We couldn&apos;t find providers matching all your criteria in {suburb}. 
                  Try adjusting your search or exploring nearby suburbs.
                </p>
                <Link
                  href="/recommend"
                  className="inline-flex items-center gap-2 rounded-full bg-teal-deep-2 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink transition-colors"
                >
                  Refine your search
                  <ArrowLeft className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>

        {/* Action Buttons */}
        <section className="py-6 bg-paper-warm border-t border-ink/10">
          <div className="mx-auto max-w-4xl px-4 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/recommend"
              className="inline-flex items-center gap-2 rounded-xl border border-ink/15 bg-white px-5 py-2.5 text-sm font-medium text-ink-soft hover:bg-paper transition-colors"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to search
            </Link>
            <Link
              href="/browse"
              className="inline-flex items-center gap-2 rounded-xl bg-teal-deep-2 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink transition-colors"
            >
              Browse all providers
            </Link>
          </div>
        </section>
      </main>
    </div>
  );
}