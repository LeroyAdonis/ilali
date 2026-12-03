import type { Metadata } from "next";
import Image from "next/image";
import Header from "@/components/Header";
import HeroSpotlight from "@/components/landing/HeroSpotlight";
import { HERO_IMAGES } from "@/lib/images";
import Link from "next/link";
import { ShieldCheck, Search, Users, ArrowRight } from "lucide-react";

export const metadata: Metadata = {
  title: "ILALI — Find Vetted Kids' Activities in Cape Town",
  description:
    "Find trusted, background-checked extramural activities for your children in Cape Town. Search by age, location, and price. Free to browse.",
  openGraph: {
    title: "ILALI — Find Vetted Kids' Activities in Cape Town",
    description:
      "Find vetted extramural activities your kids will love. Every provider is background-checked.",
    type: "website",
  },
};

const features = [
  {
    icon: <ShieldCheck className="h-5 w-5" />,
    iconClass: "bg-teal/10 text-teal-deep-2",
    accentBar: "bg-teal",
    title: "Every provider is vetted",
    desc: "Background-checked, ID-verified, and reviewed by real families. Child safety comes first.",
    tag: "SHIELD-CHECKED",
    tagClass: "text-teal-deep-2",
  },
  {
    icon: <Search className="h-5 w-5" />,
    iconClass: "bg-purple/10 text-purple-deep",
    accentBar: "bg-purple",
    title: "Find the right fit",
    desc: "Search by age, suburb, category, or price. Tell our AI what you need and get matched in seconds.",
    tag: "AI-MATCHED",
    tagClass: "text-purple-deep",
  },
  {
    icon: <Users className="h-5 w-5" />,
    iconClass: "bg-gold/15 text-gold-deep-2",
    accentBar: "bg-gold",
    title: "Real community reviews",
    desc: "Built with ASSITEJ SA and BASA. Read real reviews from Cape Town families, and leave your own.",
    tag: "REAL REVIEWS",
    tagClass: "text-gold-deep-2",
  },
];

const steps = [
  {
    num: "01",
    title: "Search",
    desc: "Browse activities by category, age group, location, or price range.",
    numClass: "text-teal-deep-2 border-teal/50 bg-teal/10",
  },
  {
    num: "02",
    title: "Compare",
    desc: "Read real reviews, check vetting badges, and find the perfect fit for your child.",
    numClass: "text-purple-deep border-purple/50 bg-purple/10",
  },
  {
    num: "03",
    title: "Get in touch",
    desc: "Contact the provider directly to book a trial or sign up. No middleman.",
    numClass: "text-gold-deep-2 border-gold/50 bg-gold/10",
  },
];

const plannerRows = [
  { day: "MON 14:00", name: "Swimming — Aqua Tots", meta: "Ages 4-6 · Claremont", badge: "R220/wk", badgeClass: "border-teal/40 text-teal-deep-2" },
  { day: "TUE 15:30", name: "Junior Coding Club", meta: "Ages 7-10 · Observatory", badge: "R180/wk", badgeClass: "border-teal/40 text-teal-deep-2" },
  { day: "WED 16:00", name: "Pottery — Clay Club", meta: "Ages 8-12 · Woodstock", badge: "R190/wk", badgeClass: "border-purple/40 text-purple-deep" },
  { day: "THU 16:00", name: "Football — Stars Academy", meta: "Ages 6-12 · Pinelands", badge: "R200/wk", badgeClass: "border-purple/40 text-purple-deep" },
  { day: "FRI 15:00", name: "Guitar — Sound Lab", meta: "Ages 9-14 · Sea Point", badge: "R210/wk", badgeClass: "border-teal/40 text-teal-deep-2" },
  { day: "SAT 09:00", name: "Art & Craft Studio", meta: "Ages 5-12 · Gardens", badge: "★ MATCH", badgeClass: "border-gold/50 text-gold-deep-2" },
];

const ctaStats = [
  { value: "2,341", label: "Activities mapped" },
  { value: "847", label: "Vetted providers" },
  { value: "12", label: "West Coast towns" },
  { value: "12,034", label: "Cape Town families" },
];

