"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { MapPin, Loader2, ArrowRight } from "lucide-react";

// Age range definitions matching the browse page pattern
const AGE_RANGES = [
  { label: "0-3 years", value: "0-3", min: 0, max: 3 },
  { label: "4-7 years", value: "4-7", min: 4, max: 7 },
  { label: "8-12 years", value: "8-12", min: 8, max: 12 },
  { label: "13-17 years", value: "13-17", min: 13, max: 17 },
] as const;

// Category interests mapped to category IDs
const INTEREST_CATEGORIES: { id: string; name: string; icon: string }[] = [
  { id: "arts-culture", name: "Arts & Culture", icon: "🎨" },
  { id: "sports", name: "Sports", icon: "⚽" },
  { id: "music-lessons", name: "Music", icon: "🎵" },
  { id: "education", name: "Education", icon: "📚" },
  { id: "holiday-programs", name: "Holiday Programs", icon: "🏕️" },
  { id: "emotional-intelligence", name: "Mindfulness", icon: "🧠" },
  { id: "drama", name: "Drama", icon: "🎭" },
  { id: "dance", name: "Dance", icon: "💃" },
  { id: "coding", name: "Coding", icon: "💻" },
  { id: "swimming", name: "Swimming", icon: "🏊" },
  { id: "martial-arts", name: "Martial Arts", icon: "🥋" },
  { id: "outdoor", name: "Outdoor Adventures", icon: "🌿" },
];

interface DiscoveryData {
  age: string;
  interests: string[];
  suburb: string;
}

