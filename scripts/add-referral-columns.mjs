// Add the referral fields the wizard collects but the table never had.
// Idempotent: safe to run repeatedly.
import { config } from "dotenv";
config({ path: "/root/ilali/.env.local" });
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
await sql`ALTER TABLE "referrals" ADD COLUMN IF NOT EXISTS "provider_category" text`;
await sql`ALTER TABLE "referrals" ADD COLUMN IF NOT EXISTS "provider_location" text`;
await sql`ALTER TABLE "referrals" ADD COLUMN IF NOT EXISTS "notes" text`;

const cols = await sql`
  SELECT column_name, is_nullable FROM information_schema.columns
  WHERE table_schema='public' AND table_name='referrals' ORDER BY ordinal_position`;
console.log(JSON.stringify(cols, null, 1));
