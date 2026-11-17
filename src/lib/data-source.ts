import type { InferSelectModel } from "drizzle-orm";
import type { providers, venues, categories } from "@/lib/db/schema";
import {
  mockProviders,
  mockProviderById,
  mockProviderBySlug,
} from "./mock/providers";
import { mockParentById, mockParents } from "./mock/parents";
import { mockVenues, mockVenueBySlug } from "./mock/venues";
import {
  mockClubEvents,
  clubEventsByProviderId,
  membershipsByProviderId,
  messagesByClubId,
} from "./mock/communities";
import { mockRideRequests } from "./mock/communities";
import {
  mockRewardPoints,
  rewardPointsByUserId,
  rewardRedemptionsByUserId,
} from "./mock/rewards";

import {
  mockGetCommunityContributions,
  mockGetContributionById,
  mockGetContributionVouches,
  mockGetClubHealth,
} from "./mock/community-contributions";

// ── Real DB query imports ──
import {
  getProviders as dbGetProviders,
  getProviderBySlug as dbGetProviderBySlug,
  getVenues as dbGetVenues,
  getVenueBySlug as dbGetVenueBySlug,
  getCategories as dbGetCategories,
  searchProviders as dbSearchProviders,
  getSimilarProviders as dbGetSimilarProviders,
  getClubEvents as dbGetClubEvents,
  getClubMemberships as dbGetClubMemberships,
  getClubMessages as dbGetClubMessages,
  getRideRequests as dbGetRideRequests,
  getRewardPoints as dbGetRewardPoints,
  getRewardBalance as dbGetRewardBalance,
  getRewardRedemptions as dbGetRewardRedemptions,
  getClubStats as dbGetClubStats,
  getProviderVerificationStatuses as dbGetProviderVerificationStatuses,
  getProviderVouchCounts as dbGetProviderVouchCounts,
  getSuburbDensity as dbGetSuburbDensity,
  getCommunityContributions as dbGetCommunityContributions,
  getContributionById as dbGetContributionById,
  getContributionVouches as dbGetContributionVouches,
  getClubHealth as dbGetClubHealth,
  getProviderByUserId as dbGetProviderByUserId,
  getProviderInquiries as dbGetProviderInquiries,
  getProviderReviewCount as dbGetProviderReviewCount,
  createProviderUser as dbCreateProviderUser,
  updateUserPassword as dbUpdateUserPassword,
  getUserByEmail as dbGetUserByEmail,
} from "./db/queries";

// Re-export filter types so consumers don't need dual imports
export type {
  ProviderFilters,
  SearchFilters,
  RideRequestFilters,
  ClubStats,
  CommunityContributionFilters,
  ClubHealthResult,
} from "./db/queries";

// ── Types ──
type Provider = InferSelectModel<typeof providers>;
type Venue = InferSelectModel<typeof venues>;
type Category = InferSelectModel<typeof categories>;
type VenueWithAmenities = Venue & { amenities: string[] };

// Community + rewards shapes derived from the DB query return types
export type ClubEvent = Awaited<ReturnType<typeof dbGetClubEvents>>[number];
export type ClubMembershipWithParent = Awaited<
  ReturnType<typeof dbGetClubMemberships>
>[number];
export type ClubMessageWithSender = Awaited<
  ReturnType<typeof dbGetClubMessages>
>[number];
export type RideRequestWithNames = Awaited<
  ReturnType<typeof dbGetRideRequests>
>[number];
export type RewardPoint = Awaited<ReturnType<typeof dbGetRewardPoints>>[number];
export type RewardRedemption = Awaited<
  ReturnType<typeof dbGetRewardRedemptions>
>[number];

// ── USE_MOCK Toggle ──
const USE_MOCK = process.env.NEXT_PUBLIC_USE_MOCK === "true";

