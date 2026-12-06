"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Map as LeafletMap, LayerGroup } from "leaflet";
import "leaflet/dist/leaflet.css";
import { CAPE_TOWN_CENTER } from "@/lib/map/suburbs";

// Leaflet is imported dynamically inside useEffect (no SSR — see task brief).

export interface MapProvider {
  id: string;
  name: string;
  slug: string;
  category: string;
  categoryName: string;
  lat: number;
  lng: number;
  rating: number;
  verifiedTier: "trusted" | "verified" | "listed";
  suburb: string;
}

export interface MapCategory {
  id: string;
  slug: string;
  name: string;
  icon: string;
  color: string;
}

interface ProviderMapProps {
  categories: MapCategory[];
}

type LeafletModule = typeof import("leaflet");

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export default function ProviderMap({ categories }: ProviderMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LeafletMap | null>(null);
  const leafletRef = useRef<LeafletModule | null>(null);
  const pinsLayerRef = useRef<LayerGroup | null>(null);

  const [providers, setProviders] = useState<MapProvider[]>([]);
  const [category, setCategory] = useState("all");
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    "loading"
  );

  // ── Initialise the map once (dynamic import — no SSR) ──
  useEffect(() => {
    let disposed = false;
    let map: LeafletMap | null = null;

    (async () => {
      // `export =` module: runtime default is the Leaflet namespace,
      // but the type has no `.default` — cast through a narrow shape.
      const mod = (await import("leaflet")) as unknown as {
        default: LeafletModule;
      };
      const L = mod.default;
      if (disposed || !containerRef.current) return;

      leafletRef.current = L;

      map = L.map(containerRef.current, {
        center: CAPE_TOWN_CENTER,
        zoom: 12,
        scrollWheelZoom: true,
      });
      mapRef.current = map;

      // OSM tiles + the paper filter in globals.css: CARTO Positron now watermarks
      // "API KEY REQUIRED" over an unkeyed request, so no keyed basemap here.
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution:
          '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        maxZoom: 19,
      }).addTo(map);

      pinsLayerRef.current = L.layerGroup().addTo(map);
    })();

    return () => {
      disposed = true;
      if (map) {
        map.remove();
        mapRef.current = null;
        leafletRef.current = null;
      }
    };
  }, []);

  // ── Fetch provider data from the API route ──
  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const providersRes = await fetch("/api/map/providers");
        if (!providersRes.ok) {
          throw new Error("map data fetch failed");
        }
        const providersJson = await providersRes.json();
        if (cancelled) return;
        setProviders(providersJson.data ?? []);
        setStatus("ready");
      } catch {
        if (!cancelled) setStatus("error");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const visibleProviders = useCallback(() => {
    return providers.filter((p) => {
      if (category !== "all" && p.category !== category) return false;
      if (verifiedOnly && p.verifiedTier === "listed") return false;
      return true;
    });
  }, [providers, category, verifiedOnly]);

  // ── Render provider pins (re-runs on filter change) ──
  useEffect(() => {
    const L = leafletRef.current;
    const layer = pinsLayerRef.current;
    if (!L || !layer) return;

    layer.clearLayers();

    for (const provider of visibleProviders()) {
      const verified = provider.verifiedTier !== "listed";
      const marker = L.circleMarker([provider.lat, provider.lng], {
        radius: 9,
        color: verified ? "#047857" : "#64748b",
        weight: 2,
        fillColor: verified ? "#10b981" : "#cbd5e1",
        fillOpacity: 0.9,
      }).addTo(layer);

      marker.bindPopup(
        `<div style="font-family: Inter, ui-sans-serif, system-ui, sans-serif; min-width: 160px;">
          <div style="font-weight: 700; font-size: 14px; color: #10312e;">${escapeHtml(
            provider.name
          )}</div>
          <div style="margin-top: 2px; font-size: 12px; color: #2f4a46;">
            ${escapeHtml(provider.categoryName)} · ${
          verified ? "Verified" : "Listed"
        }
          </div>
          <div style="margin-top: 2px; font-size: 12px; color: #5c6b68;">
            Rating ${provider.rating.toFixed(1)} · ${escapeHtml(provider.suburb)}
          </div>
          <a href="/clubs/${provider.slug}" target="_blank" rel="noopener noreferrer"
             style="display: inline-block; margin-top: 8px; font-size: 13px; font-weight: 600; color: #0b6e66;">
            View club
          </a>
        </div>`
      );
    }
  }, [providers, category, verifiedOnly, visibleProviders]);

  const shown = visibleProviders();

  return (
    <div className="w-full">
      {/* Filter bar — category + verified only (client-side filtering) */}
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <label className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.14em] text-ink-faint">
          <span>Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            aria-label="Filter by category"
            className="min-h-[44px] rounded-full border border-ink/15 bg-paper px-4 py-2 text-[13px] font-medium normal-case tracking-normal text-ink shadow-none transition-colors focus:border-ink/35 focus:outline-none"
          >
            <option value="all">All categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </label>

        <button
          type="button"
          onClick={() => setVerifiedOnly((v) => !v)}
          aria-pressed={verifiedOnly}
          aria-label="Show verified only"
          className={`inline-flex min-h-[44px] items-center gap-2 rounded-full border px-3.5 py-2 text-[13px] font-medium transition-colors ${
            verifiedOnly
              ? "border-ink bg-ink text-paper"
              : "border-ink/15 bg-paper text-ink hover:border-ink/35"
          }`}
        >
          <span
            aria-hidden="true"
            className={`inline-flex h-4 w-4 items-center justify-center rounded-[4px] border ${
              verifiedOnly
                ? "border-gold bg-gold"
                : "border-ink/25 bg-paper"
            }`}
          >
            {verifiedOnly && (
              <span className="h-2 w-2 rounded-[2px] bg-ink" />
            )}
          </span>
          <span>Verified only</span>
        </button>

        <span
          className="ml-auto font-mono text-[10.5px] uppercase tracking-[0.12em] text-ink-faint"
          data-testid="map-status"
          aria-live="polite"
        >
          {status === "loading" && "Loading clubs…"}
          {status === "error" && "Couldn't load map data."}
          {status === "ready" &&
            `${shown.length} of ${providers.length} clubs shown`}
        </span>
      </div>

      {/* Map */}
      <div className="relative">
        <div
          ref={containerRef}
          aria-label="Map of coaches, clubs and studios on the West Coast"
          className="relative z-0 h-[64svh] w-full overflow-hidden rounded-2xl border border-ink/15 bg-paper shadow-none sm:h-[min(72svh,720px)]"
        />

        <div
          className="pointer-events-none absolute right-4 top-4 z-[500] hidden sm:flex sm:flex-col sm:items-center"
          aria-hidden="true"
        >
          <svg viewBox="0 0 24 34" className="h-10 w-7 text-ink/70">
            <path d="M12 1 L18 16 L12 13 L6 16 Z" fill="var(--color-gold)" />
            <path d="M12 33 L6 18 L12 21 L18 18 Z" fill="currentColor" fillOpacity="0.22" />
            <circle cx="12" cy="17" r="1.2" fill="currentColor" />
          </svg>
          <span className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-ink-soft">
            N
          </span>
        </div>

        <div
          className="pointer-events-none absolute bottom-4 right-4 z-[500] hidden sm:block"
          aria-hidden="true"
        >
          <div className="flex w-24 items-end justify-between border-x border-b border-ink/50 px-1 pt-2 font-mono text-[9px] uppercase tracking-[0.08em] text-ink-soft">
            <span>0</span>
            <span>25 km</span>
          </div>
        </div>
      </div>
    </div>
  );
}
