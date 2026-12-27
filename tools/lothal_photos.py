# tools/lothal_photos.py: the real pictures of the Lothal reel, from Wikimedia Commons, and EOX Sentinel-2 cloudless 2016 (CC BY 4.0).
#   python3 tools/lothal_photos.py photos | sat     -> assets/lothal/*.jpg
import sys, os, io, time, math, urllib.request, urllib.parse, urllib.error, concurrent.futures as C
from PIL import Image
D = os.path.join(os.path.dirname(__file__), '..', 'assets', 'lothal'); os.makedirs(D, exist_ok=True); UA = {'User-Agent': 'reel-research/1.0'}
def get(u, n=3):
    for k in range(n):
        try: return urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=25).read()
        except urllib.error.HTTPError as e: err = e; time.sleep(min(20, int(e.headers.get('Retry-After') or 3)))
        except Exception as e: err = e; time.sleep(2)
    raise err
# name: (Commons file, width)
PH = {'dock': ('Lothal - Gujarat - Rupesh Sarkar.jpg', 2400), 'warehouse': ('Lothal - warehouse.jpg', 2400), 'mound': ('Lothal - Gujarat, India (5933606683).jpg', 2000), 'seal': ('Arch. Dept. Govt. of India - August, 1958, A53(a).jpg', 698)}
def photos():
    for k, (t, w) in PH.items():
        f = os.path.join(D, k + '.jpg')
        if os.path.exists(f): continue
        im = Image.open(io.BytesIO(get('https://commons.wikimedia.org/wiki/Special:FilePath/' + urllib.parse.quote(t.replace(' ', '_')) + ('?width=%d' % w if w > 700 else '')))).convert('RGB'); im.save(f, quality=93); print(k, im.size, flush=True); time.sleep(1)
LAT, LON = 22.5214, 72.2494
def sat():
    """One square per zoom, 1536 px, Lothal at its middle: sat_<z>.jpg covers 6 x 6 tiles of zoom z."""
    def one(z):
        f = os.path.join(D, f'sat_{z}.jpg')
        if os.path.exists(f): return z
        n = 2 ** z; x = (LON + 180) / 360 * n; y = (1 - math.asinh(math.tan(math.radians(LAT))) / math.pi) / 2 * n; x0, y0 = math.floor(x - 3), math.floor(y - 3); S = Image.new('RGB', (256 * 7, 256 * 7))
        for i in range(7):
            for j in range(7): S.paste(Image.open(io.BytesIO(get(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y0 + j}/{(x0 + i) % n}.jpg'))).convert('RGB'), (i * 256, j * 256))
        cx, cy = (x - x0) * 256, (y - y0) * 256; S.crop((round(cx - 768), round(cy - 768), round(cx + 768), round(cy + 768))).save(f, quality=93); return z
    with C.ThreadPoolExecutor(4) as ex:
        for z in ex.map(one, (7, 9, 11, 13)): print('sat', z, flush=True)
def wide(z=11, L=800, R=800, U=1300, B=1760):
    """One tall picture at zoom z round Lothal (L, R, U, B px from it): sat_wide.jpg; Lothal sits at pixel (L, U)."""
    from concurrent.futures import ThreadPoolExecutor as P
    n = 2 ** z; X = (72.2494 + 180) / 360 * n * 256; Y = (1 - math.asinh(math.tan(math.radians(22.5214))) / math.pi) / 2 * n * 256; x0, y0 = int((X - L) // 256), int((Y - U) // 256); T = [(i, j) for i in range(int((X + R) // 256) - x0 + 1) for j in range(int((Y + B) // 256) - y0 + 1)]
    S = Image.new('RGB', (256 * (max(i for i, _ in T) + 1), 256 * (max(j for _, j in T) + 1)))
    def one(q): i, j = q; return q, Image.open(io.BytesIO(get(f'https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{y0 + j}/{x0 + i}.jpg'))).convert('RGB')
    with P(6) as ex:
        for (i, j), im in ex.map(one, T): S.paste(im, (i * 256, j * 256))
    a, b = round(X - L - x0 * 256), round(Y - U - y0 * 256); S.crop((a, b, a + L + R, b + U + B)).save(os.path.join(D, 'sat_wide.jpg'), quality=92); print('wide', len(T), 'tiles')
def sea():
    """sat_wide.jpg with the muddy Gulf of Khambhat tinted blue-green (an outline by hand, feathered) and the land's contrast lifted: sat_sea.jpg. The credit says "sea tinted"."""
    from PIL import ImageDraw, ImageFilter, ImageEnhance, ImageOps
    im = Image.open(os.path.join(D, 'sat_wide.jpg')).convert('RGB'); P = [(512, 792), (520, 815), (548, 834), (600, 838), (652, 826), (735, 842), (802, 862), (802, 912), (742, 896), (655, 888), (628, 928), (612, 985), (604, 1040), (590, 1105), (596, 1160), (640, 1142), (668, 1104), (700, 1092), (664, 1150), (612, 1190), (604, 1250), (603, 1332), (660, 1340), (802, 1308), (802, 1345), (720, 1352), (668, 1400), (690, 1470), (690, 1532), (356, 1532), (398, 1440), (440, 1350), (412, 1275), (404, 1170), (408, 1060), (436, 992), (498, 944), (518, 902), (478, 866), (488, 806)]
    m = Image.new('L', im.size, 0); ImageDraw.Draw(m).polygon([(x * 2, y * 2) for x, y in P], fill=255); m = m.filter(ImageFilter.GaussianBlur(7)); land = ImageEnhance.Contrast(ImageEnhance.Color(im).enhance(1.35)).enhance(1.30); g = ImageOps.autocontrast(ImageOps.grayscale(im).filter(ImageFilter.GaussianBlur(1)), cutoff=2); water = ImageOps.colorize(g, (4, 40, 62), (80, 190, 205), (18, 96, 126)); Image.composite(water, land, m).save(os.path.join(D, 'sat_sea.jpg'), quality=92); print('sea')
{'photos': photos, 'sat': sat, 'wide': wide, 'sea': sea}[sys.argv[1]]()
