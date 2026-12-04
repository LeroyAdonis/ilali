# Seeding providers

`scripts/seed-providers.mjs` imports provider rows from `data/providers.seed.json`
into the Neon database. It is **dry-run by default** and is safe to run at any time.

> **Warning:** `npm run seed:providers:apply` writes to the shared Neon database used
> by preview/production. Do not run it against data that is still under review.
> The plain `npm run seed:providers` command never writes.

## How matching works

The `providers` table has a unique `slug` column (`src/lib/db/schema.ts`), so the
importer is idempotent on `slug`:

- **insert** — no row with that `slug` exists.
- **update** — a row with that `slug` exists and one or more managed fields differ.
- **skip** — a row with that `slug` exists and every managed field already matches.

Re-running the importer therefore never creates duplicate rows.

## JSON shape

The seed file must be a JSON array. Each entry is an object. Fields marked
**required** must be present; the rest are optional and fall back to the defaults
shown.

| Field | Type | Required | Notes |
|---|---|---|---|
| `name` | string | yes | Display name |
| `slug` | string | yes | Unique, lowercase kebab-case |
| `category` | string | yes | Must be one of the `recommend` wizard categories (see below) |
| `description` | string | yes | Not null in the schema |
| `providerName` | string | yes | Contact / operator name |
| `location` | string | yes | Suburb / location, non-empty |
| `lat` | number | no | Numeric if present, -90..90 |
| `lng` | number | no | Numeric if present, -180..180 |
| `ageMin` | integer | yes | Minimum age |
| `ageMax` | integer | yes | Maximum age, `>= ageMin` |
| `rating` | number | no | Default `0`, 0..5 |
| `reviewCount` | integer | no | Default `0` |
| `priceValue` | integer | yes | Price in cents, `>= 0` |
| `priceLabel` | string | no | Default `"per session"` |
| `imageUrl` | string | no | Default `null` |
| `phone` | string | no | Default `null` (E.164, e.g. `+27...`) |
| `tags` | string[] | no | Default `[]` |
| `featured` | boolean | no | Default `false` |
| `isFree` | boolean | no | Default `false` |
| `verified` | boolean | no | Default `false` |

Valid `category` values are the step-2 list in
`src/app/recommend/page.tsx`: `arts-culture`, `sports`, `education`,
`music-lessons`, `holiday-programs`, `emotional-intelligence`, `venues`,
`new-used-equipment`, `educational-support`, `volunteering`, `school-open-days`.

> The `providers.category` column has a foreign key to `categories.id`. Before an
> apply, the importer checks that every category in the seed file exists in the
> `categories` table; it refuses the batch if any are missing. (The current DB has
> `arts-culture`, `sports`, `education`, `emotional-intelligence`,
> `holiday-programs`, and `music-lessons`.)

## Worked example

`data/providers.seed.json`:

```json
[
  {
    "name": "Example Swim School (placeholder)",
    "slug": "example-swim-school-placeholder",
    "category": "sports",
    "description": "Placeholder entry used to test the provider importer.",
    "providerName": "Example Provider (placeholder)",
    "location": "Claremont",
    "lat": -33.9806,
    "lng": 18.4647,
    "ageMin": 5,
    "ageMax": 12,
    "priceValue": 15000,
    "priceLabel": "per session",
    "tags": ["placeholder", "swimming"]
  }
]
```

The example entries shipped in the repo are deliberately named `(placeholder)`.
Replace them with real, verified provider data before applying.

## Dry run

```bash
npm run seed:providers
# or
node scripts/seed-providers.mjs
```

This validates every entry first. If anything is wrong it prints **every** problem
at once, exits non-zero, and touches nothing. If the file is valid it reads the
database (read-only) to decide insert/update/skip, prints the plan, and exits 0
without writing.

## Apply

```bash
npm run seed:providers:apply
# equivalent to:
node scripts/seed-providers.mjs --apply --yes-i-know
```

`--apply` alone is refused; both `--apply` and `--yes-i-know` are required. After
writing, it prints the final summary: inserted / updated / skipped / invalid.

## Verification without writing

```bash
node scripts/seed-providers.mjs
```

Compare `SELECT count(*) FROM providers` before and after — it must not change.
