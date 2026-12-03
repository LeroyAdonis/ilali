# ILALI — Strategic Redirection Spec

**Source:** Leroy & George meeting, 25 September 2026. The transcript is held privately (it carries personal
contact details) and is not committed to this public repo; cite it as `George transcript 2026-09-25`.
**Status:** Draft v1 — extracted from the transcript, not invented. Anything not in the meeting is marked
**OPEN** and belongs to George.
**Branch:** `feat/ilali-strategic-redirection`.

---

## 0. One line

ILALI stops being a directory of activities you search and becomes **a map of the extramural ecosystem that the
community builds, corrects and keeps current** — starting with the West Coast arts and culture sector.

---

## 1. The shift

George's framing, in his words: *"If you imagine ILALI as you built it to now is what you get access to once
you've given a referral."*

| Old model (today) | New model (this branch) |
| --- | --- |
| A directory we populate | A map the community populates |
| Provider fills a form, then never returns | Provider is recommended, claims a drafted profile, then keeps it current for reward |
| Marketing and direct sales acquire supply | Referral campaigns map a whole area in days |
| Listings and advertising are the product | Listings are the floor; marketplace, admin tools and community are the product |
| Value decays after launch | Value compounds with every contribution (Wikipedia model) |

The competitive read from the meeting: Mom's Directory proves the demand. It is *"proof that there's a need"*,
not a threat. It loses because the information goes stale — *"most directories fail because the information
isn't kept up to date."* ILALI's edge is the maintenance loop, not the listing page.

---

## 2. The referral loop (the core mechanic)

Five steps, straight from the meeting:

1. **Pick a geographical area.** A town, a suburb, a sector (West Coast arts and culture first).
2. **Run a focused one-week campaign.** *"We're engaging you in a one week campaign. We want to map as many
   arts and culture service providers and venues this week."*
3. **Incentivise the contribution.** The example given: a R10,000 voucher for the local shopping mall, awarded
   by random draw to participants. Points or badges may substitute or stack.
4. **Auto-create draft profiles.** A recommendation becomes a draft provider or activity record — no form for
   the provider to fill before they exist on the map.
5. **Let the provider claim and complete it.** *"The second you've been referred, you can claim your profile."*

Then the loop closes: **referring others earns more.** *"If you refer somebody else, you'll get more. There's got
to be a real dynamism to that entire process so that you can map out a whole section in a short period of time."*

**The bar George set:** *"The only way we're going to succeed with ILALI is that we truly capture, like, the
southern suburbs in three weeks."* Speed of coverage is the metric, not traffic.

### 2.1 What a recommendation must capture

Minimum viable referral (the on-ramp is a photo or two, not a form):

- Who/what it is (name, activity or venue)
- Where it is (area, or a pin)
- Who recommended it (for attribution, rewards and trust)
- Optional: a photo, a poster, a social handle, a phone number

Everything else is deferred to progressive onboarding (§3).

---

## 3. Progressive, gamified onboarding

The rule from the meeting, applied to Belleville Connect and adopted here: **five questions max.**

- **Round one:** the five essential questions. Name, category, area, contact, one photo.
- **Round two:** offered on the next visit, not demanded up front — website, socials, hours, age range, price
  band. Rewarded: *"We're going to put 100 points into your account or we're going to give you a star."*
- **Round three and beyond:** keep asking, keep rewarding, never block the profile from going live.
- **AI-assisted intake:** upload a poster or a photo and the system extracts the details and drafts the profile
  for review and approval. Leroy's existing image-upload flow is the seed of this.

Design intent: *"make contributing to ILALI feel like participating in a community-building exercise rather than
completing an administrative task."*

**OPEN:** exact point values, badge taxonomy, and whether rewards are redeemable or status-only.

---

## 4. Live mapping (the differentiator)

The model is explicitly **Wikipedia plus Google Maps**: value that grows because the community keeps it true.

What the map must hold:

