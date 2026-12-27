---
name: change-cms-schema
description: Change what the CMS stores, from Payload config to live database. Use when adding, renaming or removing a field, collection or global in src/collections or src/globals, or when a Payload upgrade changes the tables.
---

The live database has no migrations. The deliverable is the code **and** the SQL that the owner runs on Supabase before merging.

Work on the test database from the `run-site` skill. Begin every shell call with its `eval` line, as below, or the commands can reach the live database.

1. **Record the old schema** before editing (if you already edited, `git stash` for this step):

   ```bash
   eval "$(.claude/skills/run-site/test-db.sh start)"
   pnpm payload run scripts/setup-test-db.ts
   .claude/skills/run-site/test-db.sh schema > /tmp/schema-old.sql
   pg_dump --no-owner "$SUPABASE_URI" > /tmp/db-old.sql
   ```

2. **Edit** the config, then follow the field through every layer it reaches:
   - `pnpm payload generate:types`
   - `src/services/`: map it into the exported type, with a fallback for existing rows that have no value
   - the components that show it
   - `scripts/setup-test-db.ts`: sample content for it

   Done when `pnpm exec tsc --noEmit` passes.

3. **Write the SQL** from the difference:

   ```bash
   .claude/skills/run-site/test-db.sh stop
   eval "$(.claude/skills/run-site/test-db.sh start)"
   pnpm payload run scripts/setup-test-db.ts
   .claude/skills/run-site/test-db.sh schema > /tmp/schema-new.sql
   diff -U3 /tmp/schema-old.sql /tmp/schema-new.sql
   ```

   The deployed site keeps running on the new tables until the merge deploys, so the SQL must suit both versions:
   - New required field: add the column and backfill it now; set `NOT NULL` in a second script to run after the deploy.
   - Rename: shows up as a drop plus an add. Add and copy the data now; drop the old column in the after-deploy script.
   - Removal: only in the after-deploy script.

4. **Prove the SQL** on the old schema. A production build never pushes the schema, so this fails if the SQL is incomplete:

   ```bash
   .claude/skills/run-site/test-db.sh stop
   eval "$(.claude/skills/run-site/test-db.sh start)"
   psql -q -v ON_ERROR_STOP=1 "$SUPABASE_URI" -f /tmp/db-old.sql
   psql -v ON_ERROR_STOP=1 "$SUPABASE_URI" -f <your SQL file>
   pnpm build && pnpm test:smoke
   ```

5. **Hand over**: put the SQL at the top of the PR body under "Before merging: run this on the live Supabase database", with any after-deploy script beside it. The owner runs it, never you.
