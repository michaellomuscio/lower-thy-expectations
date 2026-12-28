# several pictures in one:  python3 test/sheet.py out.png <columns> <width of each> a.png b.png ...
import sys
from PIL import Image
out, cols, w = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]); ims = []
for f in sys.argv[4:]:
    try:
        im = Image.open(f).convert('RGB'); ims.append(im.resize((w, round(im.height * w / im.width)), Image.LANCZOS))
    except Exception as e: print(f, e)
h = max(i.height for i in ims); rows = -(-len(ims) // cols); S = Image.new('RGB', (cols * (w + 8), rows * (h + 8)), (90, 90, 90))
for k, i in enumerate(ims): S.paste(i, ((k % cols) * (w + 8), (k // cols) * (h + 8)))
S.save(out); print(out, S.size)
