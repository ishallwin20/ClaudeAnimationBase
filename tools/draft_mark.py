# draft_mark.py: the review copy of a collab reel: a fixed band across the bottom of every frame, "DRAFT SHARED BY
# RISHIKATHA", so the partner can't post the draft from their own profile. The final reel stays clean.
#   python3 tools/draft_mark.py out/<name>_out/<name>.mp4 out/<name>_out/<name>_DRAFT.mp4
import subprocess, sys, tempfile, os
from PIL import Image, ImageDraw, ImageFont
src, dst = sys.argv[1], sys.argv[2]
W, H, y0 = 1080, 1920, 1560
im = Image.new('RGBA', (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
d.rectangle([0, y0, W, H], fill=(10, 8, 8, 225)); d.rectangle([0, y0, W, y0 + 8], fill=(241, 90, 36, 255))
f1 = ImageFont.truetype('assets/fonts/Andika-Bold.ttf', 74); f2 = ImageFont.truetype('assets/fonts/Andika-Bold.ttf', 40)
for txt, f, y, col in [('DRAFT', f1, y0 + 95, (241, 90, 36, 255)), ('SHARED BY RISHIKATHA · NOT FOR POSTING', f2, y0 + 185, (255, 243, 220, 255)), ('@therishikatha', f2, y0 + 250, (190, 200, 196, 255))]:
    w = d.textlength(txt, font=f); d.text(((W - w) / 2, y), txt, font=f, fill=col, anchor='lm')
png = os.path.join(tempfile.mkdtemp(), 'mark.png'); im.save(png)
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-i', src, '-i', png, '-filter_complex', '[0:v][1:v]overlay=0:0', '-c:v', 'libx264', '-crf', '20', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'copy', dst], check=True)
print('wrote', dst)
