# tools/toystory.py: the 15 s Instagram story for the clay-toy live wallpapers (out/wallpapers_claytoy).
#   python3 tools/toystory.py [--still=SECONDS]
# The layout of the earlier wallpaper stories (batch 8): the RISHI KATHA LIVE WALLPAPERS pill, a gold title, the
# live loops playing in phones that slide past one by one, then all five in a grid on the music's drop at 8.7 s.
# "Get yours: tap the link" sits above an empty band (y ~1560-1720) left for the link sticker. The music is the
# batch-8 story's track. Writes out/wallpapers_claytoy_story_out/wallpapers_claytoy_story.mp4 + last_frame.png.
import math, os, subprocess, sys, shutil
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))
SRC = os.path.join(ROOT, 'out/wallpapers_claytoy')
OUT = os.path.join(ROOT, 'out/wallpapers_claytoy_story_out')
WORK = os.path.join(OUT, '_frames')
MUSIC = os.path.join(ROOT, 'out/wallpaper_batch8_story_out/wallpaper_batch8_story.mp4')
W, H, FPS, DUR, DROP = 1080, 1920, 30, 15.0, 8.7
GODS = [('01-ganesha', 'Bal Ganesha', 'his ears flap'), ('02-shiva', 'Mahadev', 'Vasuki and the damaru move'),
        ('03-hanuman', 'Bal Hanuman', 'his tail sways'), ('04-krishna', 'Laddu Gopal', 'his feather sways'),
        ('05-lakshmi', 'Maa Lakshmi', 'the gold coins pour')]
AV = '/System/Library/Fonts/Avenir Next.ttc'
font = lambda size, idx=0: ImageFont.truetype(AV, size, index=idx)
MARC = ImageFont.truetype(os.path.join(ROOT, 'assets/fonts/Marcellus-Regular.ttf'), 112)
GOLD, CREAM = (242, 199, 110), (246, 231, 210)

# phone sizes: the carousel phone and the grid phone (screens keep the 1080x2400 loop's ratio)
BIG = dict(sw=396, sh=880, pad=12, r=58)
SMALL = dict(sw=196, sh=436, pad=7, r=30)


def ease(x): x = max(0., min(1., x)); return x * x * (3 - 2 * x)


def frames_for(nn, size, tag):
    """The Android _with_time loop's first 120 frames, scaled to the phone screen, cached as JPEGs."""
    d = os.path.join(WORK, '%s_%s' % (nn, tag))
    if not os.path.isdir(d) or len(os.listdir(d)) < 120:
        os.makedirs(d, exist_ok=True)
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', os.path.join(SRC, nn, 'live_wallpaper_android_with_time.mp4'),
                        '-frames:v', '120', '-vf', 'scale=%d:%d:flags=lanczos' % (size['sw'], size['sh']), '-q:v', '2',
                        os.path.join(d, 'f%03d.jpg')], check=True)
    return d


def rounded(w, h, r, fill):
    m = Image.new('L', (w, h), 0); ImageDraw.Draw(m).rounded_rectangle((0, 0, w - 1, h - 1), r, fill=255)
    im = Image.new('RGBA', (w, h), fill); im.putalpha(m); return im


def phone_parts(S):
    """The bezel with its shadow, and the screen mask."""
    pw, ph = S['sw'] + 2 * S['pad'], S['sh'] + 2 * S['pad']
    m = int(S['pad'] * 4)
    base = Image.new('RGBA', (pw + 2 * m, ph + 2 * m), (0, 0, 0, 0))
    sh = rounded(pw, ph, S['r'], (0, 0, 0, 150)).filter(ImageFilter.GaussianBlur(S['pad'] * 1.6))
    base.alpha_composite(sh, (m, m + S['pad']))
    base.alpha_composite(rounded(pw, ph, S['r'], (88, 84, 92, 255)), (m, m))
    base.alpha_composite(rounded(pw - 4, ph - 4, S['r'] - 2, (22, 21, 26, 255)), (m + 2, m + 2))
    mask = Image.new('L', (S['sw'], S['sh']), 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, S['sw'] - 1, S['sh'] - 1), S['r'] - S['pad'], fill=255)
    return base, mask, m


