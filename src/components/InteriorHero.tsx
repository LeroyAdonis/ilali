import type { ImageEntry } from "@/lib/images";
import ResponsiveImage from "@/components/ResponsiveImage";
import type { ReactNode } from "react";

interface InteriorHeroProps {
  eyebrow: string;
  title: ReactNode;
  subtitle: string;
  /** Curated image from the registry (HERO_IMAGES.<key>). */
  image: ImageEntry;
  /** Optional trust badge (e.g. VerificationBadge) rendered under the title. */
  badge?: ReactNode;
}

export default function InteriorHero({
  eyebrow,
  title,
  subtitle,
  image,
  badge,
}: InteriorHeroProps) {
  return (
    <header className="relative min-h-[32vh] sm:h-[400px] border-b border-ink/10">
      {/* Full-width hero image (outside container) */}
      <div className="absolute inset-x-0 top-0 z-0 h-[45vh] sm:h-[400px] w-full">
        <ResponsiveImage
          image={image}
          variant="hero"
          priority
          width={2752}
          height={1376}
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Gradient overlay for text readability */}
      <div className="absolute inset-x-0 top-0 z-1 h-[45vh] sm:h-[400px] w-full bg-gradient-to-b from-black/40 via-black/20 to-transparent" />

      {/* Text content in single column inside container */}
      <div className="relative z-[2] mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        {/* Eyebrow */}
        <span className="inline-flex items-center gap-[10px] pb-4 font-mono text-[11px] uppercase tracking-[0.18em] text-teal-deep">
          <span className="text-gold text-[14px]">★</span> {eyebrow} · Cape Town
          <span className="inline-block w-10 h-px bg-teal/40" />
        </span>

        {/* Title */}
        <h1 className="font-display font-extrabold leading-[1.05] tracking-[-0.02em] text-white max-w-[14ch] text-[clamp(1.6rem,6vw,3.5rem)] sm:text-[clamp(2.2rem,5vw,3.5rem)] sm:line-clamp-3 drop-shadow-md">
          {title}
        </h1>

        {/* Optional trust badge */}
        {badge ? <div className="mt-4">{badge}</div> : null}

        {/* Subtitle */}
        <p className="mt-3 max-w-[48ch] text-base leading-relaxed text-white/90 sm:line-clamp-3 drop-shadow-md">
          {subtitle}
        </p>
      </div>
    </header>
  );
}