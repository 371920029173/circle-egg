from PIL import Image
import sys

for f in sys.argv[1:]:
    im = Image.open(f)
    a = im.convert('RGBA').split()[3]
    w, h = a.size
    px = a.load()
    xs = []
    ys = []
    n = 0
    for y in range(0, h, 2):
        for x in range(0, w, 2):
            if px[x, y] > 40:
                xs.append(x)
                ys.append(y)
                n += 1
    if not xs:
        print(f, 'nothing lit')
        continue
    print(
        f'{f}  lit={n}  bbox x=({min(xs)},{max(xs)}) y=({min(ys)},{max(ys)})  '
        f'size={max(xs) - min(xs)}x{max(ys) - min(ys)}  canvas={w}x{h}'
    )
