#!/usr/bin/env bash
# Compress raw Sketchfab GLBs (models/raw) into web-ready files (public/models).
# Usage: bash scripts/optimize-models.sh
set -u
cd "$(dirname "$0")/.."
IN=models/raw
OUT=public/models
mkdir -p "$OUT"

# code  output-name          extra flags
MODELS=(
  "TC1 tower-crane-a     --join false --flatten false"
  "TC4 tower-crane-b     --join false --flatten false"
  "DT4 dump-truck        --join false --flatten false"
  "DT1 dump-truck-b      "
  "CM3 mixer             --join false --flatten false"
  "CM2 mixer-b           --join false --flatten false"
  "MC4 mobile-crane      --join false --flatten false"
  "MC1 mobile-crane-b    --simplify-ratio 0.2"
  "EX1 excavator         --simplify-ratio 0.3"
  "EX3 excavator-b       --simplify-ratio 0.3"
  "WL4 backhoe           --simplify-ratio 0.3"
  "RR1 roller            --simplify-ratio 0.25"
  "RR2 roller-b          --simplify-ratio 0.5"
  "FB2 skyscraper        "
  "FB4 villa             "
  "UC2 under-construction "
  "UC6 girders           --join false --flatten false"
  "SC1 scaffold-a        "
  "SC2 scaffold-b        "
  "SP1 signs             --join false --flatten false"
  "SP3 barriers          --join false --flatten false"
  "SP6 tools             --join false --flatten false"
  "WK2 workers           --join false --flatten false --simplify false"
  "WK3 welder            --simplify-ratio 0.15"
)

for row in "${MODELS[@]}"; do
  read -r code name flags <<<"$row"
  src="$IN/$code.glb"
  [ -f "$src" ] || { echo "skip $code (missing)"; continue; }
  # shellcheck disable=SC2086
  npx gltf-transform optimize "$src" "$OUT/$name.glb" \
    --compress meshopt --texture-compress webp --texture-size 1024 $flags >/dev/null 2>"$OUT/.$name.log" \
    && awk -v n="$name" -v a="$(stat -c%s "$src")" -v b="$(stat -c%s "$OUT/$name.glb")" 'BEGIN{printf "%-20s %6.1f MB -> %5.1f MB\n", n, a/1e6, b/1e6}' \
    || { echo "FAIL $name"; tail -3 "$OUT/.$name.log"; }
  rm -f "$OUT/.$name.log"
done
