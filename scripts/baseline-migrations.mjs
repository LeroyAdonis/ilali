// One-off baselining: every table in drizzle/0000..0004 already exists in the
// live Neon database (the schema was pushed, never migrated), so the migration
// journal is empty and `drizzle-kit migrate` tries to CREATE existing tables.
// This records each migration as applied WITHOUT running any DDL.
import { config } from "dotenv";
config({ path: "/root/ilali/.env.local" });

import crypto from "node:crypto";
import fs from "node:fs";
import { neon } from "@neondatabase/serverless";

const root = "/root/ilali/drizzle";
const journal = JSON.parse(fs.readFileSync(`${root}/meta/_journal.json`, "utf8"));
const sql = neon(process.env.DATABASE_URL);

await sql`CREATE SCHEMA IF NOT EXISTS drizzle`;
await sql`CREATE TABLE IF NOT EXISTS drizzle.__drizzle_migrations (
  id SERIAL PRIMARY KEY,
  hash text NOT NULL,
  created_at bigint
)`;

const existing = await sql`SELECT hash, created_at FROM drizzle.__drizzle_migrations ORDER BY created_at`;
console.log("existing rows:", existing.length);

for (const e of journal.entries) {
  const body = fs.readFileSync(`${root}/${e.tag}.sql`, "utf8");
  const hash = crypto.createHash("sha256").update(body).digest("hex");
  const already = existing.some((r) => String(r.created_at) === String(e.when));
  if (already) {
    console.log(`skip  ${e.tag} (already recorded)`);
    continue;
  }
  await sql`INSERT INTO drizzle.__drizzle_migrations (hash, created_at) VALUES (${hash}, ${e.when})`;
  console.log(`baselined ${e.tag}  when=${e.when}  hash=${hash.slice(0, 12)}…`);
}

const after = await sql`SELECT count(*)::int AS n FROM drizzle.__drizzle_migrations`;
console.log("journal rows now:", after[0].n);