// ── Mock Categories (matching categories table schema) ──
const mockCategories: Category[] = [
  { id: "arts-culture", name: "Arts & Culture", slug: "arts-culture", description: "Painting, drawing, pottery, and creative expression", icon: "🎨", color: "bg-pink-100 text-pink-600" },
  { id: "sports", name: "Sports", slug: "sports", description: "Football, cricket, swimming, and team sports", icon: "⚽", color: "bg-blue-100 text-blue-600" },
  { id: "emotional-intelligence", name: "Emotional Intel.", slug: "emotional-intelligence", description: "Mindfulness, resilience, and emotional growth", icon: "🧠", color: "bg-purple-100 text-purple-600" },
  { id: "holiday-programs", name: "Holiday Programs", slug: "holiday-programs", description: "School holiday camps and workshops", icon: "🏕️", color: "bg-green-100 text-green-600" },
  { id: "music-lessons", name: "Music Lessons", slug: "music-lessons", description: "Piano, guitar, voice, and instrumental training", icon: "🎵", color: "bg-amber-100 text-amber-600" },
  { id: "venues", name: "Venues", slug: "venues", description: "Studios, halls, and outdoor spaces for activities", icon: "🏛️", color: "bg-indigo-100 text-indigo-600" },
  { id: "education", name: "Education", slug: "education", description: "STEM, coding, tutoring, and academic support", icon: "📚", color: "bg-cyan-100 text-cyan-600" },
  { id: "new-used-equipment", name: "New & Used Equipment", slug: "equipment", description: "Buy and sell activity gear and equipment", icon: "🛒", color: "bg-orange-100 text-orange-600" },
  { id: "educational-support", name: "Educational Support", slug: "educational-support", description: "Extra lessons, remedial support, and coaching", icon: "✏️", color: "bg-teal-100 text-teal-600" },
  { id: "volunteering", name: "Volunteering", slug: "volunteering", description: "Community service and volunteer opportunities", icon: "🤝", color: "bg-rose-100 text-rose-600" },
  { id: "school-open-days", name: "School Open Days", slug: "school-open-days", description: "School tours, open days, and enrollment events", icon: "🏫", color: "bg-violet-100 text-violet-600" },
];

// ── Mock Provider Filter Functions ──

import type {
  ProviderFilters,
  SearchFilters,
  RideRequestFilters,
  ClubStats,
} from "./db/queries";

function mockGetProviders(filters?: ProviderFilters): Provider[] {
  let results = [...mockProviders];

  if (filters?.category) {
    results = results.filter((p) => p.category === filters.category);
  }
  if (filters?.ageMin !== undefined) {
    results = results.filter((p) => p.ageMin >= filters.ageMin!);
  }
  if (filters?.ageMax !== undefined) {
    results = results.filter((p) => p.ageMax <= filters.ageMax!);
  }
  if (filters?.location) {
    const loc = filters.location.toLowerCase();
    results = results.filter((p) => p.location.toLowerCase().includes(loc));
  }
  if (filters?.maxPrice !== undefined) {
    results = results.filter((p) => p.priceValue <= filters.maxPrice!);
  }

  // Sort by name (same as DB query)
  results.sort((a, b) => a.name.localeCompare(b.name));
  return results;
}

function mockGetProviderBySlug(slug: string): Provider | null {
  return mockProviderBySlug[slug] ?? null;
}

function mockGetVenues(): Awaited<ReturnType<typeof dbGetVenues>> {
  return mockVenues as unknown as Awaited<ReturnType<typeof dbGetVenues>>;
}

function mockGetVenueBySlug(slug: string): VenueWithAmenities | null {
  return (mockVenueBySlug[slug] as unknown as VenueWithAmenities) ?? null;
}

function mockGetCategories(): Category[] {
  return mockCategories;
}

function mockSearchProviders(query: string, filters?: SearchFilters): Provider[] {
  let results = [...mockProviders];

  if (query.trim()) {
    const q = query.toLowerCase();
    results = results.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.providerName.toLowerCase().includes(q) ||
        p.location.toLowerCase().includes(q)
    );
  }

  if (filters?.category) {
    results = results.filter((p) => p.category === filters.category);
  }
  if (filters?.ageMin !== undefined) {
    results = results.filter((p) => p.ageMin >= filters.ageMin!);
  }
  if (filters?.ageMax !== undefined) {
    results = results.filter((p) => p.ageMax <= filters.ageMax!);
  }
  if (filters?.location) {
    const loc = filters.location.toLowerCase();
    results = results.filter((p) => p.location.toLowerCase().includes(loc));
  }

  results.sort((a, b) => a.name.localeCompare(b.name));
  return results;
}

