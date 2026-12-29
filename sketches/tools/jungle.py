"""Builds the jungle layers. The tree shapes come from Sathvik's own photo; trunks, ferns, vines and leaves are drawn here."""
import numpy as np, cv2, sys
which = sys.argv[1]; W, H = 3000, 1100; rng = np.random.default_rng({"back": 1, "mid": 2, "near": 3, "front": 4}[which])
def tree():
    im = cv2.imread("src/photos/IMG-20241116-WA0013.jpg"); s = 1500 / im.shape[1]; im = cv2.resize(im, None, fx=s, fy=s, interpolation=cv2.INTER_AREA).astype(np.float32)
    g = im.mean(-1); a = np.clip((128 - g) / 60, 0, 1); a[int(.80 * a.shape[0]):] = 0; x1 = int(.37 * a.shape[1]); a = a[:, :x1]
    a[:, -40:] *= np.linspace(1, 0, 40); a[int(.62 * a.shape[0]):, int(.55 * x1):] = 0
    # The photo cuts the tree off at its edges: break those edges up into leaves
    h, w = a.shape; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); e = np.minimum(np.minimum(xx / (.30 * w), (h * .74 - yy) / (.22 * h)), np.minimum(yy / (.05 * h), 1))
    r = np.random.default_rng(5); leaf = cv2.GaussianBlur(r.standard_normal((h, w)).astype(np.float32), (0, 0), 2.4); leaf /= leaf.std(); clump = cv2.GaussianBlur(r.standard_normal((h, w)).astype(np.float32), (0, 0), 22); clump /= clump.std()
    return a * np.clip((e - .45 + leaf * .16 + clump * .22) * 5, 0, 1)
img = np.zeros((H, W, 4), np.float32)
def lay(col, a):
    a = a[..., None]; o = img[..., 3:4]; n = a + o * (1 - a); img[..., :3] = np.where(n > 0, (np.asarray(col, np.float32) * a + img[..., :3] * o * (1 - a)) / np.maximum(n, 1e-4), 0); img[..., 3:4] = n
def poly(mask, pts, v=1.0): cv2.fillPoly(mask, [np.round(np.asarray(pts) * 16).astype(np.int32)], float(v), cv2.LINE_AA, 4)
def wrap(fn, x, r):  # draw twice near the edge, so the layer repeats without a seam
    fn(x)
    if x - r < 0: fn(x + W)
    if x + r > W: fn(x - W)
