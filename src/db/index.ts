import { neon, neonConfig } from "@neondatabase/serverless";
import { drizzle } from "drizzle-orm/neon-http";
import * as schema from "./schema";

// Errors where the request never reached the database (no DNS yet, network
// not up, connection refused or timed out). Retrying them cannot run a query twice.
const NOT_SENT = new Set(["ENOTFOUND", "EAI_AGAIN", "ECONNREFUSED", "UND_ERR_CONNECT_TIMEOUT"]);

function notSent(error: unknown): boolean {
  const code = (error as { cause?: { code?: string } })?.cause?.code;
  return code !== undefined && NOT_SENT.has(code);
}

// A dev server started before the network is ready, or a wake-up of the Neon
// compute, can fail the first request; try again a few times before failing the page.
async function fetchWithRetry(input: RequestInfo | URL, init?: RequestInit): Promise<Response> {
  for (let attempt = 0; ; attempt++) {
    try {
      return await fetch(input, init);
    } catch (error) {
      if (attempt >= 2 || !notSent(error)) throw error;
      await new Promise((resolve) => setTimeout(resolve, 300 * (attempt + 1)));
    }
  }
}

function createDb() {
  const url = process.env.DATABASE_URL;
  if (!url) {
    throw new Error(
      "DATABASE_URL is not set. Copy .env.example to .env.local and paste the Neon connection string.",
    );
  }
  neonConfig.fetchFunction = fetchWithRetry;
  return drizzle(neon(url), { schema });
}

let instance: ReturnType<typeof createDb> | undefined;

// Created on first use, so builds without DATABASE_URL still succeed.
export function getDb() {
  instance ??= createDb();
  return instance;
}

export { schema };
