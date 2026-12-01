#!/usr/bin/env bash
set -euo pipefail

PORT="${1:-3009}"
DB="./data/pwtest.sqlite"
export DATABASE_PATH="$DB"
export JWT_SECRET="pwtest-secret-pwtest-secret-1234"
export PORT
export WEATHER_API_KEY= SMTP_HOST= TRUST_PROXY=true

cd "$(dirname "$0")/../.."

echo "[pwtest] building shared + client…"
npm run build:shared >/dev/null
VITE_MAPS_BROWSER_KEY= npm run build --workspace client >/dev/null

echo "[pwtest] resetting + seeding $DB…"
rm -f "$DB" "$DB"-shm "$DB"-wal
npx tsx server/src/seed/seed.ts

echo "[pwtest] starting server on :$PORT (Ctrl-C to stop)"
echo "[pwtest] open http://localhost:$PORT  | logins: *@socialevents.local / password123"
npx tsx server/src/server.ts
