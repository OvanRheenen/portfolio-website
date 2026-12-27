/**
 * CI only: creates the Payload tables in an empty throwaway Postgres so
 * `next build` can prerender pages. Payload pushes the schema on connect when
 * NODE_ENV is not production. Never run this against the live database.
 */
import { getPayload } from 'payload';
import config from '@payload-config';

const { hostname } = new URL(process.env.SUPABASE_URI ?? '');
if (hostname !== 'localhost' && hostname !== '127.0.0.1') {
  throw new Error(`push-schema: refusing to run against non-local database "${hostname}"`);
}

await getPayload({ config });
process.exit(0);
