#!/bin/bash
cd "$(dirname "$0")" || exit 1
if ! command -v node >/dev/null 2>&1; then
  echo '请先安装 Node.js 24.23.0：https://nodejs.org/en/download/'
  read -r -p '按回车关闭…'
  exit 1
fi
node scripts/local/start.mjs
read -r -p '按回车关闭…'
