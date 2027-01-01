# geneva_dem.py: elevation around CERN from the open Terrarium tiles (AWS elevation-tiles-prod, zoom 11) -> assets/nataraja/geneva_dem.npz
#   Blender -b --factory-startup -P tools/geneva_dem.py        (run by hand once; the file is in git)
import bpy, urllib.request, os, math, tempfile, numpy as np
z = 11; lat0, lon0 = 46.2728, 6.0660          # the middle of the ring: halfway between ATLAS (46.2357, 6.0553) and CMS (46.3098, 6.0766)
n = 2 ** z; x0 = (lon0 + 180) / 360 * n; y0 = (1 - math.asinh(math.tan(math.radians(lat0))) / math.pi) / 2 * n
X, Y = range(int(x0 - 1.4), int(x0 + 1.4) + 1), range(int(y0 - 1.4), int(y0 + 1.4) + 1); rows = []; tmp = tempfile.mkdtemp()
for y in Y:
    r = []
    for x in X:
        f = os.path.join(tmp, '%d_%d.png' % (x, y)); open(f, 'wb').write(urllib.request.urlopen(urllib.request.Request('https://s3.amazonaws.com/elevation-tiles-prod/terrarium/%d/%d/%d.png' % (z, x, y), headers={'User-Agent': 'Mozilla/5.0'}), timeout=40).read())
        im = bpy.data.images.load(f); im.colorspace_settings.name = 'Non-Color'; a = np.empty(256 * 256 * 4, np.float32); im.pixels.foreach_get(a); a = np.round(a.reshape(256, 256, 4)[::-1] * 255); r.append(a[..., 0] * 256 + a[..., 1] + a[..., 2] / 256 - 32768)
    rows.append(np.hstack(r))
Z = np.vstack(rows); mpp = 156543.034 * math.cos(math.radians(lat0)) / n; cx, cy = (x0 - X[0]) * 256, (y0 - Y[0]) * 256
v, c = np.unique(np.round(Z, 1), return_counts=True); print('DEM', Z.shape, 'm/px %.2f' % mpp, 'centre', cx, cy, 'z', Z.min(), Z.max(), 'commonest', v[c.argmax()], c.max() / Z.size)
np.savez_compressed(os.path.join(os.path.dirname(__file__), '..', 'assets/nataraja/geneva_dem.npz'), z=Z.astype('float32'), mpp=mpp, cx=cx, cy=cy)
