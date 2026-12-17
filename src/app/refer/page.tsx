"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Mail, Phone, Plus, Loader2, CheckCircle } from "lucide-react";

type Step = 1 | 2 | 3 | "complete";

interface ReferralData {
  // Step 1: Your details
  referrerName: string;
  referrerEmail: string;
  // Step 2: Provider details
  providerName: string;
  providerEmail: string;
  providerPhone: string;
  providerCategory: string;
  providerLocation: string;
  // Step 3: Optional
  notes: string;
}

const CATEGORIES = [
  { id: "arts-culture", name: "Arts & Culture" },
  { id: "sports", name: "Sports" },
  { id: "music-lessons", name: "Music Lessons" },
  { id: "education", name: "Education" },
  { id: "holiday-programs", name: "Holiday Programs" },
  { id: "emotional-intelligence", name: "Mindfulness / EQ" },
  { id: "drama", name: "Drama" },
  { id: "dance", name: "Dance" },
  { id: "coding", name: "Coding" },
  { id: "swimming", name: "Swimming" },
  { id: "martial-arts", name: "Martial Arts" },
  { id: "outdoor", name: "Outdoor Adventures" },
];

const INITIAL_DATA: ReferralData = {
  referrerName: "",
  referrerEmail: "",
  providerName: "",
  providerEmail: "",
  providerPhone: "",
  providerCategory: "",
  providerLocation: "",
  notes: "",
};

