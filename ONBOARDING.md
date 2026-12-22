# ILALI — Developer Onboarding (Nelson)

> **Goal:** Get you running locally, pushing to preview, and merging to `main` in under 30 minutes.
> **Stack:** Next.js 16 (App Router) + React 19 + TypeScript + Tailwind v4 + Drizzle/Neon + Inngest + Better Auth

---

## 1. Prerequisites (one-time)

| Tool | Version | Install |
|------|---------|---------|
| Node | 20+ (LTS) | `fnm install 20` or `nvm install 20` |
| pnpm | 9+ | `corepack enable && corepack prepare pnpm@latest --activate` |
| Git | — | `git --version` |
| VS Code | — | Extensions: **ESLint**, **Prettier**, **Tailwind CSS IntelliSense**, **TypeScript Hero** |

---

## 2. Clone & Install

```bash
# 1. Clone (you have write access to digitalwavetech/ilali)
git clone git@github.com:digitalwavetech/ilali.git
cd ilali

# 2. Install deps
pnpm install

# 3. Verify build passes
pnpm build
```

---

## 3. Environment Variables

**Copy the template:**
```bash
cp .env.example .env.local   # (create .env.example from .env.local if missing)
```

**Required keys (ask Leroy for values — stored in 1Password "Ilali Dev" vault):**

| Key | Source | Purpose |
|-----|--------|---------|
| `DATABASE_URL` | Neon (shared dev branch) | Postgres via Drizzle |
| `BETTER_AUTH_SECRET` | Generate: `openssl rand -base64 32` | Auth encryption |
| `RESEND_API_KEY` | Resend dashboard | Transactional email |
| `INNGEST_EVENT_KEY` | Inngest dev server | Background jobs |
| `INNGEST_SIGNING_KEY` | Inngest dev server | Webhook verification |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | Client-side URLs |

**Optional (for full features):**
| Key | Source |
|-----|--------|
| `GOOGLE_MAPS_API_KEY` | Google Cloud (map page) |
| `LEAFLET_TILE_URL` | Defaults to Carto Positron |

**Start Inngest dev server (separate terminal):**
```bash
npx inngest-cli dev
```

---

## 4. Database (Drizzle + Neon)

```bash
# Push schema to shared dev branch
pnpm drizzle-kit push

# Seed demo providers (optional)
pnpm seed:providers
pnpm seed:providers:apply   # --apply --yes-i-know
```

**Schema lives in:** `src/lib/db/schema.ts` — **do not edit migrations directly.**

---

## 5. Run Locally

```bash
# Terminal 1: Next.js dev server
pnpm dev

# Terminal 2: Inngest (if not already running)
npx inngest-cli dev
```

Open **http://localhost:3000** — you should see the ILALI landing page with the hero map.

---

## 6. Design System (Non-Negotiable)

**Tokens only — no raw hex in components.**
All colours, fonts, spacing live in `src/app/globals.css` under `@theme inline`.

| Category | Token Examples |
|----------|----------------|
| Surfaces | `--color-paper` `#FFFFFD`, `--color-paper-warm` `#FBF8F2` |
| Content | `--color-ink` `#10312E`, `--color-ink-soft` `#2F4A46`, `--color-ink-faint` `#5C6B68` |
| Accents | `--color-teal` `#25AFAF`, `--color-teal-deep` `#0D9488`, `--color-gold` `#F6A629`, `--color-purple` `#81548D` |
| Fonts | `--font-display` `Bricolage Grotesque`, `--font-sans` `Inter`, `--font-mono` `Space Mono` |

**Usage in components:**
```tsx
// ✅ Good
className="bg-paper text-ink-soft border-ink/10"

// ❌ Bad
className="bg-[#fffffd] text-[#2f4a46]"
```

**Read the full spec:** `DESIGN.md` (root) + `src/app/globals.css`.

---

## 7. Git Workflow (Trunk-Based, Feature Ownership)

```
main (protected, auto-deploy on green)
  ├─ nelson/referral-engine    ← You own, force-push OK
  ├─ nelson/claim-flow
  ├─ nelson/rewards-ledger
  ├─ leroy/infra
  ├─ leroy/design-system
  └─ leroy/shared-types
```

### Your Branches
- **Naming:** `nelson/<feature-slug>` (e.g., `nelson/referral-engine`)
- **Ownership:** You merge your own branches **after gates pass**.
- **Force-push:** Allowed on your branches only.

### Gates (Automated — No Human Bottleneck)

| Gate | Trigger | Blocks Merge? |
|------|---------|---------------|
| **Pre-push** | Husky → `pnpm lint && pnpm typecheck && pnpm test:unit` | Yes (local) |
| **PR opened** | GitHub Actions → Playwright E2E + axe-core a11y + visual diff (Chromatic) on preview deploy | Yes (CI) |
| **Merge** | Green CI + **1 approval (Leroy)** + no failing a11y | Yes |
| **Post-merge** | Auto-deploy staging → smoke test → promote prod | No (auto) |

