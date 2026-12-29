#!/bin/bash
set -eu
mode="${1:---check}"
export PATH="/Applications/Docker.app/Contents/Resources/bin:/usr/local/bin:/opt/homebrew/bin:$PATH"
cd "$(dirname "$0")/../.."
case "$mode" in
  --check)
    echo "系统：$(sw_vers -productVersion) / $(uname -m)"
    git --version 2>/dev/null || echo 'Git 未就绪'
    if command -v docker >/dev/null && docker info >/dev/null 2>&1; then
      docker compose version
    else
      echo 'Docker 未运行或不可用'
      exit 1
    fi
    ;;
  --install-git)
    if git --version >/dev/null 2>&1; then echo 'Git 已可用'; else xcode-select --install; fi
    ;;
  --install-docker)
    if [ -d /Applications/Docker.app ]; then echo 'Docker Desktop 已安装，请打开并完成首次设置。'; exit 0; fi
    case "$(uname -m)" in
      arm64) arch=arm64 ;;
      x86_64) arch=amd64 ;;
      *) echo '不支持的芯片架构'; exit 1 ;;
    esac
    tmp=$(mktemp -d "${TMPDIR:-/tmp}/fde-docker.XXXXXX")
    mount="$tmp/mount"
    mkdir "$mount"
    cleanup() {
      hdiutil detach "$mount" >/dev/null 2>&1 || true
      rm -f "$tmp/Docker.dmg"
      rmdir "$mount" "$tmp" 2>/dev/null || true
    }
    trap cleanup EXIT
    curl --fail --location --retry 3 "https://desktop.docker.com/mac/main/$arch/Docker.dmg" -o "$tmp/Docker.dmg"
    hdiutil attach -nobrowse -mountpoint "$mount" "$tmp/Docker.dmg"
    codesign --verify --deep --strict "$mount/Docker.app"
    # The system displays an administrator authorization dialog.
    osascript - "$mount" <<'APPLESCRIPT'
on run argv
  set installerPath to (item 1 of argv) & "/Docker.app/Contents/MacOS/install"
  do shell script (quoted form of installerPath) with administrator privileges
end run
APPLESCRIPT
    echo '请打开 Docker Desktop，完成首次使用条款和系统授权。'
    ;;
  --open-docker)
    open -a Docker
    echo '请完成 Docker Desktop 首次设置后重新检查。'
    ;;
  --start)
    docker info >/dev/null
    docker compose -f infra/development/compose.yml up --build -d --wait --wait-timeout 300
    open http://localhost:5173
    ;;
  --stop) docker compose -f infra/development/compose.yml stop ;;
  *) echo '用法：prepare-mac.sh --check|--install-git|--install-docker|--open-docker|--start|--stop'; exit 2 ;;
esac
