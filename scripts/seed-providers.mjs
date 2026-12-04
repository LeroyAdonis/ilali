#!/usr/bin/env node
// Import providers from data/providers.seed.json into Neon.
//
// Dry run by default: validates every entry, reads the database to decide
// insert/update/skip, prints the plan, and writes nothing.
//
// Apply (writes to the shared Neon database):
//   node scripts/seed-providers.mjs --apply --yes-i-know
//
// Idempotent: rows are matched on providers.slug (a unique column in
// src/lib/db/schema.ts). Missing slug = insert, existing slug = update,
// existing slug whose managed fields already match = skip.
import dotenv from "dotenv";
dotenv.config({ path: new URL("../.env.local", import.meta.url).pathname });
import { neon } from "@neondatabase/serverless";
import { readFileSync } from "node:fs";

const SEED_PATH = new URL("../data/providers.seed.json", import.meta.url);

// Keep in sync with src/app/recommend/page.tsx step 2 (the wizard category list).
const CATEGORIES = new Set([
  "arts-culture",
  "sports",
  "education",
  "music-lessons",
  "holiday-programs",
  "emotional-intelligence",
  "venues",
  "new-used-equipment",
  "educational-support",
  "volunteering",
  "school-open-days",
]);

const APPLY = process.argv.includes("--apply");
const CONFIRM = process.argv.includes("--yes-i-know");

function fail(message, code = 1) {
  console.error(`\nERROR: ${message}`);
  process.exit(code);
}

if (APPLY && !CONFIRM) {
  fail(
    "--apply writes to the database and also requires --yes-i-know. " +
      "Run with both flags, e.g. npm run seed:providers:apply. Nothing was written.",
    2
  );
}

let raw;
try {
  raw = readFileSync(SEED_PATH, "utf8");
} catch (err) {
  fail(`Could not read ${SEED_PATH.pathname}: ${err.message}`, 3);
}

let entries;
try {
  entries = JSON.parse(raw);
} catch (err) {
  fail(`Invalid JSON in ${SEED_PATH.pathname}: ${err.message}`, 3);
}

if (!Array.isArray(entries)) {
  fail("Seed file must contain a JSON array of provider entries.", 3);
}

const isNonEmptyString = (value) =>
  typeof value === "string" && value.trim() !== "";
const isNumeric = (value) =>
  (typeof value === "number" && Number.isFinite(value)) ||
  (typeof value === "string" &&
    value.trim() !== "" &&
    Number.isFinite(Number(value)));

const problems = [];
const seenSlugs = new Set();
let invalidEntries = 0;

entries.forEach((entry, index) => {
  const before = problems.length;
  const slugHint =
    entry && isNonEmptyString(entry.slug) ? ` (slug "${entry.slug}")` : "";
  const where = `entry ${index + 1}${slugHint}`;

  if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
    problems.push(`${where}: must be a JSON object`);
    invalidEntries++;
    return;
  }

  if (!isNonEmptyString(entry.name)) {
    problems.push(`${where}: "name" is required and must be a non-empty string`);
  }

  if (!isNonEmptyString(entry.slug)) {
    problems.push(`${where}: "slug" is required and must be a non-empty string`);
  } else {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.slug)) {
      problems.push(
        `${where}: "slug" must be lowercase kebab-case (letters, digits, hyphens)`
      );
    }
    if (seenSlugs.has(entry.slug)) {
      problems.push(`${where}: duplicate "slug" "${entry.slug}" in this batch`);
    }
    seenSlugs.add(entry.slug);
  }

  if (!isNonEmptyString(entry.category)) {
    problems.push(`${where}: "category" is required`);
  } else if (!CATEGORIES.has(entry.category)) {
    problems.push(
      `${where}: "category" "${entry.category}" is invalid; expected one of: ${[
        ...CATEGORIES,
      ].join(", ")}`
    );
  }

  if (!isNonEmptyString(entry.location)) {
    problems.push(
      `${where}: "location" (suburb) is required and must be non-empty`
    );
  }

  // Columns that are NOT NULL in src/lib/db/schema.ts.
  if (!isNonEmptyString(entry.description)) {
    problems.push(
      `${where}: "description" is required and must be a non-empty string`
    );
  }
  if (!isNonEmptyString(entry.providerName)) {
    problems.push(
      `${where}: "providerName" is required and must be a non-empty string`
    );
  }

  for (const key of ["lat", "lng"]) {
    if (entry[key] === undefined || entry[key] === null) continue;
    if (!isNumeric(entry[key])) {
      problems.push(`${where}: "${key}" must be numeric if present`);
      continue;
    }
    const value = Number(entry[key]);
    if (key === "lat" && (value < -90 || value > 90)) {
      problems.push(`${where}: "lat" must be between -90 and 90`);
    }
    if (key === "lng" && (value < -180 || value > 180)) {
      problems.push(`${where}: "lng" must be between -180 and 180`);
    }
  }

  if (!Number.isInteger(entry.ageMin)) {
    problems.push(`${where}: "ageMin" is required and must be an integer`);
  }
  if (!Number.isInteger(entry.ageMax)) {
    problems.push(`${where}: "ageMax" is required and must be an integer`);
  }
  if (
    Number.isInteger(entry.ageMin) &&
    Number.isInteger(entry.ageMax) &&
    entry.ageMin > entry.ageMax
  ) {
    problems.push(`${where}: "ageMin" cannot be greater than "ageMax"`);
  }
  if (!Number.isInteger(entry.priceValue) || entry.priceValue < 0) {
    problems.push(
      `${where}: "priceValue" is required and must be an integer >= 0 (cents)`
    );
  }
  if (
    entry.rating !== undefined &&
    entry.rating !== null &&
    (!isNumeric(entry.rating) || Number(entry.rating) < 0 || Number(entry.rating) > 5)
  ) {
    problems.push(`${where}: "rating" must be numeric between 0 and 5`);
  }
  if (
    entry.reviewCount !== undefined &&
    entry.reviewCount !== null &&
    (!Number.isInteger(entry.reviewCount) || entry.reviewCount < 0)
  ) {
    problems.push(`${where}: "reviewCount" must be an integer >= 0`);
  }
  if (
    entry.tags !== undefined &&
    entry.tags !== null &&
    (!Array.isArray(entry.tags) ||
      entry.tags.some((tag) => typeof tag !== "string"))
  ) {
    problems.push(`${where}: "tags" must be an array of strings`);
  }
  for (const key of ["featured", "isFree", "verified"]) {
    if (
      entry[key] !== undefined &&
      entry[key] !== null &&
      typeof entry[key] !== "boolean"
    ) {
      problems.push(`${where}: "${key}" must be a boolean`);
    }
  }

  if (problems.length > before) invalidEntries++;
});