export default function RecommendPage() {
  const [age, setAge] = useState<string>("");
  const [selectedInterests, setSelectedInterests] = useState<string[]>([]);
  const [suburbInput, setSuburbInput] = useState<string>("");
  const [selectedSuburb, setSelectedSuburb] = useState<string>("");
  const [showSuburbDropdown, setShowSuburbDropdown] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");
  const [suburbs, setSuburbs] = useState<string[]>([]);

  const router = useRouter();
  const suburbRef = useRef<HTMLDivElement>(null);

  // Fetch suburbs on mount
  useEffect(() => {
    fetch("/api/discovery/suburbs")
      .then((res) => res.json())
      .then((data) => {
        const suburbanList = data.suburbs || [
          "Claremont", "Rondebosch", "Observatory", "Sea Point", "Constantia",
          "Bellville", "Newlands", "Kenilworth", "Mowbray", "Pinelands",
        ];
        setSuburbs(suburbanList);
      })
      .catch(() => {
        setSuburbs([
          "Claremont", "Rondebosch", "Observatory", "Sea Point", "Constantia",
          "Bellville", "Newlands", "Kenilworth", "Mowbray", "Pinelands",
        ]);
      });
  }, []);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (suburbRef.current && !suburbRef.current.contains(event.target as Node)) {
        setShowSuburbDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const filteredSuburbs = suburbs.filter((s) =>
    s.toLowerCase().includes(suburbInput.toLowerCase())
  );

  const toggleInterest = (interestId: string) => {
    setSelectedInterests((prev) =>
      prev.includes(interestId)
        ? prev.filter((id) => id !== interestId)
        : [...prev, interestId]
    );
  };

  const handleSuburbSelect = (suburb: string) => {
    setSelectedSuburb(suburb);
    setSuburbInput(suburb);
    setShowSuburbDropdown(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!age) {
      setError("Please select your child's age range");
      return;
    }
    if (selectedInterests.length === 0) {
      setError("Please select at least one interest");
      return;
    }
    if (!selectedSuburb) {
      setError("Please select your suburb");
      return;
    }

    setError("");
    setLoading(true);

    try {
      const res = await fetch("/api/discovery/match", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          age,
          interests: selectedInterests,
          suburb: selectedSuburb,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || "Failed to find matches");
      }

      // Redirect to results page with query params
      const params = new URLSearchParams({
        age,
        interests: selectedInterests.join(","),
        suburb: selectedSuburb,
      });
      router.push(`/recommend/result?${params.toString()}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const ageRange = AGE_RANGES.find((r) => r.value === age);

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      {/* Header */}
      <header className="border-b border-ink/15 bg-paper-warm/50 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <a href="/" className="font-display text-xl font-bold text-ink">
            ILALI
          </a>
        </div>
      </header>

      {/* Main */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl">
          <div className="text-center mb-8">
            <h1 className="font-display text-[clamp(2rem,6vw,3rem)] font-extrabold leading-[1.05] text-ink mb-4">
              Find the perfect activity for your child
            </h1>
            <p className="text-lg text-ink-soft max-w-md mx-auto">
              Tell us a little about your child and we&apos;ll match you with vetted coaches, clubs and studios near you.
            </p>
          </div>

          <div className="rounded-2xl border border-ink/10 bg-white shadow-sm p-6 sm:p-8">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Age Range */}
              <div>
                <label className="block text-sm font-medium text-ink-soft mb-2">
                  Child&apos;s age
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {AGE_RANGES.map((range) => (
                    <button
                      key={range.value}
                      type="button"
                      onClick={() => {
                        setAge(range.value);
                        setError("");
                      }}
                      className={`rounded-xl border py-3 px-4 text-left transition-all ${
                        age === range.value
                          ? "border-teal-deep-2 bg-teal/10"
                          : "border-ink/15 bg-white hover:border-ink/20"
                      }`}
                    >
                      <span className="text-xs text-ink-faint">{range.label}</span>
                      <div className="font-medium text-ink">{range.label.split(" ")[0]} &amp; under</div>
                    </button>
                  ))}
                </div>
              </div>

              {/* Interests */}
              <div>
                <label className="block text-sm font-medium text-ink-soft mb-2">
                  Interests
                </label>
                <p className="text-xs text-ink-faint mb-3">Select activities your child enjoys</p>
                <div className="grid grid-cols-2 gap-2 max-h-60 overflow-y-auto">
                  {INTEREST_CATEGORIES.map((interest) => (
                    <button
                      key={interest.id}
                      type="button"
                      onClick={() => toggleInterest(interest.id)}
                      className={`flex items-center gap-2 rounded-xl border py-2 px-3 text-sm transition-all ${
                        selectedInterests.includes(interest.id)
                          ? "border-teal-deep-2 bg-teal/10"
                          : "border-ink/15 bg-white hover:border-ink/20"
                      }`}
                    >
                      <span className="text-lg">{interest.icon}</span>
                      <span className={selectedInterests.includes(interest.id) ? "text-teal-deep-2" : "text-ink"}>
                        {interest.name}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Suburb Autocomplete */}
              <div ref={suburbRef} className="relative">
                <label className="block text-sm font-medium text-ink-soft mb-2">
                  Suburb
                </label>
                <div className="relative">
                  <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                  <input
                    type="text"
                    placeholder="e.g. Claremont, Sea Point, Rondebosch..."
                    value={suburbInput}
                    onChange={(e) => {
                      setSuburbInput(e.target.value);
                      setSelectedSuburb("");
                      setError("");
                    }}
                    onFocus={() => setShowSuburbDropdown(true)}
                    className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                  />
                  {error && (
                    <p className="mt-2 text-xs text-red-500" role="alert">{error}</p>
                  )}
                  {showSuburbDropdown && (
                    <div className="absolute inset-x-0 top-full mt-1 max-h-60 overflow-y-auto rounded-xl border border-ink/15 bg-white shadow-lg z-10">
                      {filteredSuburbs.length > 0 ? (
                        <ul className="py-1">
                          {filteredSuburbs.map((s) => (
                            <li key={s}>
                              <button
                                type="button"
                                onClick={() => handleSuburbSelect(s)}
                                className="w-full px-4 py-2.5 text-left text-sm text-ink hover:bg-ilali-50"
                              >
                                {s}
                              </button>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        suburbInput && (
                          <div className="px-4 py-3 text-sm text-ink-faint">
                            No matching suburbs found. Type a Cape Town suburb.
                          </div>
                        )
                      )}
                    </div>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full min-h-[56px] rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-ink focus:outline-none focus:ring-2 focus:ring-teal-deep-2 focus:ring-offset-2 disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Finding matches...
                  </span>
                ) : (
                  <span className="flex items-center justify-center gap-2">
                    Find Activities
                    <ArrowRight className="h-5 w-5" />
                  </span>
                )}
              </button>
            </form>
          </div>

          <div className="mt-6 text-center text-xs text-ink-faint">
            <p>Your search is private. We never share your child&apos;s information.</p>
          </div>
        </div>
      </main>
    </div>
  );
}