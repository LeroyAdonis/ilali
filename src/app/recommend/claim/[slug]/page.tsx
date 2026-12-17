"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { MapPin, Mail, Phone, Loader2, Check, Key, Link } from "lucide-react";

interface ProviderProfile {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string;
  providerName: string;
  location: string;
  ageMin: number;
  ageMax: number;
  priceValue: number;
  priceLabel: string;
  imageUrl: string | null;
  phone: string | null;
}

interface ClaimFormData {
  email: string;
  phone: string;
  claimCode: string;
}

interface ClaimResult {
  success: boolean;
  message: string;
  provider?: {
    id: string;
    name: string;
    slug: string;
  };
}

const ageRanges: Record<string, string> = {
  "0-3": "0-3 years",
  "4-7": "4-7 years",
  "8-12": "8-12 years",
  "13-17": "13-17 years",
  "18-25": "18-25 years",
};

export default function ClaimPage() {
  const params = useParams();
  const slug = params.slug as string;

  const [provider, setProvider] = useState<ProviderProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [claimResult, setClaimResult] = useState<ClaimResult | null>(null);
  const [error, setError] = useState<string>("");

  const [formData, setFormData] = useState<ClaimFormData>({
    email: "",
    phone: "",
    claimCode: "",
  });

  // Fetch provider by slug
  useEffect(() => {
    async function fetchProvider() {
      try {
        const res = await fetch(`/api/providers/${slug}`);
        if (res.ok) {
          const data = await res.json();
          setProvider(data);
        } else {
          setError("Provider not found");
        }
      } catch {
        setError("Failed to load provider");
      } finally {
        setLoading(false);
      }
    }
    fetchProvider();
  }, [slug]);

  const handleInputChange = (field: keyof ClaimFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    setError("");
  };

  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError("");

    try {
      const res = await fetch("/api/discovery/claim", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug,
          ...formData,
        }),
      });

      const result: ClaimResult = await res.json();
      
      if (!res.ok) {
        throw new Error(result.message || "Claim failed");
      }

      setClaimResult(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen flex-col bg-paper items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-teal" />
        <p className="mt-4 text-sm text-ink-faint">Loading provider...</p>
      </div>
    );
  }

  if (!provider) {
    return (
      <div className="flex min-h-screen flex-col bg-paper p-4">
        <div className="max-w-md mx-auto text-center">
          <h1 className="font-display text-2xl font-bold text-ink mb-4">
            Provider Not Found
          </h1>
          <p className="text-ink-faint mb-6">
            We couldn&apos;t find the provider profile you&apos;re looking for.
          </p>
          <Link
            href="/recommend"
            className="inline-flex items-center gap-2 rounded-xl bg-teal-deep-2 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink transition-colors"
          >
            Back to results
          </Link>
        </div>
      </div>
    );
  }

  const ageRange = ageRanges[`${provider.ageMin}-${provider.ageMax}`] || 
    `${provider.ageMin}-${provider.ageMax} years`;

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      {/* Header */}
      <header className="border-b border-ink/15 bg-paper-warm/50">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <Link href="/recommend" className="font-display text-xl font-bold text-ink">
            ILALI
          </Link>
        </div>
      </header>

      <main className="flex-1 py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <div className="text-center mb-8">
            <h1 className="font-display text-[clamp(1.8rem,4vw,2.5rem)] font-bold text-ink mb-3">
              Claim Your Profile
            </h1>
            <p className="text-lg text-ink-soft">
              Verify your listing and start receiving bookings
            </p>
          </div>

          {/* Provider Summary */}
          <div className="rounded-2xl border border-ink/10 bg-white shadow-sm p-6 mb-8">
            <div className="flex items-start gap-4">
              <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal-deep-2">
                {provider.imageUrl ? (
                  <img 
                    src={provider.imageUrl} 
                    alt={provider.name} 
                    className="h-full w-full object-cover rounded-xl"
                  />
                ) : (
                  <span className="text-2xl font-bold">{provider.name.charAt(0)}</span>
                )}
              </div>
              <div className="flex-1">
                <h2 className="font-display text-xl font-bold text-ink">{provider.name}</h2>
                <p className="text-sm text-ink-faint mt-1">{provider.description}</p>
                <div className="mt-3 flex flex-wrap items-center gap-3 text-sm">
                  <span className="inline-flex items-center gap-1 rounded-full bg-ilali-50 px-2.5 py-0.5 text-xs font-medium text-ilali-700">
                    {provider.providerName || "Verified Coach"}
                  </span>
                  <span className="flex items-center gap-1 text-ink-faint">
                    <MapPin className="h-3.5 w-3.5" />
                    {provider.location}
                  </span>
                  <span className="text-ink-faint">
                    {ageRange} • R{(provider.priceValue / 100).toLocaleString()}/{provider.priceLabel || "session"}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Claim Form */}
          {claimResult ? (
            <div className="rounded-2xl border border-green-200 bg-green-50 p-6 text-center">
              <Check className="h-8 w-8 text-green-600 mx-auto mb-4" />
              <h3 className="font-display text-xl font-bold text-green-900 mb-2">
                Profile Claimed!
              </h3>
              <p className="text-green-700 mb-4">
                {claimResult.message}
              </p>
              {claimResult.provider && (
                <div className="bg-white rounded-xl p-4 mb-6">
                  <p className="text-sm text-ink-faint">
                    <strong>Provider ID:</strong> {claimResult.provider.id}
                  </p>
                </div>
              )}
              <Link
                href="/recommend"
                className="inline-flex items-center gap-2 rounded-xl bg-teal-deep-2 px-5 py-2.5 text-sm font-semibold text-paper hover:bg-ink transition-colors"
              >
                Back to Results
              </Link>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Verification Method Selection */}
              <div>
                <label className="block text-sm font-medium text-ink-soft mb-3">
                  Verify your identity
                </label>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, email: "", phone: "" }))}
                    className="w-full flex items-center gap-3 rounded-xl border border-ink/15 bg-white p-4 text-left hover:border-teal/30 transition-colors"
                  >
                    <Mail className="h-5 w-5 text-teal" />
                    <div>
                      <div className="font-medium text-ink">Email verification</div>
                      <p className="text-xs text-ink-faint">We&apos;ll send a claim code to your email</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, email: "", phone: "" }))}
                    className="w-full flex items-center gap-3 rounded-xl border border-ink/15 bg-white p-4 text-left hover:border-teal/30 transition-colors"
                  >
                    <Phone className="h-5 w-5 text-teal" />
                    <div>
                      <div className="font-medium text-ink">Phone / WhatsApp verification</div>
                      <p className="text-xs text-ink-faint">We&apos;ll send a code to your WhatsApp</p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFormData(prev => ({ ...prev, email: "", phone: "" }))}
                    className="w-full flex items-center gap-3 rounded-xl border border-ink/15 bg-white p-4 text-left hover:border-teal/30 transition-colors"
                  >
                    <Key className="h-5 w-5 text-teal" />
                    <div>
                      <div className="font-medium text-ink">Existing claim code</div>
                      <p className="text-xs text-ink-faint">Enter your pre-issued claim code</p>
                    </div>
                  </button>
                </div>
              </div>

              {/* Email Field */}
              <div>
                <label htmlFor="email" className="block text-sm font-medium text-ink-soft mb-2">
                  Email address
                </label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                  <input
                    id="email"
                    type="email"
                    placeholder="you@example.com"
                    value={formData.email}
                    onChange={(e) => handleInputChange("email", e.target.value)}
                    className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                    autoComplete="email"
                  />
                </div>
              </div>

              {/* Phone Field */}
              <div>
                <label htmlFor="phone" className="block text-sm font-medium text-ink-soft mb-2">
                  Phone number (WhatsApp)
                </label>
                <div className="relative">
                  <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                  <input
                    id="phone"
                    type="tel"
                    placeholder="+27 XX XXX XXXX"
                    value={formData.phone}
                    onChange={(e) => handleInputChange("phone", e.target.value)}
                    className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                    autoComplete="tel"
                  />
                </div>
              </div>

              {/* Claim Code Field */}
              <div>
                <label htmlFor="claimCode" className="block text-sm font-medium text-ink-soft mb-2">
                  Claim code (if you have one)
                </label>
                <div className="relative">
                  <Key className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                  <input
                    id="claimCode"
                    type="text"
                    placeholder="Enter 6-digit code"
                    value={formData.claimCode}
                    onChange={(e) => handleInputChange("claimCode", e.target.value)}
                    className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                  />
                </div>
                <p className="mt-1 text-xs text-ink-faint">
                  Check your email or WhatsApp for a verification code
                </p>
              </div>

              {/* Submit Button */}
              {error && (
                <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-700">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={submitting || !formData.email}
                className="w-full min-h-[56px] rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-ink focus:outline-none focus:ring-2 focus:ring-teal-deep-2 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {submitting ? (
                  <span className="flex items-center justify-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Verifying...
                  </span>
                ) : (
                  "Send verification code"
                )}
              </button>

              <p className="text-center text-xs text-ink-faint">
                By claiming your profile, you agree to our Terms of Service and Privacy Policy.
              </p>
            </form>
          )}
        </div>
      </main>
    </div>
  );
}