# turns the raw pictures of one folder into the ones the README and the page use:  python3 tools/pack.py <folder>   (needs Pillow)
import glob, os, sys
from concurrent.futures import ProcessPoolExecutor
from PIL import Image
src, root = sys.argv[1], os.path.dirname(os.path.dirname(os.path.abspath(__file__))); out = os.path.join(root, 'media')
CLIPS = {'explore': (34, 70), 'fight': (34, 33), 'box': (22, 60)}  # quality, and the picture that stands for the clip when nothing should move
def load(f): return Image.open(f).convert('RGB')
def poster(f): n = os.path.basename(f)[7:-4]; load(f).save(os.path.join(out, n + '.webp'), lossless=True, quality=100, method=6); return n
def phone(f): n = os.path.basename(f)[:-4]; load(f).save(os.path.join(out, 'phone-' + n + '.webp'), quality=90, method=6); return n
def clip(n):
    q, still = CLIPS[n]; L = [load(f) for f in sorted(glob.glob(os.path.join(src, 'film-' + n + '-*.png')))]
    if not L: return n + ': no pictures'
    L = [im.resize((im.width // 2, im.height // 2), Image.LANCZOS) for im in L]; L[min(still, len(L) - 1)].save(os.path.join(out, 'clip-' + n + '-still.webp'), quality=88, method=6)
    L[0].save(os.path.join(out, 'clip-' + n + '.webp'), save_all=True, append_images=L[1:], duration=83, loop=0, quality=q, method=4); return n
if __name__ == '__main__':
    os.makedirs(out, exist_ok=True); P = [f for f in glob.glob(os.path.join(src, 'poster-*.png')) if not f.endswith(('-card.png', '-icon.png'))]; H = [f for f in glob.glob(os.path.join(src, '*.png')) if not os.path.basename(f).startswith(('poster-', 'film-'))]
    for n, to, o in (('card', 'docs/card.jpg', dict(quality=88, optimize=True, progressive=True)), ('icon', 'docs/icon.png', dict(optimize=True))):
        f = os.path.join(src, 'poster-' + n + '.png')
        if os.path.exists(f): load(f).save(os.path.join(root, to), **o)
    with ProcessPoolExecutor(3) as pool: done = list(pool.map(clip, CLIPS)) + list(pool.map(poster, P)) + list(pool.map(phone, H))
    size = sum(os.path.getsize(f) for f in glob.glob(os.path.join(out, '*'))); print(len(done), 'pictures,', round(size / 1e6, 1), 'MB in media/')
