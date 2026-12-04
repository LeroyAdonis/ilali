"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight, MapPin, Mail, Phone, Plus, Loader2 } from "lucide-react";

type Step = 1 | 2 | 3 | "complete";

interface ReferralData {
  // Step 1: Your details
  referrerName: string;
  referrerEmail: string;
  // Step 2: Provider details
  providerName: string;
  providerCategory: string;
  providerLocation: string;
  // Step 3: Contact (optional)
  providerEmail: string;
  providerPhone: string;
  notes: string;
}

const initialData: ReferralData = {
  referrerName: "",
  referrerEmail: "",
  providerName: "",
  providerCategory: "",
  providerLocation: "",
  providerEmail: "",
  providerPhone: "",
  notes: "",
};

const categories = [
  { value: "arts-culture", label: "Arts & Culture" },
  { value: "sports", label: "Sports" },
  { value: "education", label: "Education" },
  { value: "music-lessons", label: "Music Lessons" },
  { value: "holiday-programs", label: "Holiday Programs" },
  { value: "emotional-intelligence", label: "Emotional Intelligence" },
  { value: "venues", label: "Venues" },
  { value: "new-used-equipment", label: "New & Used Equipment" },
  { value: "educational-support", label: "Educational Support" },
  { value: "volunteering", label: "Volunteering" },
  { value: "school-open-days", label: "School Open Days" },
];

