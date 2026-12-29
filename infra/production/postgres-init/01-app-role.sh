#!/usr/bin/env bash
set -euo pipefail
export APP_DATABASE_PASSWORD="$(cat /run/secrets/DB_APP_PASSWORD)"
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" --set ON_ERROR_STOP=1 <<'SQL'
\getenv app_password APP_DATABASE_PASSWORD
CREATE ROLE platform_app LOGIN PASSWORD :'app_password';
GRANT CONNECT ON DATABASE platform TO platform_app;
GRANT USAGE, CREATE ON SCHEMA public TO platform_app;
SQL
unset APP_DATABASE_PASSWORD
