"""Turns the cut-out leopards into layers the sketch can move.
usage: python3 leopard_layers.py <folder with snow1.png snowle2.png snowle3.png>"""
import sys, numpy as np, cv2
from scipy import ndimage as nd
src, out = sys.argv[1], "sketches/assets/private/"
rng = np.random.default_rng(3)

def load(name, width):
    im = cv2.imread(f"{src}/{name}.png", cv2.IMREAD_UNCHANGED).astype(np.float32)
    ys, xs = np.where(im[..., 3] > 8); im = im[ys.min():ys.max() + 1, xs.min():xs.max() + 1]
    a = im[..., 3] / 255
    rgb = np.where(a[..., None] > .02, im[..., :3], 0)
    # Take edge colours from inside the animal, so no old background shows
    solid = nd.binary_erosion(a > .97, iterations=3)
    idx = nd.distance_transform_edt(~solid, return_distances=False, return_indices=True)
    fill = rgb[idx[0], idx[1]]; k = np.clip((nd.distance_transform_edt(a > .5) - 1) / 4, 0, 1)[..., None]
    rgb = rgb * k + cv2.GaussianBlur(fill, (0, 0), 1.2) * (1 - k)
    a = np.clip((a - .25) / .7, 0, 1)
    h = round(im.shape[0] * width / im.shape[1]); f = cv2.INTER_AREA if width < im.shape[1] else cv2.INTER_LANCZOS4
    return np.clip(cv2.resize(rgb, (width, h), interpolation=f), 0, 255), np.clip(cv2.resize(a, (width, h), interpolation=cv2.INTER_LINEAR), 0, 1)

def grade(rgb, a, sat, target=None):
    lab = cv2.cvtColor((rgb / 255).astype(np.float32), cv2.COLOR_BGR2LAB); m = a > .9
    if target:
        L = lab[..., 0]; lo, hi = np.percentile(L[m], [2, 98]); lab[..., 0] = np.clip((L - lo) / (hi - lo), 0, 1.05) ** target[2] * (target[1] - target[0]) + target[0]
    lab[..., 1] = (lab[..., 1] - (lab[..., 1][m].mean() if target else 0)) * sat + (1 if target else 0)
    lab[..., 2] = (lab[..., 2] - (lab[..., 2][m].mean() if target else 0)) * sat + (5 if target else 0)
    return np.clip(cv2.cvtColor(lab, cv2.COLOR_LAB2BGR), 0, 1) * 255

def save(name, rgb, a): cv2.imwrite(out + name + ".webp", np.dstack([rgb, a * 255]).round().astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 90])

rgb, a = load("snow1", 1500); H, W = a.shape; print(W, H)
rgb = grade(rgb, a, .62)
def poly(pts, feather, rough=0):
    m = np.zeros((H, W), np.float32); cv2.fillPoly(m, [np.array(pts, np.int32)], 1.0)
    if rough:
        n = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), 2.2); n2 = cv2.GaussianBlur(rng.standard_normal((H, W)).astype(np.float32), (0, 0), 5)
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32); m = cv2.remap(m, xx + n2 * 60 * rough, yy + n * 40 * rough, cv2.INTER_LINEAR)
    return cv2.GaussianBlur(m, (0, 0), feather)
# cut lines: where a far leg or the tail goes behind the body
tail_cut = poly([(0, 480), (340, 520), (392, 492), (410, 545), (394, 600), (398, 660), (420, 722), (420, 851), (0, 851)], 1.6)
fh_cut = poly([(503, 655), (545, 630), (640, 604), (770, 566), (770, 640), (680, 760), (680, 851), (522, 851), (524, 805), (516, 725)], 2.2)
ff_cut = poly([(1150, 508), (1215, 505), (1290, 492), (1400, 455), (1500, 700), (1500, 851), (1290, 851), (1230, 690), (1168, 560)], 5, .5)
save("body", rgb, a * (1 - tail_cut) * (1 - fh_cut) * (1 - ff_cut))
save("tail", rgb, a * poly([(0, 560), (330, 640), (385, 500), (470, 470), (490, 560), (440, 640), (400, 650), (418, 722), (418, 851), (0, 851)], 2) * (1 - poly([(396, 610), (520, 600), (520, 851), (425, 851), (420, 722)], 1.5)))
save("farhind", rgb, a * poly([(506, 655), (540, 560), (600, 470), (760, 470), (790, 600), (680, 760), (680, 851), (524, 851), (526, 805), (518, 725)], 1.5))
save("farfront", rgb, a * poly([(1150, 420), (1200, 370), (1360, 370), (1400, 512), (1500, 700), (1500, 851), (1290, 851), (1230, 690), (1168, 560)], 3))
r2, a2 = load("snowle2", 1100); r2 = cv2.fastNlMeansDenoisingColored(r2.astype(np.uint8), None, 3, 6, 5, 13).astype(np.float32); save("sit", cv2.addWeighted(g := grade(r2, a2, .8, (12, 88, .85)), 1.2, cv2.GaussianBlur(g, (0, 0), 2), -.2, 0).clip(0, 255), a2); print("sit", a2.shape[::-1])
r3, a3 = load("snowle3", 1000); save("face", grade(r3, a3, .8, (8, 92, 1)), a3); print("face", a3.shape[::-1])
