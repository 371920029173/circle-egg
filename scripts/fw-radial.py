from PIL import Image
import sys
import math

for f in sys.argv[1:]:
    im = Image.open(f)
    a = im.convert('RGBA').split()[3]
    w, h = a.size
    px = a.load()
    cx, cy = w // 2, h // 2
    radii = []
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            if px[x, y] > 60:
                radii.append(math.hypot(x - cx, y - cy))
    if not radii:
        print(f, 'nothing lit')
        continue
    radii.sort()
    n = len(radii)
    print(
        f'{f}  lit={n}  median_r={radii[n // 2]:.0f}px  p90={radii[int(n * 0.9)]:.0f}px  '
        f'max_r={radii[-1]:.0f}px  (canvas {w}x{h})'
    )
