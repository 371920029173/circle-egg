from PIL import Image
import sys

def inspect(path):
    im = Image.open(path).convert('RGB')
    w, h = im.size
    g = im.convert('L')
    px = list(g.getdata())
    total = len(px)
    mean = sum(px) / total
    mx = max(px)
    bright = sum(1 for p in px if p > 120) / total
    verybright = sum(1 for p in px if p > 200) / total
    # sample a few points
    def at(fx, fy):
        return im.getpixel((int(w * fx), int(h * fy)))
    print(f'== {path}  {w}x{h}')
    print(f'   mean={mean:.2f} max={mx} >120={bright*100:.2f}% >200={verybright*100:.2f}%')
    for name, (fx, fy) in {
        'center': (0.5, 0.5),
        'top-left': (0.05, 0.05),
        'bottom-center': (0.5, 0.92),
        'quarter': (0.5, 0.25),
    }.items():
        print(f'   {name:14s} {at(fx, fy)}')
    # bright rows profile (10 bands)
    band = h // 10
    rows = []
    for i in range(10):
        seg = px[i * band:(i + 1) * band]
        rows.append(round(sum(seg) / max(1, len(seg)), 1))
    print('   row-bands brightness:', rows)

for p in sys.argv[1:]:
    inspect(p)
