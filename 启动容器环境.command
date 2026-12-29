#!/bin/bash
cd "$(dirname "$0")" || exit 1
export PATH="/usr/local/bin:/opt/homebrew/bin:$PATH"
if ! docker info >/dev/null 2>&1; then
  echo '请先安装并打开 Docker Desktop。'
  read -r -p '按回车关闭…'
  exit 1
fi
if docker compose -f infra/development/compose.yml up --build -d --wait --wait-timeout 300; then
  open http://localhost:5173
else
  echo '启动失败，请查看上方日志。'
fi
read -r -p '按回车关闭…'
