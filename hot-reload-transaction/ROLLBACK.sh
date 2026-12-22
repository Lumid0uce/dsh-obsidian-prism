#!/usr/bin/env sh
set -eu
target=${1:?usage: ROLLBACK.sh TARGET_COPY}
baseline="${target}.baseline"
[ -f "$baseline" ] || { printf 'missing sibling baseline: %s\n' "$baseline" >&2; exit 2; }
cp "$baseline" "$target"
printf 'rollback-restored %s from %s\n' "$target" "$baseline"
