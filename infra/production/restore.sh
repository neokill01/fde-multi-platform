#!/usr/bin/env bash
set -euo pipefail
DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
if [[ $# -ne 2 || ! -f "$1" || ! "$2" =~ ^restore_[a-z0-9_]+$ || ${#2} -gt 63 ]]; then
  echo "Usage: $0 BACKUP_FILE restore_NEW_DATABASE_NAME" >&2
  exit 2
fi
COMPOSE=(docker compose --env-file "$DIR/.env" -f "$DIR/compose.yml")
# createdb fails if the name already exists. Existing databases are never overwritten.
"${COMPOSE[@]}" exec -T postgres createdb -U platform -O platform_app "$2"
"${COMPOSE[@]}" exec -T postgres pg_restore -U platform_app -d "$2" --no-owner --no-acl --exit-on-error < "$1"
echo "Restored into $2. Verify it before switching application connections."