function mockGetSimilarProviders(providerId: string, limit = 3): Provider[] {
  const target = mockProviderById[providerId];
  if (!target || !target.tags || target.tags.length === 0) {
    return [];
  }

  const targetTags = new Set(target.tags);

  return mockProviders
    .filter((p) => {
      if (p.id === providerId) return false;
      if (!p.tags) return false;
      return p.tags.some((tag) => targetTags.has(tag));
    })
    .sort((a, b) => {
      // Sort by tag overlap count (most similar first), then by rating
      const aOverlap = a.tags?.filter((t) => targetTags.has(t)).length ?? 0;
      const bOverlap = b.tags?.filter((t) => targetTags.has(t)).length ?? 0;
      if (bOverlap !== aOverlap) return bOverlap - aOverlap;
      return (parseFloat(b.rating ?? "0") - parseFloat(a.rating ?? "0"));
    })
    .slice(0, limit);
}

// ── Unified Public API ──
// Each function switches between mock and real DB based on USE_MOCK toggle.
// All return Promises to match the async DB interface.

export async function getProviders(filters?: ProviderFilters): Promise<Provider[]> {
  if (USE_MOCK) return mockGetProviders(filters);
  return dbGetProviders(filters);
}

export async function getProviderBySlug(slug: string): Promise<Provider | null> {
  if (USE_MOCK) return mockGetProviderBySlug(slug);
  return dbGetProviderBySlug(slug);
}

export async function getVenues(): Promise<Venue[]> {
  if (USE_MOCK) return mockGetVenues();
  return dbGetVenues();
}

export async function getVenueBySlug(slug: string): Promise<VenueWithAmenities | null> {
  if (USE_MOCK) return mockGetVenueBySlug(slug);
  return dbGetVenueBySlug(slug);
}

export async function getCategories(): Promise<Category[]> {
  if (USE_MOCK) return mockGetCategories();
  return dbGetCategories();
}

export async function searchProviders(query: string, filters?: SearchFilters): Promise<Provider[]> {
  if (USE_MOCK) return mockSearchProviders(query, filters);
  return dbSearchProviders(query, filters);
}

export async function getSimilarProviders(providerId: string, limit?: number): Promise<Provider[]> {
  if (USE_MOCK) return mockGetSimilarProviders(providerId, limit);
  return dbGetSimilarProviders(providerId, limit);
}

// ── Mock Community + Rewards Functions ──

function mockGetClubEvents(providerId: string): ClubEvent[] {
  const events = clubEventsByProviderId[providerId] ?? [];
  const now = Date.now();

  // Upcoming events first, then past events — each chronological
  return [...events].sort((a, b) => {
    const aUpcoming = a.startTime.getTime() >= now ? 0 : 1;
    const bUpcoming = b.startTime.getTime() >= now ? 0 : 1;
    if (aUpcoming !== bUpcoming) return aUpcoming - bUpcoming;
    return a.startTime.getTime() - b.startTime.getTime();
  });
}

function mockGetClubMemberships(providerId: string): ClubMembershipWithParent[] {
  const memberships = membershipsByProviderId[providerId] ?? [];

  return memberships
    .map((m) => {
      const parent = mockParentById(m.parentId);
      const kids = (parent?.children ?? []).filter((c) =>
        m.childIds.includes(c.id)
      );
      return {
        ...m,
        parentName: parent?.name ?? "Unknown parent",
        suburb: kids[0]?.suburb ?? null,
        childNames: kids.map((c) => c.name),
      };
    })
    .sort((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime());
}

function mockGetClubMessages(clubId: string, limit = 50): ClubMessageWithSender[] {
  const messages = messagesByClubId[clubId] ?? [];

  return messages
    .map((m) => ({
      ...m,
      senderName: mockParentById(m.senderId)?.name ?? "Club member",
    }))
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, limit);
}

