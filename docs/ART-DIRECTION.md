# ILALI — Art Direction: The Living Map

**Derived from:** George's 25 Sept brief (`docs/SPEC.md`). **Palette:** unchanged ILALI.
**Rule:** this document describes a *cartographic* product. If a screen could belong to any SaaS, it is wrong.

---

## 1. The one idea

**ILALI is a map that people draw.** The visual language is therefore cartography, not software: terrain,
survey marks, pins, coordinates, hand annotations in the margins. The product's promise — this map keeps
getting truer — should be visible before a word is read.

The hero image is **the map itself**. Not a stock photo of children, not a gradient, not an abstract blob.
A real stretch of coastline with real towns and pins that land.

---

## 2. Palette (existing, reused)

| Token | Value | Job on this page |
| --- | --- | --- |
| `paper` | `#FFFFFD` | The map ground |
| `paper-warm` | `#FBF8F2` | Land mass / section alternation |
| `ink` | `#10312E` | Type, coastline, pin cores |
| `teal` / `teal-deep` | brand teal | Water, live states, primary action |
| `gold` | `#F6A629` | **Pins and rewards.** Gold means "newly added". |
| `purple` | `#81548D` | Secondary sector accent (arts and culture) |
| `orange` | `#ED682F` | Urgency sparingly: deadlines, the pilot week |

Gold is disciplined: it appears on new pins, reward chips, and the draw. Nowhere else.

---

## 3. Type

- **Display:** Bricolage Grotesque, tight tracking, sentence case for headlines. Never all-caps headlines.
- **Body:** Inter. 16–18px, 1.6 line height, max 68 characters.
- **Data voice:** Space Mono for coordinates, counts, town names, timestamps, and map labels. This is what makes
  the page read as a *map* rather than a website.

Where mono appears: pin labels (`SALDANHA · 33.01°S`), counters (`847 providers`), the referral step numbers
(`01 — RECOMMEND`), and the pilot strip.

---

## 4. The map

- **Ground:** `paper-warm` with a 24px dot grid at 6% ink — survey paper, not a dashboard grid.
- **Water:** teal at 8–12% with a single solid coastline stroke in ink at 1.5px.
- **Pins:** 10px circle, ink core, gold ring when new (< 7 days), teal ring when claimed. Pin hover raises the
  label in mono.
- **Land masses and roads:** hairline, 1px, ink at 12%. Never filled shapes with shadows.
- **Annotations:** a handful of hand-placed mono notes at 10px with a 1px leader line — `parking`, `entrance on
  the side street`, `nets up on Saturdays`. These are the soul of the page; they prove ground truth.
- **Motion:** pins drop in sequence on load (40ms apart, 400ms each, cubic-bezier(0.16,1,0.3,1)); a coverage
  ring expands from a newly mapped town. Reduced motion: pins are simply present.

No tile server, no Leaflet dependency for the landing page. A hand-built SVG is faster, sharper, and always
renders in a headless browser.

---

## 5. Layout contract (must hold at 1440 × 900)

- One container: `max-width: 1280px`, centred, 80px margins at 1440.
- Nav overlays the hero. Hero ends exactly at the fold.
- Every following section is exactly one screen (900px), content vertically centred.
- Closing section is a full-screen footer.
- Mobile: sections size to content, 40px block padding, no fixed heights, no overflow.

---

## 6. Section-by-section intent

| # | Section | The feeling it must produce |
| --- | --- | --- |
| 1 | Hero + map | "This is a real place and I can add to it." |
| 2 | Why directories die | "Every other directory I've used went stale. This one has a plan." |
| 3 | The loop (4 steps) | "I could do step one in under a minute." |
| 4 | Coverage / pilot strip | "The West Coast is happening now, and I can see it." |
| 5 | Rewards | "Contributing is recognised, not extracted." |
| 6 | For providers | "I don't have to fill in a form to exist here." |
| 7 | Closing: nominate a town | "I want my town mapped next." |

---

## 7. Copy rules

- Plain English. No "seamless", "unlock", "empower", "journey", "revolutionise".
- Verbs are contributions: **add, claim, correct, map, nominate**.
- Numbers are labelled. `Pilot target` is written, not implied.
- One metaphor per section maximum. The map is the metaphor; do not layer three more on top.
- Never promise a booking flow, payments, or a feature that does not exist yet.

---

## 8. Anti-patterns (banned)

- Stock photography as the hero, or any photo where the map should be.
- Gradient blobs, three-column icon circles, centre-aligned body copy.
- Emoji as icons (the 🛡️ renders as an empty box without an emoji font).
- Invented traction: "12,034 families" when the pilot has not launched.
- Cards with shadow + radius + border all at once.
- A dark-mode-only palette; ILALI is light-first paper.
