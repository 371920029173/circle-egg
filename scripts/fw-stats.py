from PIL import Image
import sys

def stats(path):
    im = Image.open(path).convert('L')
    w, h = im.size
    px = list(im.get_flattened_data()) if hasattr(im, 'get_flattened_data') else list(im.getdata())
    total = len(px)
    out = {'path': path, 'size': f'{w}x{h}', 'mean': round(sum(px) / total, 2)}
    for th in (60, 120, 180, 230):
        out[f'>{th}'] = round(sum(1 for p in px if p > th) / total * 100, 3)
    out['max'] = max(px)
    # 中心 40% 区域里的亮像素
    x0, x1 = int(w * 0.3), int(w * 0.7)
    y0, y1 = int(h * 0.2), int(h * 0.8)
    c = 0
    cn = 0
    for y in range(y0, y1, 2):
        for x in range(x0, x1, 2):
            cn += 1
            if im.getpixel((x, y)) > 120:
                c += 1
    out['center>120%'] = round(c / cn * 100, 3)
    return out

for p in sys.argv[1:]:
    s = stats(p)
    print(f"{s['path']:<34} {s['size']:>9}  mean={s['mean']:>5}  " + '  '.join(f"{k}={s[k]}" for k in ('>60', '>120', '>180', '>230', 'center>120%', 'max')))