def background():
    """A deep maroon with a warm glow behind the phone, as in the earlier stories."""
    bg = Image.new('RGB', (W, H), (20, 6, 5))
    glow = Image.new('L', (W, H), 0)
    ImageDraw.Draw(glow).ellipse((W / 2 - 620, 980 - 760, W / 2 + 620, 980 + 760), fill=255)
    glow = glow.filter(ImageFilter.GaussianBlur(220))
    bg.paste(Image.new('RGB', (W, H), (92, 26, 16)), (0, 0), glow)
    return bg


def text_center(img, y, txt, f, fill, shadow=True, alpha=1.):
    layer = Image.new('RGBA', img.size, (0, 0, 0, 0)); d = ImageDraw.Draw(layer)
    w = d.textlength(txt, font=f); x = (W - w) / 2
    if shadow:
        s = Image.new('RGBA', img.size, (0, 0, 0, 0))
        ImageDraw.Draw(s).text((x, y + 3), txt, font=f, fill=(0, 0, 0, int(170 * alpha)))
        layer.alpha_composite(s.filter(ImageFilter.GaussianBlur(5)))
    d.text((x, y), txt, font=f, fill=fill + (int(255 * alpha),))
    img.alpha_composite(layer)


def header():
    """The pill, the title and the call to action: the same on every frame."""
    im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
    f = font(25, 8); txt = 'RISHI KATHA LIVE WALLPAPERS'
    tw = d.textlength(txt, font=f); pw = tw + 96; x0 = (W - pw) / 2; y0 = 262
    d.rounded_rectangle((x0, y0, x0 + pw, y0 + 54), 27, fill=(246, 234, 220, 235))
    logo = Image.open(os.path.join(ROOT, 'assets/rk/logo.png')).convert('RGBA').resize((42, 42), Image.LANCZOS)
    lm = Image.new('L', (42, 42), 0); ImageDraw.Draw(lm).ellipse((0, 0, 41, 41), fill=255)
    logo.putalpha(Image.composite(logo.getchannel('A'), Image.new('L', (42, 42), 0), lm))
    im.alpha_composite(logo, (int(x0 + 8), y0 + 6))
    d.text((x0 + 62, y0 + 12), txt, font=f, fill=(84, 34, 22))
    # title with a soft gold glow
    t = '5 Clay Gods'; w = d.textlength(t, font=MARC); tx = (W - w) / 2
    g = Image.new('RGBA', (W, H), (0, 0, 0, 0)); ImageDraw.Draw(g).text((tx, 336), t, font=MARC, fill=GOLD + (150,))
    im.alpha_composite(g.filter(ImageFilter.GaussianBlur(14)))
    ImageDraw.Draw(im).text((tx, 336), t, font=MARC, fill=GOLD)
    text_center(im, 1494, 'Get yours: tap the link', font(50, 0), (255, 255, 255))
    d = ImageDraw.Draw(im); cy = 1566
    d.line([(W / 2 - 18, cy), (W / 2, cy + 14), (W / 2 + 18, cy)], fill=GOLD, width=5, joint='curve')
    return im


def place(frame, S, parts, shot, cx, cy, scale=1., alpha=1.):
    base, mask, m = parts
    ph = base.copy(); ph.paste(shot, (m + S['pad'], m + S['pad']), mask)
    if scale != 1.:
        ph = ph.resize((max(1, int(ph.width * scale)), max(1, int(ph.height * scale))), Image.LANCZOS)
    if alpha < 1.:
        ph.putalpha(ph.getchannel('A').point(lambda v: int(v * alpha)))
    x, y = int(cx - ph.width / 2), int(cy - ph.height / 2)
    frame.alpha_composite(ph, (x, y))


