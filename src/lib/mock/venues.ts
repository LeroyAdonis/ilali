import type { Venue } from "@/lib/types";

/**
 * Venue data for mock mode.
 *
 * These are real City of Cape Town community halls, not invented listings, so the
 * venue directory demonstrates something that actually exists. Names, suburbs and
 * hire rates are taken from the City's published Recreation & Parks hall tariffs
 * (2024/25, Annexure 6, "Weekday Community /hour", VAT included). Every hall tariff
 * in that book includes use of the kitchen facility — that is why "Kitchen" is the
 * only amenity listed: it is the one we can point at a source for.
 *
 * Ratings and review counts are 0 because nobody has reviewed a hall on ILALI yet.
 * Do not invent them.
 *
 * Source: capetown.gov.za → Budget 2024/25, Annexure 6, Recreation & Parks — Halls.
 */
const RAW: Array<{
  id: string;
  name: string;
  slug: string;
  location: string;
  rate: string;
  capacity: string;
}> = [
  {
    id: "v-claremont-civic",
    name: "Claremont Civic Centre",
    slug: "claremont-civic-centre",
    location: "Claremont",
    rate: "from R162/hr",
    capacity: "up to 800",
  },
  {
    id: "v-woodstock-hall",
    name: "Woodstock Community Hall",
    slug: "woodstock-community-hall",
    location: "Woodstock",
    rate: "from R134/hr",
    capacity: "up to 800",
  },
  {
    id: "v-muizenberg-civic",
    name: "Muizenberg Civic Centre",
    slug: "muizenberg-civic-centre",
    location: "Muizenberg",
    rate: "from R178/hr",
    capacity: "up to 800+",
  },
  {
    id: "v-hout-bay-civic",
    name: "Hout Bay Civic Centre",
    slug: "hout-bay-civic-centre",
    location: "Hout Bay",
    rate: "from R95/hr",
    capacity: "up to 400",
  },
  {
    id: "v-wynberg-civic",
    name: "Wynberg Civic Centre",
    slug: "wynberg-civic-centre",
    location: "Wynberg",
    rate: "from R148/hr",
    capacity: "up to 800+",
  },
  {
    id: "v-mowbray-hall",
    name: "Mowbray Community Hall",
    slug: "mowbray-community-hall",
    location: "Mowbray",
    rate: "from R145/hr",
    capacity: "up to 200",
  },
];

export const mockVenues: Venue[] = RAW.map((v) => ({
  id: v.id,
  name: v.name,
  slug: v.slug,
  type: "hall",
  location: v.location,
  rating: 0,
  reviewCount: 0,
  image: "",
  capacity: v.capacity,
  amenities: ["Kitchen"],
  hireRate: v.rate,
}));

export const mockVenueBySlug: Record<string, Venue> = Object.fromEntries(
  mockVenues.map((v) => [v.slug, v])
);
