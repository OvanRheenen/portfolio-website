/** Whether a Postgres URI points at this computer, so it can't be the live database. */
export function isLocalDatabase(uri: string | undefined): boolean {
  try {
    return ['localhost', '127.0.0.1'].includes(new URL(uri ?? '').hostname);
  } catch {
    return false;
  }
}
