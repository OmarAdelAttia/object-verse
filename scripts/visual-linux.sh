#!/usr/bin/env bash
# Compares the pages with the Linux reference pictures, or renews them, in the container of CI.
# Needs Docker, Podman or nerdctl, but no Node.js.
#
#   scripts/visual-linux.sh            compare. Differences go to playwright-report/linux
#   scripts/visual-linux.sh --update   renew tests/visual/baselines/linux-arm64
#
# The project travels into the container as an archive and the results come back the same way, so
# the container sees no folder of this computer. Downloaded packages stay in the volume
# objectverse-visual-cache for the next run. Look at every renewed picture before you commit it.
set -euo pipefail

cd "$(dirname "$0")/.."

mode=${1:-compare}
case "$mode" in
  compare | --update) ;;
  *)
    echo "Usage: $0 [--update]" >&2
    exit 2
    ;;
esac

# The image of the jobs in CI that run browsers, with its digest, so that both always draw the same
# way. The jobs have to name one image.
image=$(sed -n 's/^ *image: *\(mcr\.microsoft\.com\/playwright:[^ ]*\).*$/\1/p' .github/workflows/ci.yml | sort -u)
if [ "$(printf '%s\n' "$image" | wc -l)" -gt 1 ]; then
  echo "The jobs in .github/workflows/ci.yml name different Playwright images:" >&2
  printf '%s\n' "$image" >&2
  exit 1
fi
version=$(printf '%s' "$image" | sed -n 's/^[^:]*:v\([0-9.]*\)-.*$/\1/p')
if [ -z "$image" ] || [ -z "$version" ]; then
  echo "No Playwright image with a version in .github/workflows/ci.yml" >&2
  exit 1
fi

runtime=${CONTAINER_RUNTIME:-}
if [ -z "$runtime" ]; then
  for candidate in docker podman nerdctl; do
    if command -v "$candidate" > /dev/null; then
      runtime=$candidate
      break
    fi
  done
fi
if [ -z "$runtime" ]; then
  echo "Needs Docker, Podman or nerdctl. Name another one in CONTAINER_RUNTIME." >&2
  exit 1
fi

# Runs in the container. Messages go to the error stream, because the other one carries the results.
read -r -d '' inside << 'SCRIPT' || true
set -euo pipefail
exec 3>&1 1>&2
export HOME=/tmp/home
mkdir -p "$HOME" /tmp/work
cd /tmp/work
tar --warning=no-unknown-keyword -xf -
export npm_config_cache=/cache/npm
npm install --global --prefix "$HOME/.local" --no-audit --no-fund \
  "pnpm@$(node -p "require('./package.json').packageManager.split('@')[1]")" > /dev/null
export PATH="$HOME/.local/bin:$PATH"
# pnpm checks every package of the store against the lockfile, so the cache cannot change them.
pnpm install --frozen-lockfile --store-dir /cache/pnpm
installed=$(node -p "require('@playwright/test/package.json').version")
if [ "$installed" != "$IMAGE_VERSION" ]; then
  echo "@playwright/test is $installed, but the image is for $IMAGE_VERSION. Change both together."
  exit 1
fi
status=0
if [ "$MODE" = --update ]; then
  pnpm test:visual:update || status=$?
  if [ "$status" = 0 ]; then tar -cf - tests/visual/baselines/linux-arm64 >&3; fi
else
  pnpm test:visual || status=$?
  if [ "$status" != 0 ] && [ -d playwright-report ]; then
    tar --transform 's,^playwright-report,playwright-report/linux,' -cf - playwright-report >&3
  fi
fi
exit "$status"
SCRIPT

archive=$(mktemp)
trap 'rm -f "$archive"' EXIT

echo "Running $mode in $image with $runtime" >&2
status=0
# COPYFILE_DISABLE keeps macOS from adding its own files to the archive.
COPYFILE_DISABLE=1 tar -cf - \
  --exclude=.git --exclude=node_modules --exclude=dist --exclude=coverage --exclude=reports \
  --exclude=test-results --exclude=playwright-report --exclude=.DS_Store \
  --exclude='darwin-*' --exclude='win32-*' . |
  "$runtime" run --rm -i --platform linux/arm64 --ipc=host --volume objectverse-visual-cache:/cache \
    -e MODE="$mode" -e IMAGE_VERSION="$version" "$image" bash -c "$inside" > "$archive" ||
  status=$?

if [ -s "$archive" ]; then
  rm -rf playwright-report/linux
  tar -xf "$archive"
fi
if [ "$mode" = --update ] && [ "$status" = 0 ]; then
  echo "Renewed tests/visual/baselines/linux-arm64. Look at every changed picture." >&2
elif [ "$status" != 0 ] && [ -d playwright-report/linux ]; then
  echo "Differences are in playwright-report/linux/index.html" >&2
fi
exit "$status"
