# tools/vel_photos.py: the real pictures of ad 164 (Saluvankuppam), from Wikimedia Commons (CC BY-SA) and EOX Sentinel-2 cloudless 2016 (CC BY 4.0).
#   python3 tools/vel_photos.py photos | sat     -> assets/vel/*.jpg, assets/vel/credits.json
import sys, json, os, io, time, math, re, urllib.request, urllib.parse, concurrent.futures as C
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'assets', 'vel'); os.makedirs(D, exist_ok=True); UA = {'User-Agent': 'reel-research/1.0'}
def get(u, n=4):
    for k in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
        except Exception as e: err = e; time.sleep(2 + 2 * k)
    raise err
PH = {'vel': 'File:SaluvanakuppamVel.jpg', 'vel2': 'File:Stone vel Saluvankuppam.jpg', 'front': 'File:Subrahmanya Temple, Saluvanakuppam front view.jpg', 'garbha': 'File:Garbagriha Saluvankuppam temple.jpg',
      'wall': 'File:Prakara Subrahmanya Temple Saluvankuppam.jpg', 'finds': 'File:Saluvankuppam artifacts.jpg', 'rock': 'File:Tiger Cave rocky outcrop.jpg',
      'pano1': 'File:Subramanya temple Panorama, Saluvakuppam (1).jpg', 'pano2': 'File:Subramanya temple Panorama, Saluvakuppam (2).jpg'}
def photos():
    q = urllib.parse.urlencode(dict(action='query', format='json', titles='|'.join(PH.values()), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=3000))
    pg = {v['title']: v['imageinfo'][0] for v in json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'].values()}; cr = {}
    def one(kt):
        k, t = kt; i = pg[t]; m = i['extmetadata']; g = lambda x: re.sub('<[^>]+>', '', m.get(x, {}).get('value', '')).strip()
        cr[k] = dict(title=t[5:], author=g('Artist'), licence=g('LicenseShortName'), url=i['descriptionurl'])
        f = os.path.join(D, k + '.jpg')
        if not os.path.exists(f): Image.open(io.BytesIO(get(i.get('thumburl') or i['url']))).convert('RGB').save(f, quality=93)
        return k, Image.open(f).size, cr[k]['author'], cr[k]['licence']
    with C.ThreadPoolExecutor(3) as ex:
        for r in ex.map(one, PH.items()): print(*r)
    json.dump(cr, open(os.path.join(D, 'credits.json'), 'w'), indent=1, ensure_ascii=False)
LAT, LON = 12.6582, 80.2099      # the Subrahmanya temple, just north of the Tiger Cave (OSM: 12.65697, 80.20934)
def sat():
    """One square per zoom, 1536 px, the temple at its middle."""
    def one(z):
        n = 2 ** z; x = (LON + 180) / 360 * n; y = (1 - math.asinh(math.tan(math.radians(LAT))) / math.pi) / 2 * n; R = 3; x0, y0 = math.floor(x - R), math.floor(y - R); S = Image.new('RGB', (256 * 8, 256 * 8))
        for i in range(8):
            for j in range(8):
                a, b = (x0 + i) % n, y0 + j
                if 0 <= b < n: S.paste(Image.open(io.BytesIO(get(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{b}/{a}.jpg'))).convert('RGB'), (i * 256, j * 256))
        cx, cy = (x - x0) * 256, (y - y0) * 256; S.crop((round(cx - 768), round(cy - 768), round(cx + 768), round(cy + 768))).save(os.path.join(D, f'sat_{z}.jpg'), quality=93); return z
    with C.ThreadPoolExecutor(5) as ex:
        for z in ex.map(one, (5, 7, 9, 11, 13, 14)): print('sat', z)
{'photos': photos, 'sat': sat}[sys.argv[1]]()