export default function RecommendPage() {
  const [step, setStep] = useState<Step>(1);
  const [data, setData] = useState<ReferralData>(initialData);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);

  // Announce step changes: move focus to the new heading so screen readers read
  // where the user has landed instead of silently swapping the form underneath.
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);
  const isFirstRender = useRef(true);
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    stepHeadingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const handleChange = (field: keyof ReferralData, value: string) => {
    setData((prev) => ({ ...prev, [field]: value }));
    if (error) setError("");
  };

  const validateStep = (): boolean => {
    if (step === 1) {
      if (!data.referrerName.trim() || !data.referrerEmail.trim()) {
        setError("Please enter your name and email");
        return false;
      }
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(data.referrerEmail)) {
        setError("Please enter a valid email");
        return false;
      }
    }
    if (step === 2) {
      if (!data.providerName.trim()) {
        setError("Please enter the coach, club or studio name");
        return false;
      }
      if (!data.providerCategory) {
        setError("Please select a category");
        return false;
      }
      if (!data.providerLocation.trim()) {
        setError("Please enter the area or town");
        return false;
      }
    }
    if (step === 3) {
      if (data.providerEmail) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(data.providerEmail)) {
          setError("Please enter a valid provider email");
          return false;
        }
      }
    }
    return true;
  };

  const handleNext = () => {
    if (!validateStep()) return;
    if (step === 1) setStep(2);
    else if (step === 2) setStep(3);
  };

  const handleBack = () => {
    if (step === 2) setStep(1);
    else if (step === 3) setStep(2);
  };

  const handleSubmit = async () => {
    if (!validateStep()) return;
    setLoading(true);
    setError("");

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

      setSubmitted(true);
      setStep("complete");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const progress = step === 1 ? 33 : step === 2 ? 66 : 100;

  return (
    <div className="flex min-h-screen flex-col bg-paper">
      <header className="border-b border-ink/15 bg-paper-warm/50 backdrop-blur sticky top-0 z-50">
        <div className="mx-auto max-w-3xl px-4 py-4">
          <div className="flex items-center justify-between">
            <Link href="/" className="font-display text-xl font-bold text-ink">
              ILALI
            </Link>
            <span className="text-[10px] tracking-[0.18em] text-ink-faint">
              Recommend a provider
            </span>
          </div>

          {/* Progress bar */}
          <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-ink/15">
            <div
              className="h-full bg-teal-deep-2 transition-all duration-300 ease-out"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="mt-2 flex justify-between text-[11px] tracking-[0.14em] text-ink-faint" aria-hidden="true">
            <span className={step === 1 || step === 2 || step === 3 || step === "complete" ? "text-teal-deep-2 font-medium" : ""}>01 You</span>
            <span className={step === 2 || step === 3 || step === "complete" ? "text-teal-deep-2 font-medium" : ""}>02 Them</span>
            <span className={step === 3 || step === "complete" ? "text-teal-deep-2 font-medium" : ""}>03 Contact</span>
          </div>
          {/* Screen-reader announcement of the current step */}
          <p aria-live="polite" className="sr-only">
            {step === "complete"
              ? "Recommendation sent. Step complete."
              : `Step ${step} of 3.`}
          </p>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="w-full max-w-2xl">
          {!submitted ? (
            <>
              {/* Step 1: Your details */}
              {step === 1 && (
                <section className="space-y-6" aria-labelledby="step1-heading">
                  <div className="text-center">
                    <h1 id="step1-heading" ref={stepHeadingRef} tabIndex={-1} className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                      Who&apos;s recommending?
                    </h1>
                    <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
                      We&apos;ll attribute this pin to you and send updates if the provider claims their profile.
                    </p>
                  </div>

                  <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
                    <div>
                      <label htmlFor="referrerName" className="block text-sm font-medium text-ink-soft">
                        Your name
                      </label>
                      <input
                        id="referrerName"
                        type="text"
                        required
                        placeholder="Your full name"
                        value={data.referrerName}
                        onChange={(e) => handleChange("referrerName", e.target.value)}
                        className="mt-1.5 block w-full rounded-xl border border-ink/10 bg-white px-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                        autoComplete="name"
                        autoFocus
                      />
                    </div>

                    <div>
                      <label htmlFor="referrerEmail" className="block text-sm font-medium text-ink-soft">
                        Your email
                      </label>
                      <div className="mt-1.5 relative">
                        <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                        <input
                          id="referrerEmail"
                          type="email"
                          required
                          placeholder="you@example.com"
                          value={data.referrerEmail}
                          onChange={(e) => handleChange("referrerEmail", e.target.value)}
                          className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                          autoComplete="email"
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="text-sm text-red-500 text-center" role="alert">
                        {error}
                      </p>
                    )}

                    <button
                      type="submit"
                      className="w-full min-h-[56px] rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-ink focus:outline-none focus:ring-2 focus:ring-teal-deep-2 focus:ring-offset-2"
                    >
                      <span className="flex items-center justify-center gap-2">
                        Next
                        <ArrowRight className="h-5 w-5" aria-hidden="true" />
                      </span>
                    </button>
                  </form>
                </section>
              )}

              {/* Step 2: Provider details */}
              {step === 2 && (
                <section className="space-y-6" aria-labelledby="step2-heading">
                  <div className="text-center">
                    <h1 id="step2-heading" ref={stepHeadingRef} tabIndex={-1} className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                      Who should we map?
                    </h1>
                    <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
                      Coaches, clubs and studios — anyone running activities kids love.
                    </p>
                  </div>

                  <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleNext(); }}>
                    <div>
                      <label htmlFor="providerName" className="block text-sm font-medium text-ink-soft">
                        Coach, club or studio name
                      </label>
                      <input
                        id="providerName"
                        type="text"
                        required
                        placeholder="e.g. Paternoster Swim School"
                        value={data.providerName}
                        onChange={(e) => handleChange("providerName", e.target.value)}
                        className="mt-1.5 block w-full rounded-xl border border-ink/10 bg-white px-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                        autoComplete="off"
                        autoFocus
                      />
                    </div>

                    <div>
                      <label htmlFor="providerCategory" className="block text-sm font-medium text-ink-soft">
                        What they do
                      </label>
                      <select
                        id="providerCategory"
                        required
                        value={data.providerCategory}
                        onChange={(e) => handleChange("providerCategory", e.target.value)}
                        className="mt-1.5 block w-full rounded-xl border border-ink/10 bg-white px-4 py-3.5 text-[15px] text-ink focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                      >
                        <option value="">Select a category</option>
                        {categories.map((c) => (
                          <option key={c.value} value={c.value}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label htmlFor="providerLocation" className="block text-sm font-medium text-ink-soft">
                        Area or town
                      </label>
                      <div className="mt-1.5 relative">
                        <MapPin className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                        <input
                          id="providerLocation"
                          type="text"
                          required
                          placeholder="e.g. Saldanha, Vredenburg, Paternoster…"
                          value={data.providerLocation}
                          onChange={(e) => handleChange("providerLocation", e.target.value)}
                          className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                          autoComplete="off"
                        />
                      </div>
                    </div>

                    {error && (
                      <p className="text-sm text-red-500 text-center" role="alert">
                        {error}
                      </p>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleBack}
                        className="flex-1 min-h-[56px] rounded-xl border border-ink/15 bg-white px-6 py-3 text-[15px] font-semibold text-ink transition-colors hover:bg-paper-warm focus:outline-none focus:ring-2 focus:ring-ink/20"
                      >
                        <span className="flex items-center justify-center gap-2">
                          <ArrowRight className="h-5 w-5 rotate-180" aria-hidden="true" />
                          Back
                        </span>
                      </button>
                      <button
                        type="submit"
                        className="flex-1 min-h-[56px] rounded-xl bg-teal-deep-2 px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-ink focus:outline-none focus:ring-2 focus:ring-teal-deep-2 focus:ring-offset-2"
                      >
                        <span className="flex items-center justify-center gap-2">
                          Next
                          <ArrowRight className="h-5 w-5" aria-hidden="true" />
                        </span>
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {/* Step 3: Contact (optional) */}
              {step === 3 && (
                <section className="space-y-6" aria-labelledby="step3-heading">
                  <div className="text-center">
                    <h1 id="step3-heading" ref={stepHeadingRef} tabIndex={-1} className="font-display text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                      How can they be reached?
                    </h1>
                    <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
                      Optional — but it helps us draft the profile and send the claim link.
                    </p>
                  </div>

                  <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); handleSubmit(); }}>
                    <div>
                      <label htmlFor="providerEmail" className="block text-sm font-medium text-ink-soft">
                        Provider email (optional)
                      </label>
                      <div className="mt-1.5 relative">
                        <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                        <input
                          id="providerEmail"
                          type="email"
                          placeholder="coach@example.com"
                          value={data.providerEmail}
                          onChange={(e) => handleChange("providerEmail", e.target.value)}
                          className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                          autoComplete="off"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="providerPhone" className="block text-sm font-medium text-ink-soft">
                        Provider phone / WhatsApp (optional)
                      </label>
                      <div className="mt-1.5 relative">
                        <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
                        <input
                          id="providerPhone"
                          type="tel"
                          placeholder="+27 XX XXX XXXX"
                          value={data.providerPhone}
                          onChange={(e) => handleChange("providerPhone", e.target.value)}
                          className="block w-full rounded-xl border border-ink/10 bg-white pl-12 pr-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0"
                          autoComplete="off"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="notes" className="block text-sm font-medium text-ink-soft">
                        Anything else we should know? (optional)
                      </label>
                      <textarea
                        id="notes"
                        rows={3}
                        placeholder="A poster photo, social handle, schedule hint, venue detail…"
                        value={data.notes}
                        onChange={(e) => handleChange("notes", e.target.value)}
                        className="mt-1.5 block w-full rounded-xl border border-ink/10 bg-white px-4 py-3.5 text-[15px] text-ink placeholder-ink-faint focus:border-teal-deep-2 focus:outline-none focus:ring-0 resize-y"
                      />
                    </div>

                    {error && (
                      <p className="text-sm text-red-500 text-center" role="alert">
                        {error}
                      </p>
                    )}

                    <div className="flex gap-3">
                      <button
                        type="button"
                        onClick={handleBack}
                        className="flex-1 min-h-[56px] rounded-xl border border-ink/15 bg-white px-6 py-3 text-[15px] font-semibold text-ink transition-colors hover:bg-paper-warm focus:outline-none focus:ring-2 focus:ring-ink/20"
                      >
                        <span className="flex items-center justify-center gap-2">
                          <ArrowRight className="h-5 w-5 rotate-180" aria-hidden="true" />
                          Back
                        </span>
                      </button>
                      <button
                        type="submit"
                        disabled={loading}
                        className="flex-1 min-h-[56px] rounded-xl bg-ink px-6 py-3 text-[15px] font-semibold text-paper transition-colors hover:bg-teal-deep-2 focus:outline-none focus:ring-2 focus:ring-ink focus:ring-offset-2 disabled:opacity-50"
                      >
                        {loading ? (
                          <span className="flex items-center justify-center gap-2">
                            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                            Submitting…
                          </span>
                        ) : (
                          <span className="flex items-center justify-center gap-2">
                            Add to the map
                            <Plus className="h-5 w-5" aria-hidden="true" />
                          </span>
                        )}
                      </button>
                    </div>

                    <p className="text-center text-xs text-ink-faint">
                      No spam. No selling data. We only use this to map the activity and notify the provider.
                    </p>
                  </form>
                </section>
              )}
            </>
          ) : (
            /* Complete state - drafted profile card */
            <section className="space-y-6" aria-labelledby="complete-heading">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-teal/10">
                  <Plus className="h-8 w-8 text-teal-deep-2" aria-hidden="true" />
                </div>
                <h1 id="complete-heading" ref={stepHeadingRef} tabIndex={-1} className="mt-5 font-display text-[clamp(1.8rem,4vw,2.6rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                  Added to the map!
                </h1>
                <p className="mt-3 text-[16px] leading-relaxed text-ink-soft">
                  <strong>{data.providerName}</strong> is now a draft pin. Here&apos;s what happens next:
                </p>
              </div>

              {/* Draft profile card */}
              <article className="rounded-2xl border border-ink/10 bg-paper-warm p-6 shadow-sm">
                <div className="flex items-start gap-3">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-teal/10 text-teal-deep-2">
                    <Plus className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h2 className="font-display text-lg font-bold text-ink truncate">
                      {data.providerName}
                    </h2>
                    <div className="mt-1.5 flex flex-wrap items-center gap-3 text-sm text-ink-faint">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                        {data.providerLocation}
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="inline-flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2.5 py-0.5 text-[11px] font-medium text-ink-soft">
                          {categories.find((c) => c.value === data.providerCategory)?.label ?? data.providerCategory}
                        </span>
                      </span>
                    </div>
                    {data.providerEmail && (
                      <p className="mt-2 flex items-center gap-1.5 text-sm text-ink-soft">
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        {data.providerEmail}
                      </p>
                    )}
                    {data.providerPhone && (
                      <p className="mt-1 flex items-center gap-1.5 text-sm text-ink-faint">
                        <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                        {data.providerPhone}
                      </p>
                    )}
                    {data.notes && (
                      <p className="mt-2 text-sm text-ink-faint italic">
                        &ldquo;{data.notes}&rdquo;
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-col gap-3 rounded-xl border border-dashed border-ink/15 bg-paper p-4">
                  <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-gold-deep-2 flex items-center gap-1.5">
                    <span className="h-1.5 w-1.5 rounded-full bg-gold" aria-hidden="true" />
                    This is a draft profile — not yet claimed
                  </p>
                  <p className="text-sm text-ink-soft">
                    They can claim it with five questions. Once claimed, they own the profile and
                    earn points for keeping it current. You&apos;ll earn Ubuntu Rewards points when they do.
                  </p>
                </div>
              </article>

              {/* Next steps */}
              <div className="grid gap-4 sm:grid-cols-2">
                <Link
                  href="/"
                  className="flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-white p-5 text-center transition-colors hover:border-teal/30 hover:shadow-md"
                >
                  <MapPin className="h-7 w-7 text-teal-deep-2" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">See the map</p>
                    <p className="text-xs text-ink-faint">Watch the pin appear</p>
                  </div>
                </Link>
                <Link
                  href="/recommend"
                  className="flex flex-col items-center gap-3 rounded-2xl border border-ink/10 bg-white p-5 text-center transition-colors hover:border-teal/30 hover:shadow-md"
                >
                  <Plus className="h-7 w-7 text-gold" aria-hidden="true" />
                  <div>
                    <p className="font-semibold text-ink">Recommend another</p>
                    <p className="text-xs text-ink-faint">Keep the map growing</p>
                  </div>
                </Link>
              </div>

              <p className="text-center text-xs text-ink-faint">
                A confirmation email has been sent to <strong>{data.referrerEmail}</strong>. We&apos;ll
                notify you when the provider claims their profile.
              </p>
            </section>
          )}
        </div>
      </main>

      <footer className="border-t border-ink/15 bg-paper-warm px-4 py-6">
        <p className="mx-auto max-w-3xl text-center text-[10px] tracking-[0.12em] text-ink-faint">
          ILALI · a Digital Wave Tech build · Arts4Youth
        </p>
      </footer>
    </div>
  );
}