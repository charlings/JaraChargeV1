#!/usr/bin/env bash
# Runs the Supabase migrations against a throwaway local Postgres and executes the DB tests.
# Usage: tests/db/run.sh   (needs Postgres 15+ binaries: initdb, pg_ctl, psql)
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
PG_BIN="${PG_BIN:-$(dirname "$(command -v initdb 2>/dev/null || ls -d /usr/lib/postgresql/*/bin/initdb | tail -1)")}"
WORK="$(mktemp -d)"
PORT="${PGPORT_TEST:-54329}"
RUN_AS=()
# Copy the SQL into the work folder so the postgres user can read it when running as root.
mkdir -p "$WORK/src/tests"
cp -r "$ROOT/supabase" "$WORK/src/"
cp -r "$ROOT/tests/db" "$WORK/src/tests/"
SRC="$WORK/src"
if [ "$(id -u)" = "0" ]; then
  chown -R postgres "$WORK"
  RUN_AS=(runuser -u postgres --)
fi

cleanup() { "${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$WORK/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$WORK"; }
trap cleanup EXIT

"${RUN_AS[@]}" "$PG_BIN/initdb" -D "$WORK/data" -U postgres -A trust >/dev/null
"${RUN_AS[@]}" "$PG_BIN/pg_ctl" -D "$WORK/data" -o "-p $PORT -k $WORK -c listen_addresses=''" -l "$WORK/log" -w start >/dev/null

PSQL=("${RUN_AS[@]}" psql -X -q -v ON_ERROR_STOP=1 -h "$WORK" -p "$PORT" -U postgres -d postgres)

"${PSQL[@]}" -f "$SRC/tests/db/supabase-stubs.sql"
for f in "$SRC"/supabase/migrations/*.sql; do
  echo "migrate: $(basename "$f")"
  "${PSQL[@]}" -f "$f"
done
"${PSQL[@]}" -f "$SRC/supabase/seed.sql"
"${PSQL[@]}" -f "$SRC/supabase/sample-data.sql"
"${PSQL[@]}" -f "$SRC/tests/db/rls_and_orders.test.sql"