def trunk(x, w, lean, col, light):
    def d(x):
        m = np.zeros((H, W), np.float32); ys = np.linspace(-20, H + 20, 60); wob = np.cumsum(rng2.standard_normal(60)) * w * .012
        cx = x + lean * (ys / H - 1) + wob; hw = w / 2 * (1 + .9 * np.clip((ys - H * .78) / (H * .25), 0, 1) ** 2)
        poly(m, np.r_[np.c_[cx - hw, ys], np.c_[cx + hw, ys][::-1]]); x0, x1 = int(max(0, cx.min() - w * 2)), int(min(W, cx.max() + w * 2))
        if x1 <= x0: return
        xx = np.arange(W, dtype=np.float32); c = np.interp(np.arange(H), ys, cx)[:, None]; hh = np.interp(np.arange(H), ys, hw)[:, None]
        u = (xx[None] - c) / hh; bark = cv2.GaussianBlur(cv2.resize(rng2.standard_normal((H // 26, W // 4)).astype(np.float32), (W, H), interpolation=cv2.INTER_LINEAR), (0, 0), .8)
        lit = np.clip(1 - np.abs(u + .55) * 1.1, 0, 1) ** 1.6
        lay(np.asarray(col)[None, None] * (1 + bark[..., None] * .20) + np.asarray(light)[None, None] * lit[..., None] * (1 + bark[..., None] * .5), m)
    s = rng.integers(1 << 30); 
    def dd(x):
        global rng2; rng2 = np.random.default_rng(s); d(x)
    wrap(dd, x, w * 3)
def leaflet(m, x, y, a, l, w, v):
    t = np.linspace(0, 1, 7); prof = np.sin(t ** .8 * np.pi) * w; c, s = np.cos(a), np.sin(a); d = t * l
    poly(m, np.r_[np.c_[x + c * d - s * prof, y + s * d + c * prof], np.c_[x + c * d + s * prof, y + s * d - c * prof][::-1]], v)
def frond(m, v, x, y, a, L, droop, wide):
    n = 26; px, py = x, y
    for i in range(n):
        t = i / n; a2 = a + droop * t * t; px += np.cos(a2) * L / n; py += np.sin(a2) * L / n; l = L * wide * np.sin((t * .92 + .08) * np.pi) ** .7 * (1 - t * .35)
        for sgn in (-1, 1): 
            aa = a2 + sgn * (1.15 - t * .5); k = .55 + .45 * np.clip(-np.sin(aa), 0, 1) + rng.uniform(-.12, .12)
            mm = np.zeros((1, 1)); leaflet(m, px, py, aa, l, max(1.2, l * .11), 1); leaflet(v, px, py, aa, l, max(1.2, l * .11), k)
def ferns(count, ybase, size, dark, light, blur=0):
    m, v = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32)
    for _ in range(count):
        x = rng.uniform(0, W); S = size * rng.uniform(.6, 1.25); y = ybase + rng.uniform(-10, 60)
        for a in np.linspace(-2.95, -.2, rng.integers(7, 11)) + rng.uniform(-.1, .1):
            dr = (1.5 if a > -1.57 else -1.5) * rng.uniform(.6, 1); st = rng.bit_generator.state
            for xo in ([0] + ([W] if x - S * 1.2 < 0 else []) + ([-W] if x + S * 1.2 > W else [])): rng.bit_generator.state = st; frond(m, v, x + xo, y, a, S * (.8 + .3 * abs(np.sin(a))), dr, .24)
    if blur: m, v = (cv2.GaussianBlur(q, (0, 0), blur) for q in (m, v))
    lay(np.asarray(dark)[None, None] * (1 - v[..., None]) + np.asarray(light)[None, None] * v[..., None], np.clip(m, 0, 1))
def canopy(T, count, ylo, yhi, smin, smax, col, hang=False):
    acc = np.zeros((H, W * 2), np.float32)
    for _ in range(count):
        s = rng.uniform(smin, smax); t = cv2.resize(T, None, fx=s, fy=s, interpolation=cv2.INTER_AREA)
        if rng.random() < .5: t = t[:, ::-1]
        if hang: t = t[::-1]
        x = int(rng.uniform(0, W)); y = int(rng.uniform(ylo, yhi)) - (0 if hang else t.shape[0]); y0, y1 = max(0, y), min(H, y + t.shape[0]); x1 = min(W * 2, x + t.shape[1])
        if y1 > y0: acc[y0:y1, x:x1] = np.maximum(acc[y0:y1, x:x1], t[y0 - y:y1 - y, :x1 - x])
    lay(col, np.maximum(acc[:, :W], acc[:, W:]))
def vines(n, col, w, lo, hi):
    m = np.zeros((H, W), np.float32)
    for _ in range(n):
        x = rng.uniform(40, W - 40); L = rng.uniform(lo, hi) * H; sway = rng.uniform(-60, 60); t = np.linspace(0, 1, 40); p = np.c_[x + np.sin(t * 2.4 + rng.uniform(0, 6)) * sway * t, t * L]
        cv2.polylines(m, [np.round(p * 16).astype(np.int32)], False, 1.0, w, cv2.LINE_AA, 4)
        for k in range(4, 40, 2): leaflet(m, p[k, 0], p[k, 1], rng.uniform(.6, 2.5), rng.uniform(12, 26), rng.uniform(3, 6), 1)
    lay(col, m)
def bigleaf(x, y, a, L, dark, light):
    m, v = np.zeros((H, W), np.float32), np.zeros((H, W), np.float32); t = np.linspace(0, 1, 40); w = L * .36 * np.sin(t ** .62 * np.pi) ** .8; c, s = np.cos(a), np.sin(a)
    for sg in (-1, 1):
        ww = w * (1 - .62 * (np.sin(t * 34) > .72) * (t > .15) * (t < .85)); e = np.c_[x + c * t * L - s * ww * sg, y + s * t * L + c * ww * sg]; mid = np.c_[x + c * t * L, y + s * t * L]
        poly(m, np.r_[e, mid[::-1]]); poly(v, np.r_[e, mid[::-1]], .75 if sg * np.cos(a) < 0 else .25)
    return m, v, dark, light
if which == "back":
    T = tree(); canopy(T, 26, 760, 960, .5, .95, (150, 172, 140)); 
    for _ in range(16): trunk(rng.uniform(0, W), rng.uniform(16, 34), rng.uniform(-60, 60), (128, 152, 120), (24, 30, 26))
    canopy(T, 16, 700, 900, .7, 1.1, (120, 146, 112)); canopy(T, 14, -60, 40, .5, .9, (124, 148, 116), True)
    fog = np.linspace(0, 1, H)[:, None, None] ** 2 * .55; img[..., :3] = img[..., :3] * (1 - fog) + np.array([176, 200, 172]) * fog
if which == "mid":
    T = tree(); canopy(T, 9, 860, 1020, .8, 1.3, (74, 98, 66))
    for _ in range(9): trunk(rng.uniform(0, W), rng.uniform(44, 86), rng.uniform(-110, 110), (52, 74, 52), (50, 70, 58))
    vines(16, (50, 74, 48), 3, .25, .6); canopy(T, 10, -260, -110, .7, 1.1, (56, 80, 50), True); ferns(18, 1010, 190, (44, 70, 40), (84, 128, 82))
if which == "near":
    T = tree()
    for _ in range(4): trunk(rng.uniform(0, W), rng.uniform(120, 190), rng.uniform(-90, 90), (20, 32, 22), (34, 54, 46))
    vines(12, (18, 32, 18), 4, .2, .5); ferns(17, 1090, 230, (16, 32, 16), (48, 92, 58))
if which == "front":
    dark, light = (6, 13, 6), (16, 36, 20)
    for i in range(6):
        up = False; x = (i + .5) * W / 6 + rng.uniform(-70, 70); base = -1.57 if not up else 1.57
        for a in base + np.linspace(-1.0, 1.0, 5) + rng.uniform(-.15, .15): 
            L = rng.uniform(260, 430); parts = [bigleaf(x + o, H + 40, a, L, dark, light) for o in (0, W, -W)]; m, v = (np.maximum.reduce([q[k] for q in parts]) for k in (0, 1)); d, l = dark, light; m, v = cv2.GaussianBlur(m, (0, 0), 10), cv2.GaussianBlur(v, (0, 0), 10); lay(np.array(d)[None, None] * (1 - v[..., None]) + np.array(l)[None, None] * v[..., None], np.clip(m, 0, 1))
out = img.copy(); out[..., 3] *= 255
cv2.imwrite(f"sketches/assets/jungle-{which}.webp", np.clip(out, 0, 255).astype(np.uint8), [cv2.IMWRITE_WEBP_QUALITY, 82])
