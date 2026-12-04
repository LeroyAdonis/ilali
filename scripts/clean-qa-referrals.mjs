// Remove QA rows created while testing the referral flow. Safe to re-run.
import { config } from "dotenv";
config({ path: "/root/ilali/.env.local" });
import { neon } from "@neondatabase/serverless";

const sql = neon(process.env.DATABASE_URL);
const del = await sql`DELETE FROM referrals WHERE referrer_email LIKE 'qa%@dwt.dev' RETURNING id`;
const left = await sql`SELECT count(*)::int AS n FROM referrals`;
console.log("deleted", del.length, "| rows left", left[0].n);