export default function ReferPage() {
  const [step, setStep] = useState<Step>(1);
  const [data, setData] = useState<ReferralData>(INITIAL_DATA);
  const [errors, setErrors] = useState<Partial<ReferralData>>({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [referralId, setReferralId] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);

  const updateField = (field: keyof ReferralData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: "" }));
    setSubmitError("");
  };

  const validateStep = (): boolean => {
    const newErrors: Partial<ReferralData> = {};

    if (step === 1) {
      if (!data.referrerName.trim()) newErrors.referrerName = "Your name is required";
      if (!data.referrerEmail.trim()) newErrors.referrerEmail = "Your email is required";
      else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.referrerEmail))
        newErrors.referrerEmail = "Please enter a valid email";
    }

    if (step === 2) {
      if (!data.providerName.trim()) newErrors.providerName = "Coach, club or studio name is required";
      if (!data.providerCategory) newErrors.providerCategory = "Select a category";
      if (!data.providerLocation.trim()) newErrors.providerLocation = "Location is required";
      if (data.providerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.providerEmail))
        newErrors.providerEmail = "Invalid email format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleNext = () => {
    if (validateStep()) {
      setStep((prev) => (prev === 1 ? 2 : prev === 2 ? 3 : "complete"));
    }
  };

  const handleBack = () => {
    setStep((prev) => (prev === 2 ? 1 : prev === 3 ? 2 : 1));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep()) return;

    setSubmitting(true);
    setSubmitError("");

    try {
      const res = await fetch("/api/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Failed to submit recommendation");
      }

      setReferralId(result.referral?.id || null);
      setStep("complete");
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setSubmitting(false);
    }
  };

  const handleRestart = () => {
    setStep(1);
    setData(INITIAL_DATA);
    setErrors({});
    setSubmitError("");
    setReferralId(null);
  };

  // Step 1: Your Details
  if (step === 1) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <header className="border-b border-ink/15 bg-paper-warm/50 backdrop-blur sticky top-0 z-50">
          <div className="mx-auto max-w-2xl px-4 py-4">
            <Link href="/" className="font-display text-xl font-bold text-ink">
              ILALI
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
              <Link
                href="/recommend"
                className="inline-flex items-center gap-2 text-sm text-ink-faint hover:text-teal-deep mb-4"
              >
                <ArrowRight className="h-4 w-4 rotate-180" />
                Looking for activities instead?
              </Link>
              <h1 className="font-display text-[clamp(2rem,6vw,3rem)] font-extrabold leading-[1.05] text-ink mb-4">
                Recommend a coach, club or studio
              </h1>
              <p className="text-lg text-ink-soft max-w-md mx-auto">
                Know a great coach, club or studio? Help other parents find them. We&apos;ll verify and add them to the map.
              </p>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white shadow-sm p-6 sm:p-8">
              <form ref={formRef} onSubmit={(e) => { e.preventDefault(); handleNext(); }} className="space-y-6">
                {/* Progress indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-teal-deep-2 flex items-center justify-center text-paper font-bold text-sm">1</div>
                    <div className="hidden sm:block w-24 h-1 bg-ink/10" />
                    <div className="w-8 h-8 rounded-full border-2 border-ink/15 flex items-center justify-center text-ink-faint text-sm">2</div>
                    <div className="hidden sm:block w-24 h-1 bg-ink/10" />
                    <div className="w-8 h-8 rounded-full border-2 border-ink/15 flex items-center justify-center text-ink-faint text-sm">3</div>
                  </div>
                  <div className="text-xs text-ink-faint">Step 1 of 3</div>
                </div>

                {/* Referrer Name */}
                <div>
                  <label htmlFor="referrerName" className="block text-sm font-medium text-ink-soft mb-2">
                    Your name
                  </label>
                  <input
                    id="referrerName"
                    type="text"
                    placeholder="Your full name"
                    value={data.referrerName}
                    onChange={(e) => updateField("referrerName", e.target.value)}
                    className={`block w-full rounded-xl border py-3.5 px-4 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 ${
                      errors.referrerName ? "border-red-300" : "border-ink/10 bg-white"
                    }`}
                    autoComplete="name"
                    required
                  />
                  {errors.referrerName && (
                    <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.referrerName}</p>
                  )}
                </div>

                {/* Referrer Email */}
                <div>
                  <label htmlFor="referrerEmail" className="block text-sm font-medium text-ink-soft mb-2">
                    Your email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                    <input
                      id="referrerEmail"
                      type="email"
                      placeholder="you@example.com"
                      value={data.referrerEmail}
                      onChange={(e) => updateField("referrerEmail", e.target.value)}
                      className={`block w-full rounded-xl border py-3.5 pl-12 pr-4 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 ${
                        errors.referrerEmail ? "border-red-300" : "border-ink/10 bg-white"
                      }`}
                      autoComplete="email"
                      required
                    />
                  </div>
                  {errors.referrerEmail && (
                    <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.referrerEmail}</p>
                  )}
                </div>

                <button
                  type="submit"
                  className="w-full min-h-[56px] rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-ink focus:outline-none focus:ring-2 focus:ring-teal-deep-2 focus:ring-offset-2"
                >
                  <span className="flex items-center justify-center gap-2">
                    Continue
                    <ArrowRight className="h-5 w-5" />
                  </span>
                </button>
              </form>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Step 2: Provider Details
  if (step === 2) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <header className="border-b border-ink/15 bg-paper-warm/50 backdrop-blur sticky top-0 z-50">
          <div className="mx-auto max-w-2xl px-4 py-4">
            <Link href="/" className="font-display text-xl font-bold text-ink">ILALI</Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
              <h1 className="font-display text-[clamp(2rem,6vw,3rem)] font-extrabold leading-[1.05] text-ink mb-4">
                Tell us about them
              </h1>
              <p className="text-lg text-ink-soft max-w-md mx-auto">
                The more details you share, the better we can match them with families.
              </p>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white shadow-sm p-6 sm:p-8">
              <form onSubmit={(e) => { e.preventDefault(); handleNext(); }} className="space-y-6">
                {/* Progress indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-teal/10 border-2 border-teal-deep-2 flex items-center justify-center text-teal-deep-2 font-bold text-sm">1</div>
                    <div className="hidden sm:block w-24 h-1 bg-teal-deep-2" />
                    <div className="w-8 h-8 rounded-full bg-teal-deep-2 flex items-center justify-center text-paper font-bold text-sm">2</div>
                    <div className="hidden sm:block w-24 h-1 bg-ink/10" />
                    <div className="w-8 h-8 rounded-full border-2 border-ink/15 flex items-center justify-center text-ink-faint text-sm">3</div>
                  </div>
                  <div className="text-xs text-ink-faint">Step 2 of 3</div>
                </div>

                {/* Provider Name */}
                <div>
                  <label htmlFor="providerName" className="block text-sm font-medium text-ink-soft mb-2">
                    Coach, club or studio name *
                  </label>
                  <input
                    id="providerName"
                    type="text"
                    placeholder="Coach/Club/Studio name"
                    value={data.providerName}
                    onChange={(e) => updateField("providerName", e.target.value)}
                    className={`block w-full rounded-xl border py-3.5 px-4 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 ${
                      errors.providerName ? "border-red-300" : "border-ink/10 bg-white"
                    }`}
                    required
                  />
                  {errors.providerName && <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.providerName}</p>}
                </div>

                {/* Category */}
                <div>
                  <label htmlFor="providerCategory" className="block text-sm font-medium text-ink-soft mb-2">
                    Category *
                  </label>
                  <select
                    id="providerCategory"
                    value={data.providerCategory}
                    onChange={(e) => updateField("providerCategory", e.target.value)}
                    className={`block w-full rounded-xl border py-3.5 px-4 text-[15px] text-ink focus:border-teal-deep-2 focus:outline-none focus:ring-0 ${
                      errors.providerCategory ? "border-red-300" : "border-ink/10 bg-white"
                    }`}
                    required
                  >
                    <option value="">Select category</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.name}</option>
                    ))}
                  </select>
                  {errors.providerCategory && <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.providerCategory}</p>}
                </div>

                {/* Location */}
                <div>
                  <label htmlFor="providerLocation" className="block text-sm font-medium text-ink-soft mb-2">
                    Location (suburb/area) *
                  </label>
                  <div className="relative">
                    <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                    <input
                      id="providerLocation"
                      type="text"
                      placeholder="e.g. Claremont, Sea Point, Rondebosch..."
                      value={data.providerLocation}
                      onChange={(e) => updateField("providerLocation", e.target.value)}
                      className={`block w-full rounded-xl border py-3.5 pl-12 pr-4 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 ${
                        errors.providerLocation ? "border-red-300" : "border-ink/10 bg-white"
                      }`}
                      required
                    />
                  </div>
                  {errors.providerLocation && <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.providerLocation}</p>}
                </div>

                {/* Provider Email (optional) */}
                <div>
                  <label htmlFor="providerEmail" className="block text-sm font-medium text-ink-soft mb-2">
                    Provider email (optional)
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                    <input
                      id="providerEmail"
                      type="email"
                      placeholder="coach@example.com"
                      value={data.providerEmail}
                      onChange={(e) => updateField("providerEmail", e.target.value)}
                      className={`block w-full rounded-xl border py-3.5 pl-12 pr-4 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 ${
                        errors.providerEmail ? "border-red-300" : "border-ink/10 bg-white"
                      }`}
                    />
                  </div>
                  {errors.providerEmail && <p className="mt-1.5 text-xs text-red-500" role="alert">{errors.providerEmail}</p>}
                </div>

                {/* Provider Phone (optional) */}
                <div>
                  <label htmlFor="providerPhone" className="block text-sm font-medium text-ink-soft mb-2">
                    Provider phone / WhatsApp (optional)
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                    <input
                      id="providerPhone"
                      type="tel"
                      placeholder="+27 XX XXX XXXX"
                      value={data.providerPhone}
                      onChange={(e) => updateField("providerPhone", e.target.value)}
                      className={`block w-full rounded-xl border py-3.5 pl-12 pr-4 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 ${
                        errors.providerPhone ? "border-red-300" : "border-ink/10 bg-white"
                      }`}
                    />
                  </div>
                </div>

                {/* Navigation */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 min-h-[56px] rounded-xl border border-ink/15 bg-white px-6 py-3 text-[15px] font-semibold text-ink transition-colors hover:bg-paper"
                  >
                    <ArrowRight className="h-5 w-5 -rotate-90 inline mr-2" />
                    Back
                  </button>
                  <button
                    type="submit"
                    className="flex-1 min-h-[56px] rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-ink focus:outline-none focus:ring-2 focus:ring-teal-deep-2 focus:ring-offset-2"
                  >
                    <span className="flex items-center justify-center gap-2">
                      Continue
                      <ArrowRight className="h-5 w-5" />
                    </span>
                  </button>
                </div>
              </form>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Step 3: Optional Notes
  if (step === 3) {
    return (
      <div className="flex min-h-screen flex-col bg-paper">
        <header className="border-b border-ink/15 bg-paper-warm/50 backdrop-blur sticky top-0 z-50">
          <div className="mx-auto max-w-2xl px-4 py-4">
            <Link href="/" className="font-display text-xl font-bold text-ink">ILALI</Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 py-10">
          <div className="w-full max-w-2xl">
            <div className="text-center mb-8">
              <h1 className="font-display text-[clamp(2rem,6vw,3rem)] font-extrabold leading-[1.05] text-ink mb-4">
                Anything else?
              </h1>
              <p className="text-lg text-ink-soft max-w-md mx-auto">
                Optional details that help families choose.
              </p>
            </div>

            <div className="rounded-2xl border border-ink/10 bg-white shadow-sm p-6 sm:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                {/* Progress indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-teal/10 border-2 border-teal-deep-2 flex items-center justify-center text-teal-deep-2 font-bold text-sm">1</div>
                    <div className="hidden sm:block w-24 h-1 bg-teal-deep-2" />
                    <div className="w-8 h-8 rounded-full bg-teal/10 border-2 border-teal-deep-2 flex items-center justify-center text-teal-deep-2 font-bold text-sm">2</div>
                    <div className="hidden sm:block w-24 h-1 bg-teal-deep-2" />
                    <div className="w-8 h-8 rounded-full bg-teal-deep-2 flex items-center justify-center text-paper font-bold text-sm">3</div>
                  </div>
                  <div className="text-xs text-ink-faint">Step 3 of 3</div>
                </div>

                {/* Notes */}
                <div>
                  <label htmlFor="notes" className="block text-sm font-medium text-ink-soft mb-2">
                    Additional notes (optional)
                  </label>
                  <textarea
                    id="notes"
                    rows={4}
                    placeholder="What makes them great? Any specific programmes, age groups, or teaching style worth mentioning?"
                    value={data.notes}
                    onChange={(e) => updateField("notes", e.target.value)}
                    className="block w-full rounded-xl border border-ink/10 bg-white px-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 resize-none"
                  />
                </div>

                {/* Navigation */}
                <div className="flex gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleBack}
                    className="flex-1 min-h-[56px] rounded-xl border border-ink/15 bg-white px-6 py-3 text-[15px] font-semibold text-ink transition-colors hover:bg-paper"
                  >
                    <ArrowRight className="h-5 w-5 -rotate-90 inline mr-2" />
                    Back
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 min-h-[56px] rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-ink focus:outline-none focus:ring-2 focus:ring-teal-deep-2 focus:ring-offset-2 disabled:opacity-50"
                  >
                    {submitting ? (
                      <span className="flex items-center justify-center gap-2">
                        <Loader2 className="h-5 w-5 animate-spin" />
                        Submitting...
                      </span>
                    ) : (
                      <span className="flex items-center justify-center gap-2">
                        Submit recommendation
                        <ArrowRight className="h-5 w-5" />
                      </span>
                    )}
                  </button>
                </div>

                {submitError && (
                  <div className="rounded-xl bg-red-50 border border-red-100 p-3 text-sm text-red-700 text-center" role="alert">
                    {submitError}
                  </div>
                )}
              </form>
            </div>
          </div>
        </main>
      </div>
    );
  }

  // Complete Step
  return (
    <div className="flex min-h-screen flex-col bg-paper items-center justify-center px-4 py-16">
      <div className="w-full max-w-md text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-teal/10">
          <CheckCircle className="h-12 w-12 text-teal-deep-2" />
        </div>
        <h1 className="font-display text-[clamp(2rem,6vw,3rem)] font-extrabold text-ink mb-4">
          Recommendation sent!
        </h1>
        <p className="text-lg text-ink-soft mb-6">
          Thanks for helping the community. We&apos;ll verify the details and add them to the map.
        </p>
        {referralId && (
          <div className="rounded-xl border border-ink/10 bg-white p-4 mb-6 text-sm">
            <p className="text-ink-faint">Reference ID:</p>
            <p className="font-mono text-ink break-all">{referralId}</p>
          </div>
        )}
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/refer"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper hover:bg-ink transition-colors"
          >
            Recommend another
          </Link>
          <Link
            href="/recommend"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-6 py-3 text-[15px] font-semibold text-ink hover:bg-paper transition-colors"
          >
            Find activities for my child
          </Link>
        </div>
      </div>
    </div>
  );
}