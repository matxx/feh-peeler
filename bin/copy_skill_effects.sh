#!/usr/bin/env bash
# Copy the effects of the skills, exported by the "feh-skill-effects" checkout next to this repo
set -euo pipefail
cd "$(dirname "$0")/.."
cp ../feh-skill-effects/out/skill-effects.min.json public/
