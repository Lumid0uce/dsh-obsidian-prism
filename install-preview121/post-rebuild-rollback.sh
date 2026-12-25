#!/bin/sh
set -eu
modules="$1"
backup="$2"
link="$modules/dsh-obsidian-prism"
old="$modules/$backup"
if [ -e "$link" ] || [ -L "$link" ]; then mv "$link" "$modules/dsh-obsidian-prism.post-rebuild-candidate"; fi
mv "$old" "$link"
printf '%s\\n' "rollback restored $link from $old"
