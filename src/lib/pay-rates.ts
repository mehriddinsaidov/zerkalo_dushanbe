// Pay rates from Settings, for workers paid by percent or per m2.
// Stored in the `settings` table as JSON numbers: commission_percent (basis points), commission_per_m2 (diram per m2).
import "server-only";
import { sql } from "drizzle-orm";
import { getDb } from "@/db";

export const RATE_KEYS = { percent: "commission_percent", perM2: "commission_per_m2" } as const;

/** null means the admin has not set the rate yet. */
export type CurrentPayRates = { percent: number | null; perM2: number | null };

export async function getPayRates(): Promise<CurrentPayRates> {
  const { rows } = await getDb().execute<{ key: string; value: number }>(sql`
    SELECT key, (value #>> '{}')::int AS value FROM settings
    WHERE key IN (${RATE_KEYS.percent}, ${RATE_KEYS.perM2})`);
  const get = (key: string) => rows.find((r) => r.key === key)?.value ?? null;
  return { percent: get(RATE_KEYS.percent), perM2: get(RATE_KEYS.perM2) };
}

export async function savePayRates(percent: number, perM2: number): Promise<void> {
  await getDb().execute(sql`
    INSERT INTO settings (key, value) VALUES
      (${RATE_KEYS.percent}, to_jsonb(${percent}::int)),
      (${RATE_KEYS.perM2}, to_jsonb(${perM2}::int))
    ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = now()`);
}
