import Link from "next/link";
import { Heart, Share2, Gift, ArrowRight } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Icon from "@/components/Icon";
import ReferralForm from "./form";

export const metadata = {
  title: "Refer a Provider — ILALI",
};

export default function ReferPage() {
  const steps = [
    {
      icon: Heart,
      title: "1. Think of a provider",
      desc: "Know a kids' activity provider who deserves more families? A soccer coach, art teacher, music instructor, holiday programme — anyone running extramurals in Cape Town.",
    },
    {
      icon: Share2,
      title: "2. Send us their details",
      desc: "Fill in the form with their name and contact info. We&apos;ll reach out, guide them through listing, and handle the tech side.",
    },
    {
      icon: Gift,
      title: "3. Earn rewards",
      desc: "When your referred provider lists their first activity, you earn Ubuntu Rewards points — redeemable for discounts and perks.",
    },
  ];

  return (
    <div className="flex min-h-screen flex-col">
      <Header />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-paper-warm px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full bg-sunset-100 mb-6">
              <Heart className="h-8 w-8 text-sunset-600" />
            </div>
            <h1 className="font-display text-3xl font-extrabold text-ink sm:text-4xl lg:text-5xl">
              Refer a Provider
            </h1>
            <p className="mt-4 text-base leading-relaxed text-ink-soft sm:text-lg">
              Know a coach, tutor, or studio owner who should be on ILALI? Refer them and earn{" "}
              <strong className="text-ink">Ubuntu Rewards</strong> when they list their first activity.
            </p>
          </div>
        </section>

        {/* How it works */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-center font-display text-2xl font-bold text-ink sm:text-3xl">
              How it works
            </h2>
            <div className="mt-10 grid gap-8 sm:grid-cols-3">
              {steps.map((s) => (
                <div key={s.title} className="text-center">
                  <div className="mx-auto inline-flex h-14 w-14 items-center justify-center rounded-full bg-sunset-100 text-sunset-600 mb-4">
                    <s.icon className="h-7 w-7" />
                  </div>
                  <h3 className="font-display text-base font-bold text-ink">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-ink-soft">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Rewards */}
        <section className="bg-paper-warm py-16 sm:py-20">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="rounded-2xl bg-white border border-ink/10 p-8 sm:p-12 shadow-sm">
              <div className="flex items-center gap-3 mb-4">
                <Gift className="h-6 w-6 text-sunset-500" />
                <h2 className="font-display text-xl font-bold text-ink sm:text-2xl">
                  Ubuntu Rewards
                </h2>
              </div>
              <p className="text-sm leading-relaxed text-ink-soft mb-6">
                Every time someone you refer lists their first activity, you earn
                Ubuntu Rewards points. Accumulate points and redeem them for:
              </p>
              <div className="grid gap-3 sm:grid-cols-3">
                {[
                  { label: "Activity discounts", icon: "gift" },
                  { label: "Free activity sessions", icon: "flag" },
                  { label: "Exclusive ILALI merch", icon: "heart" },
                  { label: "Featured listing badge", icon: "star" },
                  { label: "Priority support access", icon: "chat" },
                  { label: "Community recognition", icon: "trophy" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center gap-2 text-sm text-ink-soft">
                    <Icon name={item.icon} className="size-4 text-sunset-600" />
                    {item.label}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* Referral Form */}
        <section className="py-16 sm:py-20">
          <div className="mx-auto max-w-lg px-4 sm:px-6 lg:px-8">
            <h2 className="text-center font-display text-2xl font-bold text-ink sm:text-3xl">
              Refer a provider
            </h2>
            <p className="mt-2 text-center text-sm text-ink-faint">
              Fill in your details and the provider&apos;s information below.
            </p>
            <ReferralForm />

            <div className="mt-8 rounded-xl border border-ink/10 bg-paper-warm p-4 text-center">
              <p className="text-xs text-ink-faint">
                Already a provider?{" "}
                <Link href="/providers/signup" className="text-ilali-600 font-semibold hover:underline">
                  List your activity
                </Link>
              </p>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
