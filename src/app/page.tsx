import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import Header from "@/components/Header";
import { ArrowRight, MapPin, Plus, Check } from "lucide-react";

export const metadata: Metadata = {
  title: "ILALI — The map of everything your kids could do",
  description:
    "ILALI is a community-built map of extramural activities on the West Coast. Recommend what you know, we draft the profile, the coach, club or studio claims it, and the whole community keeps it true.",
  openGraph: {
    title: "ILALI — The map of everything your kids could do",
    description:
      "A map of kids' activities drawn by the people who live there. Recommend a coach, club or studio, claim a profile, keep it true.",
    type: "website",
  },
};

/* ─── The pilot: twelve towns, Saldanha to the Cederberg ─────────────────── */
const towns: { name: string; x: number; y: number; live?: boolean; note?: string }[] = [
  { name: "Saldanha", x: 17, y: 29, live: true, note: "nets up on Saturdays" },
  { name: "Vredenburg", x: 27, y: 22, live: true },
  { name: "St Helena Bay", x: 13, y: 41 },
  { name: "Paternoster", x: 19, y: 49, live: true },
  { name: "Langebaan", x: 31, y: 37, live: true, note: "parking behind the hall" },
  { name: "Hopefield", x: 42, y: 28 },
  { name: "Darling", x: 46, y: 46, note: "entrance on the side street" },
  { name: "Yzerfontein", x: 25, y: 63 },
  { name: "Malmesbury", x: 60, y: 42 },
  { name: "Moorreesburg", x: 57, y: 59 },
  { name: "Clanwilliam", x: 75, y: 25 },
  { name: "Cederberg", x: 82, y: 39 },
];

/* Places nobody has mapped yet — the invitation, drawn as a hollow pin */
const gaps: { x: number; y: number; note: string }[] = [
  { x: 37, y: 14, note: "no one has mapped this yet" },
  { x: 66, y: 52, note: "no one has mapped this yet" },
  { x: 88, y: 63, note: "no one has mapped this yet" },
];

const steps = [
  {
    n: "01",
    title: "Recommend",
    body: "Name someone good: a coach, a hall, a club. One photo or a poster is enough. No form, no account.",
    eg: "Three parents name the swim school",
  },
  {
    n: "02",
    title: "We draft it",
    body: "The profile is built from what you sent and goes onto the map before the coach, club or studio has filled in anything.",
    eg: "A pin appears from one poster photo",
  },
  {
    n: "03",
    title: "They claim it",
    body: "Five questions and the page is theirs. Everything after that is optional, and it earns points.",
    eg: "The coach answers five questions",
  },
  {
    n: "04",
    title: "Everyone keeps it true",
    body: "A coach moves schools, a hall changes its entrance. Anyone can correct it, and the map stays honest.",
    eg: "A parent fixes the entrance note",
  },
];

const stale = [
  {
    n: "01",
    title: "Nobody is paid to keep it true",
    body: "A listing goes up once. The coach changes schools, the hall closes, and the page stays wrong for years.",
  },
  {
    n: "02",
    title: "Advertising decides what you see",
    body: "Paid placement is the business model, so the best option and the promoted option are rarely the same one.",
  },
  {
    n: "03",
    title: "You never come back",
    body: "There is no reason to return once you have found what you needed, so nothing on the page ever improves.",
  },
];

const rewards = [
  {
    title: "Points",
    body: "Every profile you add, correct or complete earns Ubuntu Rewards points. It is the same currency across ILALI.",
  },
  {
    title: "Badges",
    body: "Status for the people a town relies on: first mapper, ten referrals, the one who fixes what has gone stale.",
  },
  {
    title: "The draw",
    body: "During a town's mapping week every contribution goes into the pilot draw. The West Coast campaign opens with a local mall voucher.",
  },
];

