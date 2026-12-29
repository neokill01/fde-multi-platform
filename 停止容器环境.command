#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
docker compose -f infra/development/compose.yml stop
read -r -p '按回车关闭…'
