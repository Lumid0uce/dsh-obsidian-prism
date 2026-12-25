#!/bin/sh
set -eu
target=${1:?target profile required}
baseline=${2:?baseline profile required}
for file in package.json pnpm-lock.yaml node_modules/.pnpm/lock.yaml; do
  mkdir -p "$target/$(dirname "$file")"
  cp "$baseline/$file" "$target/$file"
done
printf '%s\n' "rollback restored $target from $baseline"
