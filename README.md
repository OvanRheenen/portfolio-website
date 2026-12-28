# Portfolio of Nina Merk

The site behind https://www.ninamerk.com: Next.js with Payload CMS at `/admin`, hosted on Vercel, with content in Supabase.

```bash
pnpm install
pnpm dev
```

Settings live in `.env.local`. The site runs on http://localhost:3000.

## Which database `pnpm dev` uses

`SUPABASE_URI` in `.env.local` decides. Both options work:

| | Local database (recommended) | Live database |
| --- | --- | --- |
| Setup | See below | None |
| Text and settings you save in the local admin | Stay on your Mac | Change the live site |
| Files you upload or delete in the local admin | **Change the live storage** | **Change the live storage** |
| Adding a field in `src/collections` | The table updates when `pnpm dev` starts or reloads | Nothing happens until you run `pnpm db:push` |

Files go to the live storage either way, because the `S3_*` settings are the same. Deleting an image locally can break it on the live site.

## Set up a local database on a Mac

1. Install Postgres and create an empty database:

   ```bash
   brew install postgresql@18
   brew link --force postgresql@18
   brew services start postgresql@18
   createdb portfolio
   ```

2. In `.env.local`, rename the current `SUPABASE_URI` to `LIVE_SUPABASE_URI`, and add the local one:

   ```
   LIVE_SUPABASE_URI=<the value SUPABASE_URI had>
   SUPABASE_URI=postgres://localhost/portfolio
   ```

3. Copy the live content into it. This only reads the live database, and you can repeat it whenever you want fresh content:

   ```bash
   pnpm db:pull
   ```

   If `pg_dump` can't connect, check the port in `LIVE_SUPABASE_URI`: it needs Supabase's session pooler (5432), not the transaction pooler (6543).

Your admin login is copied too, so it works locally.

## Change the live tables

`pnpm db:push` changes the live tables to match the code, after asking you to confirm. Run it before merging a change that adds a field, because the deployed site needs the column. Remove or rename a field only after the new version is live, because the old version still uses the old column.