def main():
    os.makedirs(WORK, exist_ok=True)
    big = [frames_for(nn, BIG, 'big') for nn, _, _ in GODS]
    small = [frames_for(nn, SMALL, 'small') for nn, _, _ in GODS]
    shot = lambda dirs, i, f: Image.open(os.path.join(dirs[i], 'f%03d.jpg' % (f % 120 + 1))).convert('RGB')
    PB, PS = phone_parts(BIG), phone_parts(SMALL)
    BG = background().convert('RGBA'); HD = header()
    fsub = font(40, 2)
    N = len(GODS); SLIDE = .42; HOLD = (DROP - (N - 1) * SLIDE) / N; GAP = 760; CY = 1018
    # the grid: 3 on top, 2 below
    gw = SMALL['sw'] + 2 * SMALL['pad'] + 26; gh = SMALL['sh'] + 2 * SMALL['pad'] + 22
    GRID = [(W / 2 + (i - 1) * gw, 520 + gh / 2) for i in range(3)] + [(W / 2 + (i - .5) * gw, 520 + gh * 1.5) for i in range(2)]
    still = float(sys.argv[1].split('=')[1]) if len(sys.argv) > 1 and sys.argv[1].startswith('--still=') else None
    times = [still] if still is not None else [n / FPS for n in range(int(DUR * FPS))]
    enc = None
    if still is None:
        os.makedirs(OUT, exist_ok=True)
        enc = subprocess.Popen(['ffmpeg', '-v', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '%dx%d' % (W, H),
                                '-r', str(FPS), '-i', '-', '-ss', '0', '-t', str(DUR), '-i', MUSIC, '-map', '0:v', '-map', '1:a',
                                '-c:v', 'libx264', '-crf', '17', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-c:a', 'aac',
                                '-b:a', '192k', '-shortest', '-movflags', '+faststart',
                                os.path.join(OUT, 'wallpapers_claytoy_story.mp4')], stdin=subprocess.PIPE)
    for t in times:
        fr = BG.copy(); fi = int(round(t * FPS))
        if t < DROP:
            # where the carousel is: k = index of the centred phone, as a float
            seg = HOLD + SLIDE; i = int(t // seg); u = t - i * seg
            k = i + (ease((u - HOLD) / SLIDE) if u > HOLD else 0.)
            k = min(k, N - 1)
            for j in range(N):
                cx = W / 2 + (j - k) * GAP
                if -400 < cx < W + 400:
                    place(fr, BIG, PB, shot(big, j, fi), cx, CY)
            # the caption under the title follows the centred phone, fading through the slide
            j = int(round(k)); a = 1 - min(1., abs(k - j) * 2.2)
            _, nm, what = GODS[j]
            text_center(fr, 470, '%s  ·  %s' % (nm, what), fsub, CREAM, alpha=a)
        else:
            # the drop: the last phone shrinks into its grid cell, the others pop in one after another
            v = t - DROP
            for j in range(N):
                gx, gy = GRID[j]
                if j == N - 1:
                    e = ease(v / .38)
                    s = 1 + (SMALL['sw'] / BIG['sw'] - 1) * e
                    if e < 1:
                        place(fr, BIG, PB, shot(big, j, fi), W / 2 + (gx - W / 2) * e, CY + (gy - CY) * e, scale=s)
                    else:
                        place(fr, SMALL, PS, shot(small, j, fi), gx, gy)
                else:
                    e = ease((v - .06 * j) / .32)
                    if e > 0:
                        place(fr, SMALL, PS, shot(small, j, fi), gx, gy, scale=.7 + .3 * e, alpha=e)
            text_center(fr, 470, 'Little clay gods that come alive', fsub, CREAM, alpha=ease(v / .3))
        fr.alpha_composite(HD)
        rgb = fr.convert('RGB')
        if enc: enc.stdin.write(rgb.tobytes())
        if still is not None or abs(t - (DUR - 1 / FPS)) < 1e-6:
            rgb.save(os.path.join(OUT, 'last_frame.png' if still is None else '_still_%.2f.png' % still))
    if enc:
        enc.stdin.close(); enc.wait()
        shutil.rmtree(WORK, ignore_errors=True)
        print('STORY', os.path.join(OUT, 'wallpapers_claytoy_story.mp4'))


if __name__ == '__main__':
    main()
