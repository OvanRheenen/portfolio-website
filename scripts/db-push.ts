/**
 * Owner only: changes the live tables to match src/collections and src/globals.
 * `pnpm dev` only does that for a local database.
 * Payload asks for a second confirmation before anything that would lose data.
 */
import { createInterface } from 'node:readline/promises';

// With a local database for development, the live one is in LIVE_SUPABASE_URI.
const uri = process.env.LIVE_SUPABASE_URI || process.env.SUPABASE_URI;
if (!uri) throw new Error('db-push: SUPABASE_URI is not set');
const { hostname } = new URL(uri);

if (!process.stdin.isTTY) {
  throw new Error('db-push: run this in a terminal, it needs your confirmation');
}
const prompt = createInterface({ input: process.stdin, output: process.stdout });
const answer = await prompt.question(`Change the tables on ${hostname} to match the code? (y/N) `);
prompt.close();
if (answer.trim().toLowerCase() !== 'y') {
  console.log('Nothing changed.');
  process.exit(0);
}

// src/payload.config.ts reads both, so set them before it loads.
process.env.SUPABASE_URI = uri;
process.env.PUSH_SCHEMA = 'true';
const { getPayload } = await import('payload');
const { default: config } = await import('@payload-config');
await getPayload({ config });
console.log(`The tables on ${hostname} match the code.`);
process.exit(0);
