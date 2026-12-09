"""Draws the vault's gold seal and the grain tile as raster art.
Run by hand when the mark changes: python3 scripts/make-seal-art.py
Output: img/seal-mark.png (512px, transparent), img/grain.png (96px tile)."""
import math, random
from PIL import Image, ImageDraw, ImageFilter

S = 512
C = S // 2
GOLD = (201, 162, 75)
GOLD_L = (242, 223, 174)
GOLD_M = (214, 176, 96)
GOLD_D = (122, 96, 40)
GOLD_XD = (86, 66, 26)

def wobble(r, a, amp=2.2, freq=6):
    return r + amp * math.sin(freq * a)

# --- seal body -------------------------------------------------------------
seal = Image.new('RGBA', (S, S), (0, 0, 0, 0))
d = ImageDraw.Draw(seal)

# outer ring (slightly wavy edge, so it reads as struck metal, not a vector circle)
pts_out, pts_in = [], []
for i in range(720):
    a = 2 * math.pi * i / 720
    pts_out.append((C + wobble(238, a) * math.cos(a), C + wobble(238, a) * math.sin(a)))
    pts_in.append((C + wobble(214, a) * math.cos(a), C + wobble(214, a) * math.sin(a)))
d.polygon(pts_out + pts_in[::-1], fill=GOLD_M + (255,))

# inner disc
disc = Image.new('RGBA', (S, S), (0, 0, 0, 0))
dd = ImageDraw.Draw(disc)
dd.ellipse([C - 210, C - 210, C + 210, C + 210], fill=GOLD + (255,))
# radial shading: light from top-left, shadow bottom-right
shade = Image.new('RGBA', (S, S), (0, 0, 0, 0))
sd = ImageDraw.Draw(shade)
for i in range(210, 0, -2):
    t = i / 210.0
    lx = 0.32 * (1 - t)
    col = (int(GOLD_L[0] * (1 - t) + GOLD[0] * t), int(GOLD_L[1] * (1 - t) + GOLD[1] * t), int(GOLD_L[2] * (1 - t) + GOLD[2] * t))
    sd.ellipse([C - i + lx * 40, C - i + lx * 46, C + i + lx * 40, C + i + lx * 46], fill=col + (255,))
seal.alpha_composite(disc)
seal.alpha_composite(shade.filter(ImageFilter.GaussianBlur(6)))

# relief: sun and the two Nile waves, pressed into the metal and clipped to the disc
def wave(y0, amp, thick, alpha):
    layer = Image.new('RGBA', (S, S), (0, 0, 0, 0))
    ld = ImageDraw.Draw(layer)
    pts = []
    for i in range(-40, S + 41, 4):
        pts.append((i, y0 + amp * math.sin((i / S) * math.pi * 3.1)))
    ld.line(pts, fill=GOLD_XD + (alpha,), width=thick, joint='curve')
    return layer

relief = Image.new('RGBA', (S, S), (0, 0, 0, 0))
rd = ImageDraw.Draw(relief)
rd.ellipse([C - 52, C - 96, C + 52, C + 8], fill=GOLD_XD + (245,))
relief.alpha_composite(wave(C + 30, 17, 18, 235))
relief.alpha_composite(wave(C + 72, 14, 15, 160))

disc_mask = Image.new('L', (S, S), 0)
ImageDraw.Draw(disc_mask).ellipse([C - 208, C - 208, C + 208, C + 208], fill=255)
relief.putalpha(Image.composite(relief.split()[3], Image.new('L', (S, S), 0), disc_mask))

# light lip: the same shapes shifted down, showing as the raised edge below the groove
lip = Image.new('RGBA', (S, S), (0, 0, 0, 0))
lip.paste(Image.new('RGBA', (S, S), (255, 240, 198, 255)), (0, 5), relief.split()[3].point(lambda v: int(v * 0.55)))
seal.alpha_composite(lip)
seal.alpha_composite(relief)

# bevel: bright arc top, dark arc bottom on the rim
bev = Image.new('RGBA', (S, S), (0, 0, 0, 0))
bd = ImageDraw.Draw(bev)
bd.arc([C - 238, C - 238, C + 238, C + 238], 150, 330, fill=GOLD_L + (190,), width=10)
bd.arc([C - 238, C - 238, C + 238, C + 238], 330, 150, fill=GOLD_XD + (150,), width=12)
seal.alpha_composite(bev.filter(ImageFilter.GaussianBlur(3)))

# grain: fine gold flecks inside the mark
rnd = random.Random(7)
grain = Image.new('RGBA', (S, S), (0, 0, 0, 0))
gp = grain.load()
for y in range(S):
    for x in range(S):
        if (x - C) ** 2 + (y - C) ** 2 > 236 ** 2:
            continue
        v = rnd.random()
        if v > 0.72:
            a = int((v - 0.72) / 0.28 * 46)
            gp[x, y] = (255, 238, 190, a)
        elif v < 0.16:
            gp[x, y] = (60, 44, 14, int((0.16 - v) / 0.16 * 30))
seal.alpha_composite(grain)

# soft edge: a touch of blur on the alpha only
a = seal.split()[3].filter(ImageFilter.GaussianBlur(1.1))
seal.putalpha(a)
# palette-compress: gold on transparent compresses badly as full RGBA
seal = seal.quantize(colors=96, method=Image.FASTOCTREE)
seal.save('img/seal-mark.png', optimize=True)

# --- grain tile ------------------------------------------------------------
G = 96
tile = Image.new('RGBA', (G, G), (0, 0, 0, 0))
tp = tile.load()
rnd = random.Random(3)
for y in range(G):
    for x in range(G):
        v = rnd.random()
        if v > 0.5:
            tp[x, y] = (255, 226, 160, int((v - 0.5) / 0.5 * 26))
        else:
            tp[x, y] = (0, 0, 0, int((0.5 - v) / 0.5 * 18))
tile = tile.quantize(colors=24, method=Image.FASTOCTREE)
tile.save('img/grain.png', optimize=True)
print('ok')
