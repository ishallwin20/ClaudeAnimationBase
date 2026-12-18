#!/bin/bash
# bl_assets.sh: fetch the CC0 scans the Blender kit uses into assets/bl/ (not in git, ~125 MB). Safe to re-run: skips
# what's there. Add an id to get another: bash tools/bl_assets.sh Bricks083 (an ambientCG id) or sky:<polyhaven name>.
#   textures (ambientCG, 2K JPG): Tiles144 sandstone ashlar, Ground054 earth, Rock030 mountain rock, Bricks083/084 brick
#   skies (Poly Haven, 2k .hdr):   kloofendal_48d_partly_cloudy_puresky (day), kloppenheim_06_puresky (dawn),
#                                  evening_road_01_puresky (evening)
# Browse more: ambientcg.com (materials), polyhaven.com/hdris (the *_puresky ones have no ground, best behind a set).
cd "$(dirname "$0")/.." || exit 1
mkdir -p assets/bl/tex assets/bl/hdri
ITEMS=("$@"); [ ${#ITEMS[@]} -eq 0 ] && ITEMS=(Tiles144 Ground054 Rock030 Bricks083 Bricks084
  sky:kloofendal_48d_partly_cloudy_puresky sky:kloppenheim_06_puresky sky:evening_road_01_puresky)
for it in "${ITEMS[@]}"; do
  if [[ $it == sky:* ]]; then
    n=${it#sky:}; f=assets/bl/hdri/$n.hdr
    [ -s "$f" ] && { echo "have $n"; continue; }
    curl -sfL -A 'Mozilla/5.0' -o "$f" "https://dl.polyhaven.org/file/ph-assets/HDRIs/hdr/2k/${n}_2k.hdr" && echo "got $n" || { echo "FAILED $n"; rm -f "$f"; }
  else
    d=assets/bl/tex/$it
    [ -s "$d/${it}_2K-JPG_Color.jpg" ] && { echo "have $it"; continue; }
    mkdir -p "$d"; z=$(mktemp -t blzip).zip
    curl -sfL -A 'Mozilla/5.0' -o "$z" "https://ambientcg.com/get?file=${it}_2K-JPG.zip" && unzip -oq "$z" -d "$d" && echo "got $it" || echo "FAILED $it"
    rm -f "$z"
  fi
done
