#!/usr/bin/env sh
set -eu
target=${1:?usage: ROLLBACK.sh TARGET_SYMLINK}
old_target='E:/Develop/Project/test1/prism-audit-f1c88ba/preview-118/dsh-obsidian-prism'
rm -f "$target"
ln -s "$old_target" "$target"
printf 'rollback-restored %s -> %s\n' "$target" "$old_target"
