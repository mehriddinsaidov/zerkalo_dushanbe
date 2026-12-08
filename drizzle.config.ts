import { defineConfig } from "drizzle-kit";

// drizzle-kit does not read .env.local by itself.
try {
  process.loadEnvFile(".env.local");
} catch {
  // fall back to variables already in the environment
}

export default defineConfig({
  dialect: "postgresql",
  schema: "./src/db/schema.ts",
  out: "./drizzle",
  dbCredentials: { url: process.env.DATABASE_URL! },
});
