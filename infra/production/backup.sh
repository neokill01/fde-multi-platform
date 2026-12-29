#!/usr/bin/env bash
set -euo pipefail
umask 077
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
COMPOSE=(docker compose --env-file "$DIR/.env" -f "$DIR/compose.yml")
mkdir -p "$DIR/backups"
FILE="$DIR/backups/platform-$(date -u +%Y%m%dT%H%M%SZ)-$$.dump"
trap 'rm -f "$FILE.partial"' EXIT
"${COMPOSE[@]}" exec -T postgres pg_dump -U platform -d platform -Fc > "$FILE.partial"
test -s "$FILE.partial"
"${COMPOSE[@]}" exec -T postgres pg_restore --list < "$FILE.partial" > /dev/null
mv "$FILE.partial" "$FILE"
echo "Backup created: $FILE"