if (problems.length > 0) {
  console.error(
    `Validation failed — refusing the whole batch (${problems.length} problem${
      problems.length === 1 ? "" : "s"
    }):`
  );
  for (const problem of problems) console.error(`  - ${problem}`);
  console.error(
    `\nSummary: 0 inserted, 0 updated, 0 skipped, ${invalidEntries} invalid (no database changes written)`
  );
  process.exit(1);
}

if (!process.env.DATABASE_URL) {
  fail("DATABASE_URL is not set (expected in .env.local).", 3);
}

function normalize(entry) {
  return {
    name: entry.name.trim(),
    slug: entry.slug.trim(),
    category: entry.category,
    description: entry.description.trim(),
    providerName: entry.providerName.trim(),
    location: entry.location.trim(),
    lat: entry.lat === undefined || entry.lat === null ? null : Number(entry.lat),
    lng: entry.lng === undefined || entry.lng === null ? null : Number(entry.lng),
    ageMin: entry.ageMin,
    ageMax: entry.ageMax,
    rating:
      entry.rating === undefined || entry.rating === null
        ? 0
        : Number(entry.rating),
    reviewCount: entry.reviewCount ?? 0,
    priceValue: entry.priceValue,
    priceLabel: entry.priceLabel ?? "per session",
    imageUrl: entry.imageUrl ?? null,
    phone: entry.phone ?? null,
    tags: entry.tags ?? [],
    featured: entry.featured ?? false,
    isFree: entry.isFree ?? false,
    verified: entry.verified ?? false,
  };
}

const NUMERIC_FIELDS = new Set([
  "lat",
  "lng",
  "ageMin",
  "ageMax",
  "rating",
  "reviewCount",
  "priceValue",
]);

const FIELD_MAP = [
  ["name", "name"],
  ["category", "category"],
  ["description", "description"],
  ["providerName", "provider_name"],
  ["location", "location"],
  ["lat", "lat"],
  ["lng", "lng"],
  ["ageMin", "age_min"],
  ["ageMax", "age_max"],
  ["rating", "rating"],
  ["reviewCount", "review_count"],
  ["priceValue", "price_value"],
  ["priceLabel", "price_label"],
  ["imageUrl", "image_url"],
  ["phone", "phone"],
  ["tags", "tags"],
  ["featured", "featured"],
  ["isFree", "is_free"],
  ["verified", "verified"],
];

function rowMatches(entry, row) {
  return FIELD_MAP.every(([entryKey, dbKey]) => {
    const left = entry[entryKey];
    const right = row[dbKey];
    if (entryKey === "tags") {
      const a = Array.isArray(left) ? left : [];
      const b = Array.isArray(right) ? right : [];
      return a.length === b.length && a.every((tag, i) => tag === b[i]);
    }
    if (NUMERIC_FIELDS.has(entryKey)) {
      const a = left === null || left === undefined || left === "" ? null : Number(left);
      const b = right === null || right === undefined || right === "" ? null : Number(right);
      return a === b;
    }
    if (typeof left === "boolean" || typeof right === "boolean") {
      return Boolean(left) === Boolean(right);
    }
    return String(left ?? "") === String(right ?? "");
  });
}

