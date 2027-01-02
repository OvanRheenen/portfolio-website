/**
 * Replaces the local database (SUPABASE_URI) with a copy of the live one
 * (LIVE_SUPABASE_URI), which is only read. Needs the Postgres command line tools.
 */
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { isLocalDatabase } from '@/database';

const { SUPABASE_URI: local, LIVE_SUPABASE_URI: live } = process.env;
if (!local || !isLocalDatabase(local)) {
  throw new Error('db-pull: SUPABASE_URI must point at a database on localhost, because it gets overwritten');
}
if (!live) throw new Error('db-pull: LIVE_SUPABASE_URI is not set');

// The Postgres tools reject this parameter, which only the Node driver knows.
const source = new URL(live);
source.searchParams.delete('uselibpqcompat');

function run(command: string, args: string[]) {
  const { error, status } = spawnSync(command, args, { stdio: ['ignore', 'ignore', 'inherit'] });
  if (error) throw new Error(`db-pull: could not start ${command}. Is Postgres installed? (${error.message})`);
  if (status !== 0) throw new Error(`db-pull: ${command} failed, see above`);
}

// The copy includes admin accounts, so keep it in a private folder and always delete it.
const folder = mkdtempSync(path.join(tmpdir(), 'portfolio-db-'));
const file = path.join(folder, 'live.sql');
try {
  run('pg_dump', [
    '--schema=public', '--clean', '--if-exists', '--no-owner', '--no-privileges',
    '--exclude-table-data=public.users_sessions', `--file=${file}`, source.href,
  ]);
  // One transaction: if anything fails, the local database stays as it was.
  run('psql', ['--quiet', '--single-transaction', '--set=ON_ERROR_STOP=1', `--file=${file}`, local]);
} finally {
  rmSync(folder, { recursive: true, force: true });
}
console.log('The local database is now a copy of the live one.');