function mockGetRideRequests(
  filters?: RideRequestFilters
): RideRequestWithNames[] {
  let requests = [...mockRideRequests];

  if (filters?.eventId) {
    requests = requests.filter((r) => r.eventId === filters.eventId);
  }
  if (filters?.providerId) {
    const eventIds = new Set(
      (clubEventsByProviderId[filters.providerId] ?? []).map((e) => e.id)
    );
    requests = requests.filter((r) => eventIds.has(r.eventId));
  }

  return requests
    .map((r) => {
      const event = mockClubEvents.find((e) => e.id === r.eventId);
      const parent = mockParentById(r.parentId);
      return {
        ...r,
        eventTitle: event?.title ?? "Club event",
        parentName: parent?.name ?? "Unknown parent",
        childName:
          parent?.children.find((c) => c.id === r.childId)?.name ?? "",
        claimedByName: r.claimedBy
          ? (mockParentById(r.claimedBy)?.name ?? null)
          : null,
      };
    })
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
}

function mockGetRewardPoints(userId: string): RewardPoint[] {
  return [...(rewardPointsByUserId[userId] ?? [])].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

function mockGetRewardBalance(userId: string): number {
  return (rewardPointsByUserId[userId] ?? []).reduce(
    (sum, p) => sum + p.amount,
    0
  );
}

function mockGetRewardRedemptions(userId: string): RewardRedemption[] {
  return [...(rewardRedemptionsByUserId[userId] ?? [])].sort(
    (a, b) => b.createdAt.getTime() - a.createdAt.getTime()
  );
}

// ── Mock Map View functions ──

function mockGetProviderVerificationStatuses(): {
  providerId: string;
  status: string;
}[] {
  // Mock providers carry a `verified` boolean — surface it as an approved
  // verification so the map can show green pins in mock mode.
  return mockProviders
    .filter((p) => p.verified)
    .map((p) => ({ providerId: p.id, status: "approved" }));
}

function mockGetProviderVouchCounts(): { providerId: string; count: number }[] {
  // No mock vouches defined yet — tier promotion needs a real DB.
  return [];
}

function mockGetSuburbDensity(): { suburb: string; count: number }[] {
  // One parent per suburb (parents' children all share the parent's suburb).
  const counts = new Map<string, number>();
  for (const parent of mockParents) {
    const suburb = parent.children[0]?.suburb;
    if (suburb) {
      counts.set(suburb, (counts.get(suburb) ?? 0) + 1);
    }
  }
  return [...counts.entries()]
    .map(([suburb, count]) => ({ suburb, count }))
    .sort((a, b) => b.count - a.count);
}

function mockGetClubStats(providerId: string): ClubStats {
  const memberships = membershipsByProviderId[providerId] ?? [];

  // Families by suburb — each member family's suburb (from their children)
  const suburbCounts = new Map<string, number>();
  for (const m of memberships) {
    const parent = mockParentById(m.parentId);
    const suburb = parent?.children[0]?.suburb;
    if (suburb) {
      suburbCounts.set(suburb, (suburbCounts.get(suburb) ?? 0) + 1);
    }
  }

  const familiesBySuburb = [...suburbCounts.entries()]
    .map(([suburb, count]) => ({ suburb, count }))
    .sort((a, b) => b.count - a.count);

  const topVolunteers = memberships
    .filter((m) => m.role !== "parent")
    .map((m) => ({
      parentId: m.parentId,
      parentName: mockParentById(m.parentId)?.name ?? "Unknown parent",
      role: m.role,
      joinedAt: m.joinedAt,
    }))
    .sort((a, b) => a.joinedAt.getTime() - b.joinedAt.getTime())
    .slice(0, 5);

  return {
    memberFamilies: memberships.length,
    familiesBySuburb,
    topVolunteers,
  };
}

// ── Unified Community + Rewards API ──

export async function getClubEvents(providerId: string): Promise<ClubEvent[]> {
  if (USE_MOCK) return mockGetClubEvents(providerId);
  return dbGetClubEvents(providerId);
}

export async function getClubMemberships(
  providerId: string
): Promise<ClubMembershipWithParent[]> {
  if (USE_MOCK) return mockGetClubMemberships(providerId);
  return dbGetClubMemberships(providerId);
}

export async function getClubMessages(
  clubId: string,
  limit?: number
): Promise<ClubMessageWithSender[]> {
  if (USE_MOCK) return mockGetClubMessages(clubId, limit);
  return dbGetClubMessages(clubId, limit);
}

export async function getRideRequests(
  filters?: RideRequestFilters
): Promise<RideRequestWithNames[]> {
  if (USE_MOCK) return mockGetRideRequests(filters);
  return dbGetRideRequests(filters);
}

export async function getRewardPoints(userId: string): Promise<RewardPoint[]> {
  if (USE_MOCK) return mockGetRewardPoints(userId);
  return dbGetRewardPoints(userId);
}

export async function getRewardBalance(userId: string): Promise<number> {
  if (USE_MOCK) return mockGetRewardBalance(userId);
  return dbGetRewardBalance(userId);
}

export async function getRewardRedemptions(
  userId: string
): Promise<RewardRedemption[]> {
  if (USE_MOCK) return mockGetRewardRedemptions(userId);
  return dbGetRewardRedemptions(userId);
}

export async function getClubStats(providerId: string): Promise<ClubStats> {
  if (USE_MOCK) return mockGetClubStats(providerId);
  return dbGetClubStats(providerId);
}

// ── Map View ──

export async function getProviderVerificationStatuses(): Promise<
  { providerId: string; status: string | null }[]
> {
  if (USE_MOCK) return mockGetProviderVerificationStatuses();
  return dbGetProviderVerificationStatuses();
}

export async function getProviderVouchCounts(): Promise<
  { providerId: string; count: number }[]
> {
  if (USE_MOCK) return mockGetProviderVouchCounts();
  return dbGetProviderVouchCounts();
}

export async function getSuburbDensity(): Promise<
  { suburb: string; count: number }[]
> {
  if (USE_MOCK) return mockGetSuburbDensity();
  return dbGetSuburbDensity();
}

// ── Community Contributions ──

export async function getCommunityContributions(
  filters?: import("./db/queries").CommunityContributionFilters
) {
  if (USE_MOCK) return mockGetCommunityContributions();
  return dbGetCommunityContributions(filters);
}

export async function getContributionById(id: string) {
  if (USE_MOCK) return mockGetContributionById();
  return dbGetContributionById(id);
}

export async function getContributionVouches(contributionId: string) {
  if (USE_MOCK) return mockGetContributionVouches();
  return dbGetContributionVouches(contributionId);
}

export async function getClubHealth(providerId: string) {
  if (USE_MOCK) return mockGetClubHealth();
  return dbGetClubHealth(providerId);
}

// ── Provider Portal ──

/** Get mock provider by userId (for USE_MOCK mode) */
function mockGetProviderByUserId(_userId: string) {
  // Return the first mock provider for testing
  return mockProviders[0] ?? null;
}

/** Get mock provider inquiries */
function mockGetProviderInquiries(_providerId: string, limit = 10) {
  // Return some sample inquiries for mock mode
  return [
    {
      id: "inq-mock-1",
      providerId: mockProviders[0]?.id ?? "mock-1",
      query: "soccer for 6 year old near Rondebosch",
      parentId: null,
      matchedAt: new Date(),
    },
    {
      id: "inq-mock-2",
      providerId: mockProviders[0]?.id ?? "mock-1",
      query: "after school art classes",
      parentId: null,
      matchedAt: new Date(Date.now() - 3600000),
    },
  ].slice(0, limit);
}

/** Get mock review count */
function mockGetProviderReviewCount(_providerId: string): number {
  return 3;
}

export async function getProviderByUserId(userId: string) {
  if (USE_MOCK) return mockGetProviderByUserId(userId);
  return dbGetProviderByUserId(userId);
}

export async function getProviderInquiries(providerId: string, limit?: number) {
  if (USE_MOCK) return mockGetProviderInquiries(providerId, limit);
  return dbGetProviderInquiries(providerId, limit);
}

export async function getProviderReviewCount(providerId: string): Promise<number> {
  if (USE_MOCK) return mockGetProviderReviewCount(providerId);
  return dbGetProviderReviewCount(providerId);
}

export async function createProviderUser(params: Parameters<typeof dbCreateProviderUser>[0]) {
  if (USE_MOCK) return { success: true, userId: params.userId };
  return dbCreateProviderUser(params);
}

export async function updateUserPassword(userId: string, passwordHash: string) {
  if (USE_MOCK) return true;
  return dbUpdateUserPassword(userId, passwordHash);
}

export async function getUserByEmail(email: string) {
  if (USE_MOCK) return null;
  return dbGetUserByEmail(email);
}