function toPgArray(values) {
  if (!values || values.length === 0) return "{}";
  const escaped = values.map(
    (value) =>
      `"${String(value).replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`
  );
  return `{${escaped.join(",")}}`;
}

const UPSERT_SQL = `
  INSERT INTO providers
    (name, slug, category, description, provider_name, location, lat, lng,
     age_min, age_max, rating, review_count, price_value, price_label,
     image_url, phone, tags, featured, is_free, verified)
  VALUES
    ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14,
     $15, $16, $17::text[], $18, $19, $20)
  ON CONFLICT (slug) DO UPDATE SET
    name = EXCLUDED.name,
    category = EXCLUDED.category,
    description = EXCLUDED.description,
    provider_name = EXCLUDED.provider_name,
    location = EXCLUDED.location,
    lat = EXCLUDED.lat,
    lng = EXCLUDED.lng,
    age_min = EXCLUDED.age_min,
    age_max = EXCLUDED.age_max,
    rating = EXCLUDED.rating,
    review_count = EXCLUDED.review_count,
    price_value = EXCLUDED.price_value,
    price_label = EXCLUDED.price_label,
    image_url = EXCLUDED.image_url,
    phone = EXCLUDED.phone,
    tags = EXCLUDED.tags,
    featured = EXCLUDED.featured,
    is_free = EXCLUDED.is_free,
    verified = EXCLUDED.verified,
    updated_at = now()
`;

function upsertParams(entry) {
  return [
    entry.name,
    entry.slug,
    entry.category,
    entry.description,
    entry.providerName,
    entry.location,
    entry.lat,
    entry.lng,
    entry.ageMin,
    entry.ageMax,
    entry.rating,
    entry.reviewCount,
    entry.priceValue,
    entry.priceLabel,
    entry.imageUrl,
    entry.phone,
    toPgArray(entry.tags),
    entry.featured,
    entry.isFree,
    entry.verified,
  ];
}

const sql = neon(process.env.DATABASE_URL);

let existingRows;
try {
  existingRows = await sql.query("SELECT * FROM providers");
} catch (err) {
  fail(`Could not read providers from the database: ${err.message}`, 3);
}
const existingBySlug = new Map(existingRows.map((row) => [row.slug, row]));

let dbCategories;
try {
  dbCategories = new Set(
    (await sql.query("SELECT id FROM categories")).map((row) => row.id)
  );
} catch (err) {
  fail(`Could not read categories from the database: ${err.message}`, 3);
}
const missingCategories = [
  ...new Set(entries.map((entry) => entry.category)),
].filter((category) => !dbCategories.has(category));
if (missingCategories.length > 0) {
  console.error(
    `\nWARNING: these category id(s) are not present in the categories table: ${missingCategories.join(
      ", "
    )}`
  );
  console.error(
    "providers.category has a foreign key to categories.id, so an apply would fail for these rows."
  );
  if (APPLY) {
    fail(
      "Refusing to apply — add the missing category rows first. Nothing was written.",
      1
    );
  }
}

const plan = entries.map((entry, index) => {
  const normalized = normalize(entry);
  const row = existingBySlug.get(normalized.slug);
  let kind;
  if (!row) kind = "insert";
  else if (rowMatches(normalized, row)) kind = "skip";
  else kind = "update";
  return { kind, entry: normalized, index };
});

console.log(
  `${APPLY ? "APPLY" : "DRY RUN"} — ${entries.length} entr${
    entries.length === 1 ? "y" : "ies"
  } from data/providers.seed.json\n`
);
for (const item of plan) {
  const verb =
    item.kind === "insert" ? "INSERT" : item.kind === "update" ? "UPDATE" : "SKIP";
  console.log(
    `[${verb}] ${item.entry.name} — slug=${item.entry.slug}, category=${item.entry.category}, location=${item.entry.location}`
  );
}

let inserted = 0;
let updated = 0;
let skipped = 0;
let failed = 0;

if (APPLY) {
  for (const item of plan) {
    if (item.kind === "skip") {
      skipped++;
      continue;
    }
    try {
      await sql.query(UPSERT_SQL, upsertParams(item.entry));
      if (item.kind === "insert") inserted++;
      else updated++;
    } catch (err) {
      failed++;
      console.error(`  x ${item.entry.slug}: ${err.message}`);
    }
  }
} else {
  inserted = plan.filter((item) => item.kind === "insert").length;
  updated = plan.filter((item) => item.kind === "update").length;
  skipped = plan.filter((item) => item.kind === "skip").length;
}

console.log(
  `\nSummary: ${inserted} inserted, ${updated} updated, ${skipped} skipped, 0 invalid (${
    APPLY ? "applied" : "dry run — no changes written"
  })`
);

if (failed > 0) {
  console.error(`\n${failed} row(s) failed to write.`);
  process.exit(1);
}
