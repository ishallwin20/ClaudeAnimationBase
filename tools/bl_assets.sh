#!/bin/bash
# bl_assets.sh: fetch the CC0 scans the Blender kit uses into assets/bl/ (not in git, ~125 MB). Safe to re-run: skips
# what's there. Add an id to get another: bash tools/bl_assets.sh Bricks083 (an ambientCG id) sky:<polyhaven name> or model:<polyhaven name>.
#   textures (ambientCG, 2K JPG): Tiles144 sandstone ashlar, Ground054 earth, Rock030 mountain rock, Bricks083/084 brick
#   skies (Poly Haven, 2k .hdr):   kloofendal_48d_partly_cloudy_puresky (day), kloppenheim_06_puresky (dawn),
#                                  evening_road_01_puresky (evening)
#   models (Poly Haven, 2k glTF, into assets/bl/models/<name>/): model:horse_statue_01 (rk/horse.py)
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
  elif [[ $it == model:* ]]; then
    n=${it#model:}; d=assets/bl/models/$n
    [ -s "$d/$n.gltf" ] && { echo "have $n"; continue; }
    python3 - "$n" "$d" <<'P' && echo "got $n" || echo "FAILED $n"
import json, os, sys, urllib.request as u
n, d = sys.argv[1:]; get = lambda q: u.urlopen(u.Request(q, headers={'User-Agent': 'Mozilla/5.0'}), timeout=60).read()
g = json.loads(get('https://api.polyhaven.com/files/' + n))['gltf']['2k']['gltf']; root = os.path.abspath(d); F = {n + '.gltf': g['url'], **{k: v['url'] for k, v in g.get('include', {}).items()}}
for k, url in F.items():
    p = os.path.abspath(os.path.join(root, k))
    if not p.startswith(root + os.sep): raise SystemExit('odd path ' + k)
    os.makedirs(os.path.dirname(p), exist_ok=True); open(p, 'wb').write(get(url))
P
  else
    d=assets/bl/tex/$it
    [ -s "$d/${it}_2K-JPG_Color.jpg" ] && { echo "have $it"; continue; }
    mkdir -p "$d"; z=$(mktemp -t blzip).zip
    curl -sfL -A 'Mozilla/5.0' -o "$z" "https://ambientcg.com/get?file=${it}_2K-JPG.zip" && unzip -oq "$z" -d "$d" && echo "got $it" || echo "FAILED $it"
    rm -f "$z"
  fi
done