- Providers, venues, clubs and activities, pinned.
- Provider location and affiliation changes over time (the coach who leaves Grove Primary — *"the map needs to
  shift"*).
- Practical ground truth: entrances, parking, tournament logistics. *"I'm at this tournament. Here's how you
  enter."*
- **Google Maps / Google Business Profile integration** — George named it directly.
- Community contribution and correction by parents, providers and enthusiasts, with incentive to keep it
  accurate.

The city's own words, relayed by George: *"If you can create live mapping that is easily accessible, you will
win."* Live, accessible, and maintained is the whole brief.

**OPEN:** data model for venue ground-truth notes, moderation policy for corrections, Google API cost ceiling.

---

## 5. Rewards and community functionality

Named in the meeting as what separates ILALI from a directory:

- **Ubuntu Rewards** — the existing points programme; becomes the currency of contribution.
- **Lift clubs** — coordinating transport between families going to the same activity.
- **Shared resources** — gear, kit, equipment between families and providers.
- **Vouchers and draws** — the pilot campaign incentive (R10,000 mall voucher, random draw).
- **Badges** — status for people who map and maintain.

**OPEN:** whether Ubuntu Rewards is redeemable now or a pilot concept.

---

## 6. West Coast arts and culture pilot

The first real test, and the reason this branch exists:

- **Partner:** ASSITEJ (already an ILALI sponsor), via **Llewelyn**, who wants the West Coast arts and culture
  sector mapped.
- **Client framing:** *"Let's test it with Llewelyn and see him as our client."*
- **Geography:** West Coast towns, Saldanha through to the Cederberg.
- **Deadline pressure:** George wants this moving before the **December holidays**, and a launch *"towards the end
  of the year."*
- **Sequencing:** George writes the referral and mapping workflow brief; Leroy explores the gamified onboarding
  and what can be implemented quickly; then a working session to refine.
- **Cadence:** weekly meetings until it ships.

---

## 7. What the landing page must do

The page is the campaign's front door, not a brochure. It must, in order:

1. **Say what ILALI is in one line** — a map of the extramural world, built by the people who live in it.
2. **Make the visitor a cartographer** — primary action is *add someone you know*, not *browse*.
3. **Explain the loop** — recommend, we draft it, they claim it, everyone keeps it current.
4. **Show the map as proof** — a real map, pins, towns, coverage. The map is the hero image.
5. **Make the reward legible** — points, badges, the pilot draw.
6. **Speak to providers separately** — claim your profile, five questions, tools beyond listings.
7. **Name the pilot** — West Coast, ASSETJ, December. Local, specific, real.

Constraints: keep the existing ILALI palette; mobile-first; no invented traction numbers (label anything
projected as a pilot target).

---

## 8. Metrics that matter

- **Coverage velocity** — providers mapped per town per week. The southern-suburbs-in-three-weeks bar.
- **Claim rate** — % of drafted profiles claimed by their provider.
- **Completion rate** — % that finish round two.
- **Update rate** — corrections and edits per month after launch (the Wikipedia test).
- **Referral k-factor** — referrals generated per referrer.
- **Live map usage** — map opens vs listing views.

Traffic is not the north star. Coverage and freshness are.

---

## 9. Non-goals for this branch

- No backend rewiring, payments, or booking flow yet. Design and landing page first.
- No replacement of the existing brand palette.
- No new marketplace categories outside the pilot sector.
- No claim of traction that does not exist.

---

## 10. Actions from the meeting

| Action | Owner | State |
| --- | --- | --- |
| Brief for the referral and mapping workflow | George | Awaiting |
| Gamified onboarding + technical implementation | Leroy | This branch |
| Follow up West Coast with Llewelyn | George | Awaiting |
| Refine workflow in a working session | Both | Pending |
| Weekly meeting rhythm | Both | Agreed |
| Funding for implementation and capacity | George | From October |
| KitFix vision and business brief | George | End of October |
