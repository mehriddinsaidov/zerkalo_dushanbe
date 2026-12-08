// Creates a user, or resets the password of an existing one.
//
//   npm run create-user -- --name "Мехриддин" --phone "+992 92 123 45 67" --role owner
//   npm run create-user -- --name "Усто" --phone 921112233 --role master --commission percent:30
//   npm run create-user -- --name "Усто 2" --phone 921114455 --role master --commission per_m2:15
//
// --commission percent:30 means 30% of the order profit; per_m2:15 means 15 somoni per m2.
// The password is asked for in the terminal and is not shown.
import { parseArgs } from "node:util";
import { createInterface } from "node:readline";
import { Writable } from "node:stream";
import { neon } from "@neondatabase/serverless";
import { hashPassword, MIN_PASSWORD_LENGTH } from "../src/lib/password.ts";
import { normalizePhone } from "../src/lib/phone.ts";

const ROLES = ["owner", "admin", "master", "client"] as const;

function fail(message: string): never {
  console.error(message);
  process.exit(1);
}

function parseCommission(value: string | undefined): { type: string; value: number } | null {
  if (!value) return null;
  const match = /^(percent|per_m2):(\d+(?:\.\d{1,2})?)$/.exec(value);
  if (!match) fail('--commission must look like "percent:30" or "per_m2:15".');
  const amount = Number(match[2]);
  // percent -> basis points (30 -> 3000); per_m2 -> diram (15 somoni -> 1500)
  return { type: match[1], value: Math.round(amount * 100) };
}

function askHidden(question: string): Promise<string> {
  let muted = false;
  const output = new Writable({
    write(chunk, _encoding, callback) {
      if (!muted) process.stdout.write(chunk);
      callback();
    },
  });
  const rl = createInterface({ input: process.stdin, output, terminal: true });
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write("\n");
      resolve(answer);
    });
    muted = true;
  });
}

async function main() {
  try {
    process.loadEnvFile(".env.local");
  } catch {
    // use variables already in the environment
  }
  const url = process.env.DATABASE_URL;
  if (!url) fail("DATABASE_URL is not set. Put it in .env.local first.");

  const { values } = parseArgs({
    options: {
      name: { type: "string" },
      phone: { type: "string" },
      role: { type: "string" },
      commission: { type: "string" },
    },
  });

  const name = values.name?.trim();
  if (!name) fail("--name is required.");
  const phone = normalizePhone(values.phone ?? "");
  if (!phone) fail("--phone must be a Tajik number, e.g. +992 92 123 45 67.");
  const role = values.role as (typeof ROLES)[number];
  if (!ROLES.includes(role)) fail(`--role must be one of: ${ROLES.join(", ")}.`);
  const commission = parseCommission(values.commission);
  if (commission && role !== "master") fail("--commission is only for masters.");

  const password = await askHidden(`Password for ${name} (${phone}): `);
  if (password.length < MIN_PASSWORD_LENGTH) {
    fail(`Password must be at least ${MIN_PASSWORD_LENGTH} characters.`);
  }
  const again = await askHidden("Repeat password: ");
  if (again !== password) fail("Passwords do not match.");

  const sql = neon(url);
  const passwordHash = await hashPassword(password);
  const rows = await sql`
    INSERT INTO users (name, phone, role, password_hash, commission_type, commission_value)
    VALUES (${name}, ${phone}, ${role}, ${passwordHash},
            ${commission?.type ?? null}, ${commission?.value ?? null})
    ON CONFLICT (phone) DO UPDATE SET
      name = EXCLUDED.name,
      role = EXCLUDED.role,
      password_hash = EXCLUDED.password_hash,
      commission_type = COALESCE(EXCLUDED.commission_type, users.commission_type),
      commission_value = COALESCE(EXCLUDED.commission_value, users.commission_value),
      active = true
    RETURNING id, (xmax = 0) AS created`;

  const { id, created } = rows[0] as { id: number; created: boolean };
  console.log(`${created ? "Created" : "Updated"} ${role} #${id}: ${name} (${phone})`);
}

main().catch((error) => fail(error instanceof Error ? error.message : String(error)));
