from PIL import Image
import sys

CHARS = ' .:-=+*#%@'

def ascii_map(path, cols=72, rows=28):
    im = Image.open(path).convert('L')
    w, h = im.size
    small = im.resize((cols, rows), Image.BOX)
    print(f'== {path}  {w}x{h}')
    print('   mean=%.2f' % (sum(small.getdata()) / (cols * rows)))
    for y in range(rows):
        line = ''
        for x in range(cols):
            v = small.getpixel((x, y))
            idx = min(len(CHARS) - 1, int(v / 255 * (len(CHARS) - 1) * 2.2))
            line += CHARS[idx]
        print('   |' + line + '|')

for p in sys.argv[1:]:
    ascii_map(p)
