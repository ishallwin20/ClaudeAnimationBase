# tools/dwarka_photos.py: the real pictures of ad 163, from Wikimedia Commons (CC BY-SA) and EOX Sentinel-2 cloudless 2016 (CC BY 4.0).
#   python3 tools/dwarka_photos.py photos | sat     -> assets/dwarka/*.jpg, assets/dwarka/credits.json
import sys, json, os, io, time, math, re, urllib.request, urllib.parse, concurrent.futures as C
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'assets', 'dwarka'); os.makedirs(D, exist_ok=True); UA = {'User-Agent': 'reel-research/1.0'}
def get(u, n=4):
    for k in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=40).read()
        except Exception as e: err = e; time.sleep(2 + 2 * k)
    raise err
PH = {'ghat': 'File:Dwarka temple Gomati ghat.jpg', 'flag': 'File:N-GJ-126 Dwarkadhish Temple, Dwarka Flag Hoisting.jpg', 'grey': 'File:DWARKADHISH MANDIR.jpg',
      'tower': 'File:Dwarkadhish Group of Temples-Dwarka-Gujarat-DSC 0101.jpg', 'blue': 'File:Dwarkadhish Group of Temples-Dwarka-Gujarat-DSC 0233.jpg'}
def photos():
    q = urllib.parse.urlencode(dict(action='query', format='json', titles='|'.join(PH.values()), prop='imageinfo', iiprop='url|size|extmetadata', iiurlwidth=2000))
    pg = {v['title']: v['imageinfo'][0] for v in json.loads(get('https://commons.wikimedia.org/w/api.php?' + q))['query']['pages'].values()}; cr = {}
    for k, t in PH.items():
        i = pg[t]; m = i['extmetadata']; g = lambda x: re.sub('<[^>]+>', '', m.get(x, {}).get('value', '')).strip()
        cr[k] = dict(title=t[5:], author=g('Artist'), licence=g('LicenseShortName'), url=i['descriptionurl'])
        f = os.path.join(D, k + '.jpg')
        if not os.path.exists(f): im = Image.open(io.BytesIO(get(i['thumburl']))).convert('RGB'); im.save(f, quality=93); print(k, im.size, cr[k]['author'], cr[k]['licence'])
    json.dump(cr, open(os.path.join(D, 'credits.json'), 'w'), indent=1, ensure_ascii=False)
LAT, LON = 22.23790, 68.96755      # the temple
def sat():
    """One square per zoom, 1536 px, the temple at its middle: sat_<z>.jpg covers 1536/256 tiles of zoom z."""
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
