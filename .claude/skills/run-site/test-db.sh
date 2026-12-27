#!/usr/bin/env bash
# Starts a throwaway local Postgres and prints the env vars the site needs to use it.
#   eval "$(.claude/skills/run-site/test-db.sh start)"
#   .claude/skills/run-site/test-db.sh schema   # print the current tables, for diffing
#   .claude/skills/run-site/test-db.sh stop
set -euo pipefail

port=54329
dir="${TMPDIR:-/tmp}/portfolio-test-db"
log="$dir.log"

bin="$(command -v pg_ctl || ls /usr/lib/postgresql/*/bin/pg_ctl /opt/homebrew/opt/postgresql*/bin/pg_ctl 2>/dev/null | tail -1 || true)"
if [ -z "$bin" ]; then
  echo "test-db: no local Postgres found; install it (macOS: brew install postgresql@16)" >&2
  exit 1
fi
bin="$(dirname "$bin")"

# Postgres refuses to run as root, which is the user in cloud sessions.
as_pg() { if [ "$(id -u)" = 0 ]; then (cd / && runuser -u postgres -- "$@"); else "$@"; fi; }

case "${1:-}" in
  start)
    if ! as_pg "$bin/pg_ctl" -D "$dir" status >/dev/null 2>&1; then
      rm -rf "$dir" "$log"
      as_pg "$bin/initdb" -D "$dir" -U postgres -A trust >/dev/null
      as_pg "$bin/pg_ctl" -D "$dir" -l "$log" -w -o "-p $port -c listen_addresses=localhost -c unix_socket_directories=''" start >/dev/null
    fi
    cat <<ENV
export SUPABASE_URI=postgres://postgres@localhost:$port/postgres
export PAYLOAD_SECRET=local
export S3_BUCKET=local S3_ACCESS_KEY_ID=local S3_SECRET_ACCESS_KEY=local S3_REGION=us-east-1
export S3_ENDPOINT=https://example.supabase.co/storage/v1/s3
ENV
    ;;
  schema)
    "$bin/pg_dump" --schema-only --no-owner "postgres://postgres@localhost:$port/postgres" | grep -vE '^(--|\\)'
    ;;
  stop)
    as_pg "$bin/pg_ctl" -D "$dir" -m immediate stop >/dev/null || true
    rm -rf "$dir" "$log"
    ;;
  *)
    echo "usage: test-db.sh start|schema|stop" >&2
    exit 1
    ;;
esac