export default function LandingPage() {
  return (
    <>
      <Header overlay />

      <main>
        {/* ─────────────── 1 · THE MAP ─────────────── */}
        <section className="hero hero-enter border-b border-ink/10 bg-paper-warm" data-enter="rise">
          <div className="wrap grid items-center gap-10 py-10 sm:py-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-14">
            <div>
              <p className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-teal-deep-2">
                <span className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-teal/[0.07] px-2.5 py-1">
                  <span className="h-1.5 w-1.5 rounded-full bg-teal" />
                  Pilot · West Coast · Dec 2026
                </span>
                <span className="text-ink-faint">Built with ASSITEJ</span>
              </p>

              <h1 className="mt-5 max-w-[16ch] font-display text-[clamp(2.1rem,4.4vw,3.9rem)] font-extrabold leading-[1.02] tracking-[-0.03em] text-ink">
                A map of everything your kids could do.
                <span className="mt-1 block text-teal-deep-2">Drawn by the people who live there.</span>
              </h1>

              <p className="mt-5 max-w-[46ch] text-[16.5px] leading-relaxed text-ink-soft">
                ILALI is not another directory. You recommend what you know, we draft the profile, the coach, club or studio
                claims it. After that, the whole town keeps it true. Every pin makes the map worth more.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/recommend"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-teal-deep-2 px-6 text-[15px] font-semibold text-paper transition-colors hover:bg-ink"
                >
                  <Plus className="h-4 w-4" aria-hidden="true" />
                  Recommend a coach, club or studio
                </Link>
                <Link
                  href="/map"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl border border-ink/15 px-6 text-[15px] font-semibold text-ink transition-colors hover:border-ink/35"
                >
                  <MapPin className="h-4 w-4" aria-hidden="true" />
                  See the map
                </Link>
              </div>

              <p className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12.5px] text-ink-faint">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal-deep-2" aria-hidden="true" /> Free to recommend
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal-deep-2" aria-hidden="true" /> No account needed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Check className="h-3.5 w-3.5 text-teal-deep-2" aria-hidden="true" /> Recommended by locals
                </span>
              </p>

              {/* The hero photograph — under the headline, so it never collides with the overlay nav */}
              <figure className="relative mt-7 aspect-[24/9] w-full overflow-hidden rounded-2xl border border-ink/15">
                <Image
                  src="/images/hero/hero-landing-desktop.webp"
                  alt="Four kids chasing a football across a grass field below Table Mountain at golden hour"
                  fill
                  priority
                  sizes="(max-width: 1024px) 100vw, 624px"
                  className="object-cover"
                />
              </figure>
            </div>

            <div className="flex flex-col gap-4">
              {/* The map is the hero image */}
              <figure className="map-sheet rounded-2xl border border-ink/15 p-3 sm:p-4">
              <div className="relative aspect-[4/5] w-full sm:aspect-square">
                <div className="absolute inset-y-0 left-0 w-[13%] bg-teal/[0.10]" aria-hidden="true" />

                <svg
                  className="absolute inset-0 h-full w-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                  aria-hidden="true"
                >
                  <path
                    d="M13 0 C10 8 15 15 12 23 C9 31 14 38 12 46 C10 55 15 62 13 70 C11 78 15 86 13 100"
                    fill="none"
                    stroke="var(--color-ink)"
                    strokeOpacity="0.5"
                    strokeWidth="0.5"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M46 0 C45 20 48 42 47 62 C46 80 49 90 48 100"
                    fill="none"
                    stroke="var(--color-ink)"
                    strokeOpacity="0.10"
                    strokeWidth="0.4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M0 66 C20 64 45 68 70 66 C85 65 95 67 100 66"
                    fill="none"
                    stroke="var(--color-ink)"
                    strokeOpacity="0.10"
                    strokeWidth="0.4"
                    vectorEffect="non-scaling-stroke"
                  />
                  <path
                    d="M0 24 C20 26 44 22 66 25 C82 27 92 24 100 26"
                    fill="none"
                    stroke="var(--color-ink)"
                    strokeOpacity="0.08"
                    strokeWidth="0.4"
                    vectorEffect="non-scaling-stroke"
                  />
                </svg>

                {towns.map((t, i) => (
                  <span
                    key={t.name}
                    className="pin-drop absolute"
                    style={{ left: `${t.x}%`, top: `${t.y}%`, animationDelay: `${120 + i * 55}ms` }}
                  >
                    <span className="relative flex items-center">
                      <span
                        className={`relative z-10 h-[9px] w-[9px] rounded-full ring-2 ${
                          t.live ? "bg-ink ring-gold" : "bg-paper-warm ring-ink/35"
                        }`}
                      />
                      <span className="ml-2 hidden whitespace-nowrap font-mono text-[9px] uppercase tracking-[0.06em] text-ink-soft sm:inline">
                        {t.name}
                      </span>
                      {t.note && (
                        <span className="absolute left-[14px] top-[11px] hidden whitespace-nowrap font-mono text-[8px] italic tracking-[0.02em] text-ink-faint lg:inline">
                          {t.note}
                        </span>
                      )}
                    </span>
                  </span>
                ))}

                {gaps.map((g, i) => (
                  <span
                    key={`${g.x}-${g.y}`}
                    className="pin-drop absolute flex items-center"
                    style={{ left: `${g.x}%`, top: `${g.y}%`, animationDelay: `${700 + i * 90}ms` }}
                  >
                    <span className="h-[9px] w-[9px] rounded-full border border-dashed border-ink/45 bg-paper" />
                    <span className="ml-2 hidden whitespace-nowrap font-mono text-[8.5px] italic text-ink-faint lg:inline">
                      {g.note}
                    </span>
                  </span>
                ))}

                {/* Survey furniture: makes the panel read as a map, not a graphic */}
                <span className="absolute right-1.5 top-1.5 flex flex-col items-center gap-0.5 font-mono text-[8px] uppercase tracking-[0.14em] text-ink-faint">
                  <svg viewBox="0 0 10 14" className="h-3.5 w-2.5" aria-hidden="true">
                    <path d="M5 0 L9 9 L5 7.2 L1 9 Z" fill="var(--color-ink)" fillOpacity="0.55" />
                  </svg>
                  N
                </span>
                <span className="absolute bottom-1.5 left-[15%] font-mono text-[8px] uppercase tracking-[0.1em] text-ink-faint">
                  <span className="mb-1 block h-2 w-[52px] border-x border-b border-ink/45" />
                  0 &nbsp; 10 km
                </span>
              </div>

              <figcaption className="mt-3 flex items-center justify-between border-t border-ink/10 pt-2.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-faint">
                <span>West Coast · 12 towns</span>
                <span className="inline-flex items-center gap-3">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-[7px] w-[7px] rounded-full border border-dashed border-ink/50" />
                    Waiting
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-[7px] w-[7px] rounded-full bg-ink ring-2 ring-gold" />
                    Mapping now
                  </span>
                </span>
              </figcaption>
            </figure>
            </div>
          </div>
        </section>

        {/* ─────────────── 2 · WHY DIRECTORIES DIE ─────────────── */}
        <section className="section border-b border-ink/10 bg-paper">
          <div className="wrap">
            <div className="max-w-[54ch]">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal-deep-2">The problem</p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink">
                Every directory you have used has quietly gone stale.
              </h2>
            </div>

            <div className="mt-9 grid gap-px overflow-hidden rounded-2xl border border-ink/10 bg-ink/10 sm:grid-cols-3">
              {stale.map((s) => (
                <div key={s.n} className="bg-paper p-6">
                  <p className="font-mono text-[10px] tracking-[0.16em] text-gold-deep-2">{s.n}</p>
                  <h3 className="mt-3 text-[16px] font-bold leading-snug text-ink">{s.title}</h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{s.body}</p>
                </div>
              ))}
            </div>

            <p className="mt-8 max-w-[62ch] text-[16.5px] leading-relaxed text-ink">
              So we built the opposite. The map is only as good as the people keeping it, so keeping it has to be worth something.
            </p>
          </div>
        </section>

        {/* ─────────────── 3 · THE LOOP ─────────────── */}
        <section className="section border-b border-ink/10 bg-paper-warm">
          <div className="wrap">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-[52ch]">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal-deep-2">How it works</p>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink">
                  Four steps. The first one takes a minute.
                </h2>
              </div>
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-ink-faint">
                Referral → draft → claim → maintain
              </p>
            </div>

            <figure className="relative mt-8 aspect-[16/7] w-full overflow-hidden rounded-2xl border border-ink/10 sm:aspect-[21/8]">
              <Image
                src="/images/hero/hero-how-it-works-desktop.webp"
                alt="Two young girls laughing as they build a colourful block tower at an outdoor table"
                fill
                sizes="(max-width: 1024px) 100vw, 1152px"
                className="object-cover"
              />
            </figure>

            <div className="mt-9 overflow-hidden rounded-2xl border border-ink/12 bg-paper">
              <p className="hidden border-b border-ink/10 bg-paper-warm/60 px-5 py-2.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-ink-faint sm:block">
                One real profile, all the way round: Paternoster Swim School
              </p>
              <ol className="grid divide-y divide-ink/10 lg:grid-cols-4 lg:divide-x lg:divide-y-0">
                {steps.map((s) => (
                  <li key={s.n} className="flex flex-col p-5">
                    <span className="font-mono text-[11px] tracking-[0.16em] text-gold-deep-2">{s.n}</span>
                    <h3 className="mt-2.5 text-[17px] font-bold leading-tight text-ink">{s.title}</h3>
                    <p className="mt-2 text-[13.5px] leading-relaxed text-ink-soft">{s.body}</p>
                    <p className="mt-auto flex items-start gap-1.5 border-t border-dashed border-ink/15 pt-2.5 text-[11px] leading-snug text-teal-deep-2">
                      <span aria-hidden="true">→</span>
                      {s.eg}
                    </p>
                  </li>
                ))}
              </ol>
              <p className="flex items-center gap-3 border-t-2 border-dashed border-teal/35 bg-teal/[0.07] px-5 py-3.5">
                <span
                  aria-hidden="true"
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-teal text-paper"
                >
                  ↺
                </span>
                <span className="text-[13px] leading-snug text-ink">
                  Then it starts again. The next person you recommend becomes pin two, and the map grows a family at a time.
                </span>
              </p>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3 rounded-2xl border border-teal/25 bg-teal/[0.06] px-5 py-4">
              <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal text-paper">
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </span>
              <p className="text-[14px] leading-relaxed text-ink">
                <strong className="font-semibold">The first time you visit, you add something.</strong> The first visit is the price of entry. The rest of ILALI opens up after that.
              </p>
            </div>
          </div>
        </section>

        {/* ─────────────── 4 · THE PILOT ─────────────── */}
        <section className="section border-b border-ink/10 bg-paper">
          <div className="wrap">
            <figure className="relative mb-10 aspect-[16/7] w-full overflow-hidden rounded-2xl border border-ink/10 sm:aspect-[21/8]">
              <Image
                src="/images/hero/hero-locations-desktop.webp"
                alt="A guide points out the coastline to two children on a mountain path above the sea"
                fill
                sizes="(max-width: 1024px) 100vw, 1152px"
                className="object-cover"
              />
            </figure>

            <div className="grid gap-10 lg:grid-cols-[0.92fr_1.08fr] lg:items-center">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal-deep-2">The pilot</p>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink">
                  The West Coast first, with ASSITEJ.
                </h2>
                <p className="mt-4 max-w-[44ch] text-[15.5px] leading-relaxed text-ink-soft">
                  Arts and culture across twelve towns, from Saldanha up to the Cederberg. Llewelyn&apos;s network
                  opens the door and the community does the mapping, one week per town.
                </p>

                <dl className="mt-7 grid grid-cols-3 gap-4 border-t border-ink/10 pt-5">
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">Pilot target</dt>
                    <dd className="mt-1 font-display text-[26px] font-extrabold leading-none text-ink">300</dd>
                    <dd className="mt-1 text-[11.5px] text-ink-soft">coaches, clubs & studios mapped</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">Towns</dt>
                    <dd className="mt-1 font-display text-[26px] font-extrabold leading-none text-ink">12</dd>
                    <dd className="mt-1 text-[11.5px] text-ink-soft">Saldanha → Cederberg</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[9px] uppercase tracking-[0.12em] text-ink-faint">Opens</dt>
                    <dd className="mt-1 font-display text-[26px] font-extrabold leading-none text-ink">Dec</dd>
                    <dd className="mt-1 text-[11.5px] text-ink-soft">for the holidays</dd>
                  </div>
                </dl>
                <p className="mt-3 text-[11px] text-ink-faint">
                  Pilot targets, not results. The real numbers go up as they land.
                </p>
              </div>

              <div className="rounded-2xl border border-ink/10 bg-paper-warm p-4 sm:p-6">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-faint">
                  Coverage · this week
                </p>
                <ul className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 sm:grid-cols-3">
                  {towns.map((t) => (
                    <li key={t.name} className="flex items-center gap-2">
                      <span
                        className={`h-[7px] w-[7px] shrink-0 rounded-full ${
                          t.live ? "bg-teal ring-2 ring-gold" : "bg-ink/20"
                        }`}
                      />
                      <span className={`text-[12.5px] ${t.live ? "font-semibold text-ink" : "text-ink-soft"}`}>
                        {t.name}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-5 flex flex-wrap items-center gap-4 border-t border-ink/10 pt-3 font-mono text-[9px] uppercase tracking-[0.1em] text-ink-faint">
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-[7px] w-[7px] rounded-full bg-teal ring-2 ring-gold" /> Mapping now
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span className="h-[7px] w-[7px] rounded-full bg-ink/20" /> Opens next
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────── 5 · WHY PEOPLE DO IT ─────────────── */}
        <section className="section border-b border-ink/10 bg-paper-warm">
          <div className="wrap">
            <div className="grid gap-10 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
              <div className="max-w-[46ch]">
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal-deep-2">Why people do it</p>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-ink">
                  Contributing should feel like it counts.
                </h2>
                <p className="mt-4 text-[15.5px] leading-relaxed text-ink-soft">
                  Not a leaderboard. Not points for the sake of it. A record of who keeps this town&apos;s map
                  honest, with something back for the time.
                </p>

                <div className="mt-6 max-w-sm rounded-xl border border-ink/15 bg-paper p-4 font-mono text-[11px] leading-relaxed text-ink-soft">
                  <div className="flex items-center justify-between border-b border-dashed border-ink/15 pb-2 text-[9.5px] uppercase tracking-[0.14em] text-ink-faint">
                    <span>Contribution receipt</span>
                    <span>W/C 09</span>
                  </div>
                  <div className="mt-2.5 flex items-center justify-between gap-3">
                    <span className="truncate text-ink">Paternoster Swim School</span>
                    <span className="shrink-0 font-bold text-teal-deep-2">+100</span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <span className="truncate text-ink">Langebaan — parking note</span>
                    <span className="shrink-0 font-bold text-teal-deep-2">+25</span>
                  </div>
                  <div className="mt-2 flex items-center justify-between border-t border-dashed border-ink/15 pt-2 text-[9.5px] uppercase tracking-[0.14em] text-ink-faint">
                    <span>Ubuntu Rewards</span>
                    <span className="text-ink">+125 this week</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                {rewards.map((r) => (
                  <div key={r.title} className="rounded-2xl border border-ink/10 bg-paper p-5">
                    <div className="flex items-center gap-3">
                      <h3 className="text-[17px] font-bold text-ink">{r.title}</h3>
                      <span className="h-px flex-1 bg-ink/10" />
                    </div>
                    <p className="mt-1.5 text-[13.5px] leading-relaxed text-ink-soft">{r.body}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ─────────────── 6 · FOR PROVIDERS ─────────────── */}
        <section className="section border-b border-ink/10 bg-ink text-paper">
          <div className="wrap">
            <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-gold">Coaches, clubs and studios</p>
                <h2 className="mt-3 font-display text-[clamp(1.9rem,3.4vw,2.9rem)] font-extrabold leading-[1.08] tracking-[-0.025em] text-paper">
                  You may already be on the map. Claim it.
                </h2>
                <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-paper/75">
                  Somebody recommended you. That is why you are here. Claim the profile and it is yours. No long
                  form, and no fee to be listed.
                </p>

                <ul className="mt-6 flex flex-col gap-2.5">
                  {[
                    "Five questions, not fifty.",
                    "Round two is optional. It earns points.",
                    "Tools beyond the listing: lift clubs, shared gear, your own admin.",
                  ].map((b) => (
                    <li key={b} className="flex items-start gap-2.5 text-[14px] text-paper/85">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-teal" aria-hidden="true" />
                      {b}
                    </li>
                  ))}
                </ul>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <Link
                    href="/providers/signup"
                    className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-xl bg-paper px-6 text-[15px] font-semibold text-ink transition-colors hover:bg-gold"
                  >
                    Claim your profile
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/for-providers"
                    className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-paper/25 px-6 text-[15px] font-semibold text-paper transition-colors hover:border-paper/60"
                  >
                    What you get
                  </Link>
                </div>
              </div>

              <div className="flex flex-col gap-4">
                <figure className="relative aspect-[4/3] w-full overflow-hidden rounded-2xl border border-paper/15">
                  <Image
                    src="/images/hero/club-soccer-stars-academy-desktop.webp"
                    alt="A coach claps as a group of kids in teal kit chase a football across a sunny field"
                    fill
                    sizes="(max-width: 1024px) 100vw, 44vw"
                    className="object-cover"
                  />
                </figure>

                <div className="rounded-2xl border border-paper/15 bg-paper/[0.06] p-6">
                  <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-paper/50">
                  Draft profile · not yet claimed
                </p>
                <p className="mt-3 font-display text-[22px] font-bold text-paper">Paternoster Swim School</p>
                <p className="mt-1 font-mono text-[10px] uppercase tracking-[0.1em] text-paper/45">
                  33.01°S · 18.05°E · Arts &amp; culture pilot
                </p>
                <div className="mt-5 space-y-2.5 border-t border-paper/15 pt-4">
                  {[
                    ["Recommended by", "3 parents"],
                    ["Drafted from", "1 poster photo"],
                    ["Questions to claim", "5"],
                  ].map(([k, v]) => (
                    <div key={k} className="flex items-center justify-between gap-4 text-[12.5px]">
                      <span className="text-paper/55">{k}</span>
                      <span className="font-semibold text-paper">{v}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-4 flex items-center gap-2 font-mono text-[9.5px] uppercase tracking-[0.12em] text-gold">
                  <span className="h-1.5 w-1.5 rounded-full bg-gold" />
                  New pin · this week
                </p>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* ─────────────── 7 · NOMINATE ─────────────── */}
      <footer className="closing border-t border-ink/10 bg-paper-warm">
        <div className="wrap flex h-full flex-col justify-center py-12">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-teal-deep-2">Next town</p>
              <h2 className="mt-3 font-display text-[clamp(2rem,4vw,3.4rem)] font-extrabold leading-[1.05] tracking-[-0.03em] text-ink">
                Which town should we map next?
              </h2>
              <p className="mt-4 max-w-[46ch] text-[15.5px] leading-relaxed text-ink-soft">
                We map one town at a time, properly. Tell us where your kids do their thing and we will come with
                the campaign.
              </p>
              <Link
                href="/contact"
                className="mt-7 inline-flex min-h-[52px] items-center gap-2 rounded-xl bg-ink px-6 text-[15px] font-semibold text-paper transition-colors hover:bg-teal-deep-2"
              >
                Nominate your town
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid grid-cols-2 gap-x-8 gap-y-6">
              {[
                {
                  title: "Explore",
                  links: [
                    { label: "The map", href: "/map" },
                    { label: "How it works", href: "/how-it-works" },
                    { label: "Safeguarding", href: "/safeguarding" },
                    { label: "About ILALI", href: "/about" },
                  ],
                },
                {
                  title: "Get involved",
                  links: [
                    { label: "For providers", href: "/for-providers" },
                    { label: "Claim a profile", href: "/providers/signup" },
                    { label: "Contact", href: "/contact" },
                    { label: "Terms", href: "/terms" },
                  ],
                },
              ].map((col) => (
                <div key={col.title}>
                  <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-ink-faint">{col.title}</p>
                  <ul className="mt-4 flex flex-col gap-2.5">
                    {col.links.map((l) => (
                      <li key={l.label}>
                        <Link
                          href={l.href}
                          className="inline-flex min-h-11 min-w-11 items-center text-[14px] text-ink-soft transition-colors hover:text-teal-deep-2"
                        >
                          {l.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-10 flex flex-col gap-2 border-t border-ink/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
              ILALI · a Digital Wave Tech build · Arts4Youth
            </p>
            <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-ink-faint">
              West Coast · 33.01°S 18.05°E · {new Date().getFullYear()}
            </p>
          </div>
        </div>
      </footer>
    </>
  );
}
