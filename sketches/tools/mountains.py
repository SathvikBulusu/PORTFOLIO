"""Renders snow mountains from a made-up height map. Original artwork, no photos."""
import numpy as np, cv2, sys
def noise(n, cells, rng): return cv2.resize(rng.standard_normal((cells + 3, cells + 3)).astype(np.float32), (n, n), interpolation=cv2.INTER_CUBIC)
def land(seed, n=3072, base=8):
    rng = np.random.default_rng(seed); yy, xx = np.mgrid[0:n, 0:n].astype(np.float32)
    wx, wy = noise(n, 6, rng) * 90, noise(n, 6, rng) * 90
    h = np.zeros((n, n), np.float32); amp, w, c = 1.0, 1.0, base
    for o in range(9):
        r = 1 - np.abs(np.clip(noise(n, c, rng) * .75, -1, 1)); r = r * r
        h += amp * r * w; w = np.clip(r * 1.5, 0, 1); amp *= .5; c *= 2
        if o == 2: h = cv2.remap(h, xx + wx, yy + wy, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    return h
def render(name, seed, W, H, scale, cam, near, far, fov, fog0, fog1, horizon, rise, night):
    h = land(seed); h = (h - h.min()) / (h.max() - h.min()); h = cv2.GaussianBlur(h ** 1.25, (0, 0), .9) * scale; n = h.shape[0]
    # Low ground in front, the range rising behind it
    d = (n - 20 - np.arange(n, dtype=np.float32) - near) / (far - near); r = np.clip((d - .02) / rise, 0, 1); h *= (.10 + .90 * r * r * (3 - 2 * r))[:, None]
    gy, gx = np.gradient(cv2.GaussianBlur(h, (0, 0), .8)); nz = 1 / np.sqrt(gx ** 2 + gy ** 2 + 1)
    L = np.array([-.80, .30, .42]); L /= np.linalg.norm(L)
    lit = np.clip((-gx * L[0] - gy * L[1] + L[2]) * nz, 0, 1)
    big = cv2.GaussianBlur(h, (0, 0), 26); ao = np.clip(.62 + (h - big) / (scale * .22), .35, 1.1)
    rng = np.random.default_rng(seed + 9); g = noise(n, 700, rng)
    cut = np.percentile(nz[:int(n * .62)], 9); snow = np.clip((nz - cut + g * .05 + lit * .16 - .06) / .09, 0, 1)[..., None]
    rock = np.array([96, 88, 84], np.float32) * (1 + g[..., None] * .16)
    white = np.array([255, 251, 247], np.float32)
    col = (rock * (1 - snow) + white * snow) * (np.array([1.0, .86, .78]) * .52 * ao[..., None] + np.array([.90, .97, 1.0]) * (np.clip(lit * 1.25, 0, 1.1) ** 1.1 * .80)[..., None])
    zs = near * (far / near) ** np.linspace(0, 1, 1500); u = np.linspace(-1, 1, W) * fov
    X = (n / 2 + u[None] * zs[:, None]).astype(np.float32); Y = np.repeat((n - 20 - zs)[:, None], W, 1).astype(np.float32)
    hh = cv2.remap(h, X, Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT); cc = cv2.remap(np.clip(col, 0, 255).astype(np.float32), X, Y, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REFLECT)
    sy = horizon * H - (hh - cam) / zs[:, None] * (W / 2 / fov); top = np.minimum.accumulate(sy, 0)
    out = np.zeros((H, W, 4), np.float32); rows = np.arange(H)
    f = np.clip(((zs - near) / (far - near)) ** .8, 0, 1) * (fog1 - fog0) + fog0; mist = np.array([240, 236, 232], np.float32)
    for x in range(W):
        i = np.searchsorted(-top[:, x], -rows.astype(np.float32)); ok = i < len(zs); k = np.minimum(i, len(zs) - 1)
        out[:, x, :3] = cc[k, x] * (1 - f[k, None]) + mist * f[k, None]; out[:, x, 3] = ok * 255
    out[..., 3] = cv2.GaussianBlur(out[..., 3], (0, 0), .7)
    low = np.clip((rows / H - .62) / .36, 0, 1)[:, None, None] ** 1.3 * .92; day = out.copy(); day[..., :3] = out[..., :3] * (1 - low) + mist * low
    q = [cv2.IMWRITE_WEBP_QUALITY, 82]
    cv2.imwrite(f"sketches/assets/{name}.webp", np.clip(day, 0, 255).astype(np.uint8), q)
    if night:
        nn = out.copy(); g2 = (out[..., :3].mean(-1, keepdims=True) / 255) ** 1.7; nn[..., :3] = g2 * np.array([128, 100, 78]) + np.array([34, 24, 18]); nm = np.array([62, 46, 36], np.float32); nn[..., :3] = nn[..., :3] * (1 - low * .8) + nm * low * .8
        cv2.imwrite(f"sketches/assets/{name}-night.webp", np.clip(nn, 0, 255).astype(np.uint8), q)
which = sys.argv[1]
if which == "far": render("peaks-far", 21, 2600, 900, 300, 120, 1000, 2950, .46, .30, .60, .74, .5, True)
if which == "mid": render("peaks-mid", 8, 2800, 900, 230, 92, 480, 2300, .52, .03, .40, .62, .4, True)
