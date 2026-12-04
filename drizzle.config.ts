import type { Config } from "drizzle-kit";
import { config as loadEnv } from "dotenv";
import { resolve } from "node:path";

// drizzle-kit does not read Next.js env files. Load .env.local (and .env as a
// fallback) so DATABASE_URL is available without exporting it in the shell.
loadEnv({ path: resolve(process.cwd(), ".env.local") });
loadEnv({ path: resolve(process.cwd(), ".env") });

export default {
  schema: "./src/lib/db/schema.ts",
  out: "./drizzle",
  dialect: "postgresql",
  dbCredentials: {
    url: process.env.DATABASE_URL!,
  },
} satisfies Config;
