#!/usr/bin/env bash
# Local stand-in for the Supabase data API: a SCRATCH Postgres (wiped!) + every migration + PostgREST with Supabase's
# defaults (anon/authenticated roles, JWT auth, max 1,000 rows per request). Used by scripts/launch/validate-queries.mts.
# Never point it at a real project.
#   DATABASE_URL=postgres://postgres@127.0.0.1:54329/postgres PGRST_PORT=54330 ./scripts/launch/local-postgrest.sh
# Prints the PostgREST URL and the JWT secret it uses, then runs PostgREST in the foreground.
set -euo pipefail
: "${DATABASE_URL:?Set DATABASE_URL to a scratch Postgres (it will be wiped)}"
PGRST_PORT="${PGRST_PORT:-54330}"
JWT_SECRET="${JWT_SECRET:-local-only-jwt-secret-at-least-32-characters}"
cd "$(dirname "$0")/../.."
run() { psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -q "$@"; }
run -c "drop schema if exists public cascade; drop schema if exists auth cascade; create schema public;" 2>/dev/null
run -f supabase/tests/00_supabase_stub.sql
for f in supabase/migrations/*.sql; do run -f "$f"; done
run -c "do \$\$ begin create role authenticator login password 'authenticator' noinherit; exception when duplicate_object then null; end \$\$;
        grant anon, authenticated to authenticator;"
host_part="${DATABASE_URL#postgres://}"; host_part="${host_part#*@}"
echo "PostgREST: http://127.0.0.1:${PGRST_PORT}  (JWT secret: ${JWT_SECRET})" >&2
PGRST_DB_URI="postgres://authenticator:authenticator@${host_part}" \
PGRST_DB_SCHEMAS=public PGRST_DB_ANON_ROLE=anon PGRST_JWT_SECRET="$JWT_SECRET" \
PGRST_DB_MAX_ROWS=1000 PGRST_SERVER_PORT="$PGRST_PORT" PGRST_DB_POOL=5 \
exec postgrest