### Cross-Cutting PRs (Require Pair Review)
- `leroy/design-system` — design token changes
- `leroy/infra` — build, CI, deploy config
- `leroy/shared-types` — TypeScript types shared across features
- Convex/Drizzle schema changes

---

## 8. Task Management (Linear)

**Board:** `Ilali M1-M2` (Linear project)
- **Columns:** `Backlog` → `Ready` → `In Progress` → `In Review` → `Done`
- **You pick** from `Ready` — no assignment needed.
- **Issue = PR** — every issue gets a branch, PR, merge.

**Daily Async Standup** (post in `#ilali-dev` Telegram/Slack):
```
Done: <what shipped>
Doing: <current branch>
Blocked: <what needs help>
```

**Weekly Sync** — Friday 30 min call (Leroy + Nelson): velocity, unblock, reprioritise.

---

## 9. Code Review Checklist (Pinned in Repo)

Every PR must pass:

- [ ] **Types strict** — no `any`, no `@ts-ignore`
- [ ] **Design tokens only** — no hardcoded colors/spacing/radius
- [ ] **A11y clean** — semantic HTML, focus states, axe-core 0 violations
- [ ] **Tests** — unit (`pnpm test:unit`) + 1 E2E happy path (`pnpm test:e2e`)
- [ ] **No noise** — no `console.log`, no `TODO` in merged code
- [ ] **Spec aligned** — implementation matches `docs/SPEC.md` milestone

---

## 10. Hermes / AI Agent Setup (Your Profile)

**Separate profile = your own AI credits, your own memory, your own tools.**

```bash
# On YOUR machine
hermes profile create nelson
# Symlink shared ilali skill
ln -s ~/.hermes/skills/ilali ~/.hermes/profiles/nelson/skills/ilali
```

**Add your own API keys (your bill, your rate limits):**
```bash
hermes config set providers.openrouter.api_key "sk-or-YOUR_KEY"
hermes config set model "openrouter/deepseek-chat:free"   # or nemotron:free
```

**Free models on OpenRouter (Dec 2026):**
- `deepseek/deepseek-chat:free`
- `z-ai/glm-4.5:free`
- `nvidia/nemotron-3-ultra:free` (same as Leroy's primary, rate-limited)
- `qwen/qwen-2.5-coder:free`

**Opencode lane (parallel coding):**
```bash
# Leroy runs this once to create your lane
run-agent lane add nelson --model nemotron-3-ultra --budget 50000
```

---

## 11. Preview Deploys

Every PR → **`preview-ilali-<branch>.vercel.app`** (auto).
- Check your PR for the "Preview" link.
- Share with Leroy for visual review.

---

## 12. Key Files Map

| Area | Path |
|------|------|
| Design tokens | `src/app/globals.css` (`@theme inline`) |
| Design spec | `DESIGN.md` (root) |
| Product spec | `docs/SPEC.md` (milestones M1-M10) |
| DB schema | `src/lib/db/schema.ts` |
| Auth | `src/lib/auth.ts` + `src/lib/auth-client.ts` |
| Inngest functions | `src/inngest/` |
| Components | `src/components/` |
| Pages (App Router) | `src/app/` |
| Utils / constants | `src/lib/constants.ts`, `src/lib/utils.ts` |
| Tests | `src/lib/__tests__/`, `tests/` (Playwright) |
| CI/CD | `.github/workflows/` |

---

## 13. First Week Checklist

- [ ] Clone, `pnpm install`, `pnpm dev` → localhost:3000 loads
- [ ] Inngest dev server running
- [ ] Database seeded (`pnpm seed:providers:apply`)
- [ ] Create branch `nelson/onboarding-test`, make a trivial change (e.g., update a tooltip), open PR
- [ ] Watch CI gates pass, get Leroy approval, merge
- [ ] Verify preview deploy → prod promote
- [ ] Set up Hermes profile + OpenRouter key
- [ ] Join `#ilali-dev` Telegram/Slack
- [ ] Read `docs/SPEC.md` (M1: Referral Engine + Draft Profiles)
- [ ] Pick first issue from Linear `Ready` column

---

## 14. Contacts

| Role | Person | Channel |
|------|--------|---------|
| Tech Lead / Reviewer | Leroy | Telegram DM / `#ilali-dev` |
| Product / Spec Owner | George | Weekly sync (Fri) |
| Design / Brand | Leroy | `DESIGN.md` + Figma (ask for link) |
| ASSITEJ / Pilot Partner | Llewelyn | Via George |

---

## 15. Questions?

**Ask in `#ilali-dev`** — no question too small. The only bad question is the one you didn't ask and wasted half a day on.

---

*Welcome to the crew. Let's map the West Coast.* 🗺️