export default function LandingPage() {
  return (
    <>
      <Header overlay />

      <main>
        {/* ───── HERO — exactly one screen ───── */}
        <section
          className="hero mo-cs hero-enter border-b border-ink/10 bg-paper-warm"
          data-enter="rise"
          data-moment="cursor-spotlight"
          data-moment-opts='{"rest":[0.72,0.28],"radius":420}'
        >
          <picture className="layer" style={{ zIndex: 0 }}>
            <source media="(max-width: 640px)" srcSet={HERO_IMAGES.landing.mobileSrc} />
            <img
              src={HERO_IMAGES.landing.src}
              alt=""
              className="h-full w-full object-cover object-center"
            />
          </picture>

          <div className="wrap relative z-[2] py-10 sm:py-16 lg:py-20">
            <div className="grid items-center gap-10 lg:grid-cols-[1.35fr_0.65fr]">
              <div>
                <span className="inline-flex items-center gap-2.5 pb-5 font-mono text-xs uppercase tracking-[0.18em] text-teal-deep-2">
                  <span className="text-sm leading-none text-gold-deep-2">★</span> Cape Town, South Africa · Term 2
                  <span className="block h-px w-12 bg-teal/40" />
                </span>
                <h1 className="max-w-[13ch] font-display text-[clamp(2.2rem,5.4vw,5rem)] font-extrabold leading-[0.99] tracking-[-0.02em] text-ink">
                  Find activities your <span className="text-gold-deep-2">kids</span> will <span className="text-teal-deep">love</span>
                </h1>
                <p className="mt-6 max-w-[52ch] text-[17px] leading-relaxed text-ink-soft">
                  Cape Town&apos;s trusted place to find <strong className="font-semibold text-ink">safe, vetted</strong> extramural
                  activities for your kids. Every provider is background-checked, every review is from a
                  <strong className="font-semibold text-ink"> real family</strong>, and you can search by age, suburb, or price.
                </p>
                <div className="mt-8 flex flex-col items-stretch gap-3.5 sm:flex-row sm:flex-wrap sm:items-center">
                  <Link
                    href="/home"
                    className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gold px-9 py-4 text-[15px] font-semibold text-[#3A2402] shadow-[0_4px_0_rgba(224,143,16,0.28)] transition-transform hover:bg-[#FFB84D] active:translate-y-px"
                  >
                    Browse Activities
                    <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.5} />
                  </Link>
                  <Link
                    href="/for-providers"
                    className="inline-flex items-center justify-center rounded-[10px] border border-ink/15 px-9 py-4 text-[15px] font-semibold text-ink transition-colors hover:border-teal hover:bg-teal/5 hover:text-teal-deep-2"
                  >
                    I&apos;m a provider
                  </Link>
                </div>
                <p className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-2 text-xs text-ink-faint">
                  <span className="text-[13px] text-teal-deep-2">✓</span> Free to browse and search
                  <span className="text-ink/15">·</span>
                  <span className="text-[13px] text-teal-deep-2">✓</span> Every provider is background-checked
                  <span className="text-ink/15">·</span>
                  <span className="text-[13px] text-teal-deep-2">✓</span> Cape Town owned and run
                </p>
              </div>

              {/* Vetted stamp — signature mark, set straight */}
              <div className="hidden items-start justify-center pt-1 sm:flex" aria-hidden="true">
                <div className="relative flex h-[136px] w-[136px] flex-col items-center justify-center rounded-full border-2 border-gold bg-paper/90 shadow-[0_12px_40px_rgba(16,49,46,0.12)] backdrop-blur-sm">
                  <span className="absolute inset-1.5 rounded-full border border-dashed border-teal/55" />
                  <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-teal-deep-2">Vetted</span>
                  <span className="font-display text-[24px] font-extrabold text-gold-deep-2">★ ✓</span>
                  <span className="text-[9px] text-purple-deep">every provider</span>
                </div>
              </div>
            </div>
          </div>
          <HeroSpotlight />
        </section>

        {/* ───── 1 · WHY FAMILIES CHOOSE ILALI ───── */}
        <section
          className="section border-b border-ink/10 bg-paper"
          aria-labelledby="why-title"
          style={{ "--h": "1", "--padt": "128px", "--padb": "128px" } as React.CSSProperties}
        >
          <div className="wrap">
            <div className="max-w-[720px]">
              <span className="inline-flex items-center gap-2.5 pb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-teal-deep-2">
                <span className="h-1.5 w-1.5 rounded-full bg-teal" /> Why families choose ILALI
              </span>
              <h2 id="why-title" className="font-display text-[clamp(2.1rem,4.2vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                Everything you need to find the right activity
              </h2>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink-soft">
                No more scrolling through Facebook groups or asking around. Everything&apos;s in one place, vetted and verified.
              </p>
            </div>

            <div className="mt-8 grid gap-5 md:grid-cols-3">
              {features.map((f) => (
                <div
                  key={f.title}
                  className="relative overflow-hidden rounded-2xl border border-ink/10 bg-white p-6 transition-transform hover:-translate-y-0.5 hover:border-teal/40 hover:shadow-[0_16px_40px_rgba(16,49,46,0.08)]"
                >
                  <span className={`absolute left-0 top-0 h-full w-1 ${f.accentBar}`} aria-hidden="true" />
                  <span className={`mb-4 inline-flex h-[44px] w-[44px] items-center justify-center rounded-xl ${f.iconClass}`}>
                    {f.icon}
                  </span>
                  <h3 className="mb-2 font-display text-[20px] font-bold text-ink">{f.title}</h3>
                  <p className="text-[14px] leading-relaxed text-ink-soft">{f.desc}</p>
                  <span className={`mt-3 inline-block font-mono text-[10px] uppercase tracking-[0.18em] ${f.tagClass}`}>
                    {f.tag}
                  </span>
                </div>
              ))}
            </div>

            <div className="mt-8 flex flex-col gap-5 rounded-2xl border border-ink/10 bg-paper-warm px-6 py-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-teal-deep-2" aria-hidden="true" />
                <div>
                  <p className="text-[14px] font-bold text-ink">Every provider is background-checked</p>
                  <p className="mt-0.5 text-[12px] text-ink-soft">Police clearance verified · ID confirmed · Ongoing review</p>
                </div>
              </div>
              <div className="flex items-center gap-7">
                <img src="/images/assitej/assitej-sa-logo.png" alt="ASSITEJ South Africa" className="h-9 w-auto object-contain opacity-100" />
                <img src="/images/basa/basa-logo.png" alt="Business and Arts South Africa" className="h-6 w-auto object-contain opacity-100" />
                <Link href="/safeguarding" className="whitespace-nowrap text-xs font-semibold text-teal-deep-2 hover:text-teal">
                  Learn more →
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ───── 2 · THE MOMENT — one term on one page ───── */}
        <section
          className="section border-b border-ink/10 bg-paper-warm"
          aria-labelledby="moment-title"
          style={{ "--h": "1", "--padt": "128px", "--padb": "128px" } as React.CSSProperties}
        >
          <div
            className="layer"
            aria-hidden="true"
            style={{
              background: "radial-gradient(ellipse 55% 45% at 50% 0%, var(--color-teal) 0%, transparent 62%)",
              opacity: 0.07,
            }}
          />
          <div className="wrap">
            <div className="grid items-center gap-10 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <span className="inline-flex items-center gap-2.5 pb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-gold-deep-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" /> The whole term, settled
                </span>
                <h2 id="moment-title" className="font-display text-[clamp(2.1rem,4.2vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                  One term. Every Tuesday accounted for.
                </h2>
                <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft">
                  This is the moment it clicks: the week is planned, the drive is sane, and nothing clashes.
                  Same map, same reviews, one household calendar.
                </p>
                <Link href="/home" className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-teal-deep-2 hover:text-teal">
                  Build my term planner →
                </Link>
              </div>

              <div className="overflow-hidden rounded-2xl border border-gold/35 bg-white shadow-[0_24px_60px_rgba(16,49,46,0.10)]">
                <div className="flex items-center justify-between border-b border-gold/25 bg-gradient-to-b from-gold/5 to-gold/2 px-5 py-4">
                  <span className="font-display text-[15px] font-bold text-ink">TERM 2 · WEEK 6</span>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold-deep-2">CPT · SOUTH</span>
                </div>
                {plannerRows.map((row) => (
                  <div
                    key={row.day}
                    className="grid grid-cols-[76px_1fr] items-center gap-x-4 gap-y-1 border-b border-ink/10 px-5 py-[18px] last:border-b-0 sm:grid-cols-[76px_1fr_auto]"
                  >
                    <span className="font-mono text-xs text-gold-deep-2">{row.day}</span>
                    <div>
                      <div className="text-[15px] font-semibold text-ink">{row.name}</div>
                      <div className="mt-0.5 text-xs text-ink-soft">{row.meta}</div>
                    </div>
                    <span className={`col-[2] mt-1 justify-self-start whitespace-nowrap rounded-full border px-2.5 py-1 text-[10px] sm:col-auto sm:mt-0 ${row.badgeClass}`}>
                      {row.badge}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ───── 3 · HOW ILALI WORKS ───── */}
        <section
          className="section border-b border-ink/10 bg-paper"
          aria-labelledby="how-title"
          style={{ "--h": "1", "--padt": "128px", "--padb": "128px" } as React.CSSProperties}
        >
          <div className="wrap">
            <div className="grid items-center gap-12 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <span className="inline-flex items-center gap-2.5 pb-3 font-mono text-[11px] uppercase tracking-[0.18em] text-teal-deep-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-purple" /> Three simple steps
                </span>
                <h2 id="how-title" className="font-display text-[clamp(2.1rem,4.2vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                  How ILALI works
                </h2>
                <p className="mb-7 mt-3 max-w-[52ch] text-[16px] leading-relaxed text-ink-soft">
                  From sideline to schedule in three touches — find it, compare it, contact the provider.
                </p>
                <div className="flex flex-col gap-6">
                  {steps.map((step) => (
                    <div key={step.num} className="flex gap-5">
                      <span className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border font-mono text-[13px] ${step.numClass}`}>
                        {step.num}
                      </span>
                      <div>
                        <h3 className="mb-1.5 font-display text-[19px] font-bold text-ink">{step.title}</h3>
                        <p className="text-[14.5px] leading-relaxed text-ink-soft">{step.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <Link href="/how-it-works" className="mt-7 inline-flex items-center gap-2 text-[13px] font-semibold text-teal-deep-2 hover:text-teal">
                  Learn more about how ILALI works →
                </Link>
                <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2 border-t border-ink/10 pt-5">
                  {["Free to browse", "No credit card", "Direct contact with providers"].map((item) => (
                    <span key={item} className="flex items-center gap-2 text-[13px] text-ink-soft">
                      <span className="text-teal-deep-2">✓</span>
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="relative">
                <Image
                  src="/images/hero/art-studio.jpg"
                  alt="Children painting at an art studio"
                  width={560}
                  height={420}
                  className="aspect-[4/3] w-full rounded-2xl border border-ink/10 object-cover saturate-[1.05]"
                />
                <div className="absolute -bottom-5 left-5 rounded-xl border border-ink/10 bg-white px-4 py-3 shadow-[0_16px_40px_rgba(16,49,46,0.12)]">
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">This week</p>
                  <p className="mt-0.5 font-display text-[17px] font-bold text-ink">3 activities · 1 suburb</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ───── 4 · PROVIDER ───── */}
        <section
          className="section border-b border-ink/10 bg-paper-warm"
          aria-labelledby="provider-title"
          style={{ "--h": "1", "--padt": "128px", "--padb": "128px" } as React.CSSProperties}
        >
          <div className="wrap">
            <div className="max-w-[640px]">
              <h2 id="provider-title" className="font-display text-[clamp(2.1rem,4.2vw,3.2rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                Are you a <span className="text-gold-deep-2">provider?</span>
              </h2>
              <p className="mt-4 text-[16px] leading-relaxed text-ink-soft">
                List your activities and reach Cape Town families who are actively searching.
                Describe your activity and we&apos;ll build your listing for you — no website needed.
              </p>
            </div>

            <div className="mt-8 grid items-center gap-8 rounded-3xl border border-teal/30 bg-white p-7 sm:p-9 lg:grid-cols-[1.4fr_1fr]">
              <div>
                <ul className="flex flex-col gap-3.5">
                  {[
                    "A listing page families can find, with your photos and times",
                    "Real reviews from verified parents — no anonymous ratings",
                    "One dashboard for enquiries, trials, and term bookings",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-3 text-[15px] leading-relaxed text-ink">
                      <span className="mt-0.5 text-teal-deep-2">✓</span>
                      {line}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap gap-3.5">
                  <Link
                    href="/for-providers"
                    className="inline-flex items-center rounded-[10px] bg-gold px-7 py-4 text-sm font-semibold text-[#3A2402] shadow-[0_4px_0_rgba(224,143,16,0.28)] transition-colors hover:bg-[#FFB84D]"
                  >
                    Learn about listing →
                  </Link>
                  <Link
                    href="/providers/signup"
                    className="inline-flex items-center rounded-[10px] border border-ink/15 px-7 py-4 text-sm font-semibold text-ink transition-colors hover:border-teal hover:text-teal-deep-2"
                  >
                    List your activity
                  </Link>
                </div>
              </div>
              <Image
                src="/images/hero/art-studio.jpg"
                alt="Children painting at an art studio"
                width={400}
                height={300}
                className="aspect-[4/3] w-full rounded-2xl border border-ink/10 object-cover"
              />
            </div>
          </div>
        </section>

        {/* ───── 5 · FINAL CTA ───── */}
        <section
          className="section border-b border-ink/10 bg-paper"
          aria-labelledby="cta-title"
          style={{ "--h": "1", "--padt": "128px", "--padb": "128px" } as React.CSSProperties}
        >
          <div className="wrap">
            <div className="max-w-[720px]">
              <h2 id="cta-title" className="font-display text-[clamp(2.3rem,4.6vw,3.6rem)] font-extrabold leading-[1.04] tracking-[-0.02em] text-ink">
                Ready to find your child&apos;s next <span className="text-gold-deep-2">adventure?</span>
              </h2>
              <p className="mt-4 max-w-[56ch] text-[16px] leading-relaxed text-ink-soft">
                Browse vetted activities, read real reviews, and find the perfect match for your child — all in one place.
              </p>
              <div className="mt-8 flex flex-col items-stretch gap-3.5 sm:flex-row sm:items-center">
                <Link
                  href="/home"
                  className="inline-flex items-center justify-center gap-2 rounded-[10px] bg-gold px-9 py-4 text-[15px] font-semibold text-[#3A2402] shadow-[0_4px_0_rgba(224,143,16,0.28)] transition-colors hover:bg-[#FFB84D]"
                >
                  Browse Activities
                  <ArrowRight className="h-[18px] w-[18px]" strokeWidth={2.5} />
                </Link>
                <Link
                  href="/auth/signup"
                  className="inline-flex items-center justify-center rounded-[10px] border border-ink/15 px-9 py-4 text-[15px] font-semibold text-ink transition-colors hover:border-teal hover:text-teal-deep-2"
                >
                  Create Free Account
                </Link>
              </div>
            </div>

            <div className="mt-10 grid gap-6 border-t border-ink/10 pt-8 sm:grid-cols-2 lg:grid-cols-4">
              {ctaStats.map((stat) => (
                <div key={stat.label}>
                  <p className="font-display text-[clamp(1.8rem,3vw,2.4rem)] font-extrabold leading-none text-ink">{stat.value}</p>
                  <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      {/* ───── FOOTER — a closing screen ───── */}
      <footer className="closing border-t border-ink/10 bg-paper-warm">
        <div className="wrap">
          <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
            <div>
              <div className="flex items-center gap-2.5">
                <img src="/images/brand/ilali-logo-76-t.png" alt="ILALI" width={44} height={44} className="h-11 w-11" />
                <span className="font-display text-[20px] font-extrabold text-ink">ILALI</span>
              </div>
              <p className="mt-4 max-w-[34ch] text-[14px] leading-relaxed text-ink-soft">
                Cape Town&apos;s community map of vetted kids&apos; activities. Built with parents, for parents.
              </p>
              <p className="mt-5 font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">
                Proudly South African
              </p>
            </div>

            {[
              {
                title: "For parents",
                links: [
                  { label: "Browse activities", href: "/home" },
                  { label: "The map", href: "/map" },
                  { label: "Term planner", href: "/home" },
                  { label: "Safeguarding", href: "/safeguarding" },
                ],
              },
              {
                title: "For providers",
                links: [
                  { label: "Why list with us", href: "/for-providers" },
                  { label: "Create a listing", href: "/providers/signup" },
                  { label: "Provider portal", href: "/provider" },
                  { label: "How it works", href: "/how-it-works" },
                ],
              },
              {
                title: "Company",
                links: [
                  { label: "About ILALI", href: "/about" },
                  { label: "Contact", href: "/contact" },
                  { label: "Privacy", href: "/privacy" },
                  { label: "Terms", href: "/terms" },
                ],
              },
            ].map((col) => (
              <div key={col.title}>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">{col.title}</p>
                <ul className="mt-4 flex flex-col gap-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link href={link.href} className="text-[14px] text-ink-soft transition-colors hover:text-teal-deep-2">
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-10 flex flex-col gap-3 border-t border-ink/10 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs text-ink-faint">&copy; {new Date().getFullYear()} Arts4Youth · ILALI is a Digital Wave Tech build</p>
            <p className="text-xs text-ink-faint">Cape Town · South Africa</p>
          </div>
        </div>
      </footer>
    </>
  );
}
