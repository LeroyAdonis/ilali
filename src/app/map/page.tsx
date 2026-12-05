import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import ProviderMap from "@/components/map/ProviderMap";
import { getCategories, getProviders } from "@/lib/data-source";

export const metadata: Metadata = {
  title: "Map",
  description:
    "The living map of West Coast coaches, clubs and studios. Verified pins, listed pins, and towns still waiting for their first.",
};

const NEXT_TOWNS = [
  { name: "Paternoster", slug: "paternoster" },
  { name: "Velddrif", slug: "velddrif" },
  { name: "Langebaan", slug: "langebaan" },
  { name: "Saldanha", slug: "saldanha" },
  { name: "St Helena Bay", slug: "st-helena-bay" },
  { name: "Yzerfontein", slug: "yzerfontein" },
  { name: "Darling", slug: "darling" },
  { name: "Malmesbury", slug: "malmesbury" },
  { name: "Moorreesburg", slug: "moorreesburg" },
  { name: "Riebeek-Kasteel", slug: "riebeek-kasteel" },
  { name: "Hopefield", slug: "hopefield" },
  { name: "Lambert's Bay", slug: "lamberts-bay" },
];

export default async function MapPage() {
  const [categories, providers] = await Promise.all([
    getCategories(),
    getProviders(),
  ]);
  const clubCount = providers.length;

  return (
    <div className="map-page flex min-h-screen flex-col bg-paper text-ink">
      <Header />
      <main className="flex-1">
        <section className="border-b border-ink/10 bg-paper-warm">
          <div className="wrap grid gap-8 py-10 sm:py-14 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:items-end lg:gap-12">
            <div>
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-deep-2">
                The living map · West Coast
              </p>
              <h1 className="mt-4 max-w-[18ch] font-display text-[clamp(1.75rem,4vw,3rem)] font-extrabold leading-[1.05] tracking-[-0.02em] text-ink">
                Every club, coach and studio, pinned by the people who use them.
              </h1>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft sm:text-[17px]">
                Green pins are verified. Grey pins are listed. Hollow rings mark
                towns nobody has mapped yet.
              </p>
              <p className="mt-6 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint">
                {clubCount} {clubCount === 1 ? "club" : "clubs"} on the map
              </p>
            </div>

            <div className="map-sheet rounded-xl border border-ink/15 p-5 sm:p-6">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-ink-faint">
                Map key
              </p>
              <ul className="mt-4 space-y-3">
                <li className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                  <span
                    className="inline-flex h-3.5 w-3.5 shrink-0 rounded-full bg-teal-deep-2 ring-2 ring-gold"
                    aria-hidden="true"
                  />
                  <span>Verified</span>
                </li>
                <li className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                  <span
                    className="inline-flex h-3.5 w-3.5 shrink-0 rounded-full bg-ink/25 ring-2 ring-ink/45"
                    aria-hidden="true"
                  />
                  <span>Listed</span>
                </li>
                <li className="flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.14em] text-ink-soft">
                  <span
                    className="inline-flex h-3.5 w-3.5 shrink-0 rounded-full border-2 border-dashed border-ink/45 bg-paper"
                    aria-hidden="true"
                  />
                  <span>Not mapped yet</span>
                </li>
              </ul>
              <p className="mt-5 border-t border-ink/10 pt-3 font-mono text-[9.5px] uppercase tracking-[0.14em] text-ink-faint">
                Drawn by parents
              </p>
            </div>
          </div>
        </section>

        <section className="map-sheet border-y border-ink/15">
          <div className="wrap py-4 sm:py-6">
            <ProviderMap
              categories={categories.map((c) => ({
                id: c.id,
                slug: c.slug,
                name: c.name,
                icon: c.icon,
                color: c.color,
              }))}
            />
          </div>
        </section>

        <section className="border-b border-ink/10 bg-paper py-14 sm:py-20">
          <div className="wrap">
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-deep-2">
              Which town next
            </p>
            <h2 className="mt-4 max-w-[18ch] font-display text-[clamp(1.4rem,2.6vw,2.1rem)] font-extrabold leading-[1.1] tracking-[-0.02em] text-ink">
              Twelve towns are still blank. Name one and the next pin follows.
            </h2>
            <p className="mt-4 max-w-[46ch] text-[15px] leading-relaxed text-ink-soft sm:text-[16px]">
              Name a town and the next pin follows.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              {NEXT_TOWNS.map((town) => (
                <Link
                  key={town.slug}
                  href={`/recommend?town=${town.slug}`}
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-full border border-dashed border-ink/25 bg-paper-warm px-4 py-2.5 text-[13px] font-medium text-ink transition-colors hover:border-gold-deep-2 hover:text-gold-deep-2"
                >
                  <span
                    className="inline-block h-2.5 w-2.5 shrink-0 rounded-full border border-dashed border-current"
                    aria-hidden="true"
                  />
                  <span>{town.name}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-paper-warm py-16 sm:py-24">
          <div className="wrap">
            <div className="max-w-2xl">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-gold-deep-2">
                Put it on the map
              </p>
              <h2 className="mt-4 font-display text-[clamp(1.7rem,3.2vw,2.8rem)] font-extrabold leading-[1.08] tracking-[-0.02em] text-ink">
                Name someone good: a coach, a hall, a club.
              </h2>
              <p className="mt-4 max-w-[46ch] text-[16px] leading-relaxed text-ink-soft">
                Five questions, then a draft profile you can fix before it goes on
                the map.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
                <Link
                  href="/recommend"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-xl bg-sunset-700 px-6 text-[15px] font-semibold text-white transition-colors hover:bg-[#9a3412]"
                >
                  Add a pin
                </Link>
                <Link
                  href="/browse"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-xl border border-ink/20 bg-paper px-6 text-[15px] font-semibold text-ink transition-colors hover:border-ink/35"
                >
                  Browse what is already mapped
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
