#!/usr/bin/env bash

# Build `assets/icons/orbs.webp`: the 4 summoning orbs (red, blue, green, colorless), without their glow.
# The game draws each orb from layers of `StoneAll_Normal.png`, put at the same center:
# the ball, the sparkle and the glass. The glow is a 4th layer, not used here.
#
# Usage: bin/build_orbs.sh path/to/Common/UI_Animation/Summon/Stone/StoneAll_Normal.png
# Requires ImageMagick 7 and cwebp.

set -euo pipefail

sheet=${1:?"Usage: $0 path/to/StoneAll_Normal.png"}
size=96
output="$(dirname "$0")/../assets/icons/orbs.webp"

tmp=$(mktemp -d)
trap 'rm -r "${tmp:?}"' EXIT

# name, then position of the ball, the sparkle and the glass
while read -r name ball sparkle glass; do
  magick "$sheet" -crop "260x260+$ball" +repage "$tmp/ball.png"
  magick "$sheet" -crop "130x130+$sparkle" +repage "$tmp/sparkle.png"
  magick "$sheet" -crop "260x260+$glass" +repage "$tmp/glass.png"

  magick "$tmp/ball.png" \
    "$tmp/sparkle.png" -gravity center -composite \
    "$tmp/glass.png" -composite \
    "$tmp/orb.png"
  # without the empty border of the cell
  magick "$tmp/orb.png" -crop 248x248+5+5 +repage -resize "${size}x${size}" "$tmp/orb_$name.png"
done <<'ORBS'
1_red 0+0 0+650 0+260
2_blue 260+0 130+650 260+260
3_green 520+0 0+520 260+520
4_colorless 520+260 130+520 520+520
ORBS

magick "$tmp"/orb_*.png +append "$tmp/orbs.png"
cwebp -quiet -q 90 -alpha_q 100 "$tmp/orbs.png" -o "$output"
