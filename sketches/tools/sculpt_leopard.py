"""Sculpts a snow leopard in 3D from smooth shapes, gives it a skeleton and a coat,
and writes sketches/leopard3d/leopard.bin + leopard.json. Original artwork, no photos.
x = forward, y = up, z = its left. Shoulder height is about 1."""
import numpy as np, json
from skimage import measure
from scipy.spatial import cKDTree
rng = np.random.default_rng(4)
V = lambda *a: np.array(a, np.float32)

# A snow leopard is long and low: everything behind the ribs moves back
def X(*a): v = V(*a); v[0] -= .15 * np.clip((.10 - v[0]) / .5, 0, 1); return v

# ── Skeleton at rest: bone -> (start, end) ──
J = {"pelvis": (X(-.30,.76,0), X(-.62,.74,0)), "spine": (X(-.30,.76,0), X(.06,.77,0)), "chest": (X(.06,.77,0), V(.40,.82,0)),
     "neck": (V(.40,.82,0), V(.56,1.0,0)), "head": (V(.56,1.0,0), V(.92,.97,0))}
T = [X(-.62,.77,0), X(-.77,.62,0), X(-.88,.44,0), X(-1.0,.28,0), X(-1.16,.18,0), X(-1.35,.16,0), X(-1.54,.22,0), X(-1.69,.34,0)]
for i in range(7): J[f"t{i}"] = (T[i], T[i + 1])
for s, z in (("L", 1), ("R", -1)):
    H = [X(-.45,.66,.10*z), X(-.32,.41,.125*z), X(-.565,.225,.11*z), X(-.50,.055,.11*z), X(-.385,.035,.11*z)]
    F = [V(.27,.68,.115*z), V(.175,.42,.125*z), V(.245,.13,.11*z), V(.275,.055,.11*z), V(.385,.035,.11*z)]
    H[4][0] = H[3][0] + .115
    for i in range(4): J[f"h{s}{i}"] = (H[i], H[i + 1]); J[f"f{s}{i}"] = (F[i], F[i + 1])
for s, z in (("L", 1), ("R", -1)): J[f"s{s}"] = (V(.16,.93,.070*z), V(.27,.68,.115*z))   # shoulder blades slide under the coat
HS, HP = 1.13, V(.56,1.0,0)
def hd(*a): return HP + (V(*a) - HP) * HS
for s, z in (("L", 1), ("R", -1)): J[f"ear{s}"] = (hd(.566,1.083,.086*z), hd(.556,1.168,.104*z))   # each ear turns on its own
J["jaw"] = (hd(.690,.962,0), hd(.800,.938,0))
BONES = list(J); BI = {b: i for i, b in enumerate(BONES)}

# ── Shapes: (bone, blend, distance function) ──
P = []
def ell(b, c, r, k=.05, rot=0.):
    c, r = (hd(*c), V(*r) * HS) if b == 'head' else (V(*c), V(*r)); cs, sn = np.cos(rot), np.sin(rot)
    def d(p):
        q = p - c; x = q[..., 0] * cs + q[..., 1] * sn; y = -q[..., 0] * sn + q[..., 1] * cs; q = np.stack([x, y, q[..., 2]], -1)
        k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    P.append((b, k, d))
def cone(b, a, c, ra, rb, k=.04, sq=1.):
    a, c = (hd(*a), hd(*c)) if b == 'head' else (V(*a), V(*c)); ra, rb = (ra * HS, rb * HS) if b == 'head' else (ra, rb)
    def d(p):
        q = p - a; e = c - a; t = np.clip((q @ e) / (e @ e), 0, 1); w = q - t[..., None] * e; w = w * V(1, 1, sq); return np.linalg.norm(w, axis=-1) - (ra + (rb - ra) * t)
    P.append((b, k, d))
# trunk
def tr(c, r, k, rot=0.): ell("body", X(*c), r, k, rot)
tr((.13,.675,0), (.36,.245,.172), .09); tr((-.10,.685,0), (.36,.205,.158), .09); tr((-.26,.695,0), (.34,.190,.152), .09); tr((-.47,.70,0), (.21,.200,.150), .09)
tr((.33,.665,0), (.18,.225,.145), .08); tr((-.43,.855,0), (.18,.055,.075), .07); ell("body", (.24,.85,0), (.18,.075,.070), .07)
cone("body", (.36,.79,0), (.55,.975,0), .182, .138, .08, 1.10)
# head: high forehead, short broad muzzle, wide cheeks, small round ears set far apart
ell("head", (.632,1.043,0), (.125,.112,.118), .05); ell("head", (.695,1.068,0), (.078,.056,.080), .04, -.3)
cone("head", (.705,1.035,0), (.795,1.004,0), .052, .034, .035, .92)
for z in (1, -1):
    ell("head", (.660,.985,.066*z), (.088,.072,.060), .035)
    ell("head", (.785,.972,.028*z), (.047,.035,.038), .026)
    ell("head", (.733,1.078,.050*z), (.038,.018,.032), .016, -.42)     # brow
    ell("head", (.560,1.122,.096*z), (.024,.047,.046), .014, .25)
ell("head", (.820,.995,0), (.013,.0145,.0235), .009)
cone("head", (.68,.946,0), (.775,.934,0), .050, .029, .022, .9)
# tail: long and thick, the balance of the animal
R = [.078,.074,.074,.079,.085,.086,.082,.062]
for i in range(7): cone(f"t{i}", T[i], T[i + 1], R[i], R[i + 1], .05 if i == 0 else .02)
# legs
for s, z in (("L", 1), ("R", -1)):
    h = [J[f"h{s}{i}"][0] for i in range(4)] + [J[f"h{s}3"][1]]; f = [J[f"f{s}{i}"][0] for i in range(4)] + [J[f"f{s}3"][1]]
    ell(f"h{s}0", X(-.42,.60,.095*z), (.165,.20,.078), .06, .25); cone(f"h{s}0", h[0], h[1], .130, .088, .05, 1.25); cone(f"h{s}1", h[1], h[2], .090, .050, .035, 1.1); cone(f"h{s}2", h[2], h[3], .050, .056, .025)
    ell(f"s{s}", (.215,.80,.098*z), (.095,.175,.052), .06, -.38); ell(f"f{s}0", (.265,.66,.112*z), (.105,.150,.068), .06, -.15); cone(f"f{s}0", f[0], f[1], .105, .082, .05, 1.2); cone(f"f{s}1", f[1], f[2], .083, .060, .035); cone(f"f{s}2", f[2], f[3], .060, .064, .025)
    for q, b in ((h, f"h{s}3"), (f, f"f{s}3")):
        c = q[3]; ell(b, (c[0] + .045, .046, c[2]), (.104, .048, .076), .03)
        for j, o in enumerate((-.046, -.016, .016, .046)): ell(b, (c[0] + .118 - abs(o) * .45, .034, c[2] + o), (.040, .031, .0195), .012)
EY, ER = hd(.7535, 1.0450, .0540), .0262
def eyexy(p, z):
    """position on the face of one eye: across, up, out"""
    A = nrm(V(.885, .05, .46 * z)); S_ = nrm(np.cross(A, V(0, 1, 0)) * -z); U = np.cross(S_, A) * z; U = U if U[1] > 0 else -U; q = (p - EY * V(1, 1, z)) / ER; a, b = q @ S_, q @ U; return a * .980 - b * .20, b * .980 + a * .20, q @ A
def noseat(p):
    h = (p - HP) / HS + HP; k = np.clip((h[:, 1] - .9795) / .0265, 0, 1); w = .0045 + .0165 * k ** .7; e = np.maximum(np.maximum((np.abs(h[:, 2]) - w) / .006, (h[:, 1] - 1.0065 + 9 * h[:, 2] ** 2) / .005), (.9795 - h[:, 1]) / .004); return np.where(h[:, 0] > .806, e, 9)
def cut(p, d):
    for z in (1, -1):
        q = (p - hd(.586, 1.130, .102 * z)) / (V(.021, .033, .028) * HS); d = np.maximum(d, -(np.linalg.norm(q, axis=-1) - 1) * .022)
        q = np.linalg.norm(p - EY * V(1, 1, z), axis=-1) - (ER - .0006); d = np.maximum(d, -q)
    return d
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
from concurrent.futures import ThreadPoolExecutor
pool = ThreadPoolExecutor(6)
def sdf(p):
    if len(p) > 9000 and p.ndim == 2: return np.concatenate(list(pool.map(sdf1, np.array_split(p, 6))))
    return sdf1(p)
def sdf1(p):
    d = np.full(p.shape[:-1], 9., np.float32)
    for _, k, fn in P: d = smin(d, fn(p), k)
    return cut(p, d)

res = .0092; lo, hi = V(-1.95, -.03, -.27), V(.94, 1.27, .27); n = np.ceil((hi - lo) / res).astype(int)
g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * res for i in range(3)], indexing="ij"), -1).astype(np.float32)
D = np.concatenate(list(pool.map(sdf1, np.array_split(g, 18)))); vert, face, _, _ = measure.marching_cubes(D, 0); vert = (vert * res + lo).astype(np.float32)
def grad(p, e=.004): return np.stack([sdf(p + V(*(e if i == j else 0 for j in range(3)))) - sdf(p - V(*(e if i == j else 0 for j in range(3)))) for i in range(3)], -1)
def nrm(v): return v / np.maximum(np.linalg.norm(v, axis=-1, keepdims=True), 1e-6)
def ss(x, a, b): t = np.clip((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t)

def weights(p):
    W = np.zeros((len(p), len(BONES)), np.float32); near = np.full((len(p), len(BONES)), 9., np.float32); body = np.full(len(p), 9., np.float32)
    for b, _, fn in P:
        if b == "body": body = np.minimum(body, fn(p))
        else: near[:, BI[b]] = np.minimum(near[:, BI[b]], fn(p))
    # the trunk bends smoothly along the spine
    s = p[:, 0] + (p[:, 1] - .8) * .55 * ss(p[:, 0], .2, .5); cut1, cut2, cut3 = ss(s, -.62, -.20), ss(s, -.18, .26), ss(s, .36, .62)
    B = np.zeros_like(W); B[:, BI["pelvis"]] = 1 - cut1; B[:, BI["spine"]] = cut1 * (1 - cut2); B[:, BI["chest"]] = cut2 * (1 - cut3); B[:, BI["neck"]] = cut3
    k = .026; W = np.exp(-np.maximum(near + .012, 0) / k) + np.exp(-np.maximum(body + .012, 0) / k)[:, None] * B
    # upper legs fade into the trunk, so shoulders and hips slide under the coat
    for s_ in "LR":
        for a, top, low in ((f"h{s_}0", .80, .50), (f"f{s_}0", .84, .54)): m = 1 - ss(p[:, 1], low, top); W[:, BI[a]] *= m * .97 + .03
        W[:, BI[f"s{s_}"]] *= .85 * (1 - ss(p[:, 1], .86, 1.0))
    hs = ss(p[:, 0] + (p[:, 1] - 1.0) * .35, .50, .62) * ss(p[:, 1], .84, .93); W[:, BI["head"]] = np.maximum(W[:, BI["head"]] * hs, 1e-9)
    for s_, z in (("L", 1), ("R", -1)):
        a, e = J[f"ear{s_}"]; ax = e - a; t = ((p - a) @ ax) / (ax @ ax); far = np.linalg.norm(p - a - np.clip(t, 0, 1)[:, None] * ax, axis=1)
        m = ss(t, -.05, .42) * (1 - ss(far, .070, .092)) * (p[:, 2] * z > .03); W[:, BI[f"ear{s_}"]] = W[:, BI["head"]] * m; W[:, BI["head"]] *= 1 - m
    q = (p - HP) / HS + HP; m = (1 - ss(q[:, 1], .9455, .9555)) * ss(q[:, 0], .685, .745) * (q[:, 1] > .87); W[:, BI["jaw"]] = W[:, BI["head"]] * m; W[:, BI["head"]] *= 1 - m
    ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1) + 1e-9; return ix.astype(np.uint8), w / w.sum(1, keepdims=True)

def region(p):
    r = {}; r["tail"] = ss(-p[:, 0], .66, .74) * (1 - ss(p[:, 1], .72, .80) * 0); r["tail"] = ((p[:, 0] < -.835) & (p[:, 1] < .9)).astype(np.float32)
    r["head"] = ss(p[:, 0] + (p[:, 1] - 1) * .4, .52, .62) * (p[:, 1] > .85); r["leg"] = 1 - ss(p[:, 1], .36, .50); r["leg"] = r["leg"] * (1 - r["tail"]); return r
def tail_t(p):
    best = np.full(len(p), 9.); t = np.zeros(len(p))
    for i in range(7):
        a, e = T[i], T[i + 1] - T[i]; k = np.clip(((p - a) @ e) / (e @ e), 0, 1); d = np.linalg.norm(p - a - k[:, None] * e, axis=1); m = d < best; best[m] = d[m]; t[m] = i + k[m]
    return t / 7

# ── Rosettes ──
nor = nrm(grad(vert)); reg = region(vert); belly = np.clip(-nor[:, 1], 0, 1)
want = np.where(reg["head"] > .5, .030, np.where(reg["leg"] > .5, .052, np.where(vert[:, 0] > .34, .085, .128))); order = rng.permutation(len(vert)); C = []; cr = []
cell = {}
for i in order:
    p = vert[i]
    if reg["tail"][i]: continue
    r = want[i]; key = tuple((p / .13).astype(int)); ok = True
    for a in range(-1, 2):
        for b in range(-1, 2):
            for c in range(-1, 2):
                for q, rq in cell.get((key[0] + a, key[1] + b, key[2] + c), ()):
                    if np.sum((p - q) ** 2) < (.5 * (r + rq)) ** 2: ok = False; break
    if ok: cell.setdefault(key, []).append((p, r)); C.append(p); cr.append(r)
C, cr = np.array(C), np.array(cr); ca, cph, cgap, cst = rng.uniform(0, 6.28, len(C)), rng.uniform(0, 6.28, len(C)), rng.uniform(0, 1, len(C)), rng.uniform(.85, 1.15, len(C)); tree = cKDTree(C); cn = nrm(grad(C.astype(np.float32)))
def coat(p, n):
    """0 = pale fur, 1 = black mark; and warmth of the pale fur"""
    d, ix = tree.query(p, 3); out = np.zeros(len(p)); rg = region(p); tl = rg["tail"] > .5
    for k in range(3):
        i = ix[:, k]; q = p - C[i]; r = cr[i]; e1 = nrm(np.cross(cn[i], V(0, 1, .02))); e2 = np.cross(cn[i], e1); u, v = (q * e1).sum(1), (q * e2).sum(1) * cst[i]
        rad = np.hypot(u, v) / r; an = np.arctan2(v, u); wob = 1 + .16 * np.sin(an * 3 + cph[i]) + .10 * np.sin(an * 5 + ca[i])
        small = r < .06; soft = np.where(r > .1, .345, .33); solid = 1 - ss(rad * wob, .24, .36)
        ring = (1 - ss(np.abs(rad * wob - soft), .060, .115)) * ss(np.sin(an * 4.0 + ca[i]) + .45 * np.sin(an * 2 + cph[i]) + .98, .10, .50)
        m = np.where(small, solid, np.maximum(ring, (1 - ss(rad * wob, 0, .36)) * .24)); m *= (1 - ss(-n[:, 1], .45, .8) * (p[:, 1] > .3)) ; out = np.maximum(out, m)
    face = rg["head"] * ss(p[:, 0], .765, .81); out *= 1 - face * .85
    t = tail_t(p); rings = ss(np.sin(t * 62 + 1.2 * np.sin(np.arctan2(n[:, 2], n[:, 1]) * 2)), .05, .5) * (1 - .55 * ss(-n[:, 1], .2, .8)); rings = np.maximum(rings * ss(t, .06, .16), ss(t, .945, .97)); out = np.where(tl, rings, out)
    back = ss(p[:, 1], .84, .93) * (np.abs(p[:, 2]) < .055) * (p[:, 0] < .42) * (~tl); out = np.maximum(out, back * ss(np.sin(p[:, 0] * 46 + np.sin(p[:, 2] * 60)), -.1, .5) * .85)
    # eyes, tear lines, nose, mouth, backs of the ears
    h = (p - HP) / HS + HP
    for z in (1, -1):
        a, b, c = eyexy(p, z); r = np.hypot(a / 1.06, b / .84); out = np.maximum(out, (1 - ss(r, 1.10, 1.42)) * (c > -.6)); out *= 1 - .9 * (1 - ss(np.hypot((a + .1) / 1.2, (b + 1.75) / .55), .6, 1.1)) * (c > -.8)
        t = np.clip((h[:, 0] - .765) / .045, 0, 1); b = np.hypot(h[:, 1] - (1.030 - .030 * t), h[:, 2] - z * (.042 - .010 * t)); out = np.maximum(out, (1 - ss(b, .003, .009)) * (h[:, 0] > .762) * (h[:, 0] < .805))
        e = np.linalg.norm((h - V(.540, 1.13, .100 * z)) / V(1, 1.3, 1.2), axis=1); out = np.maximum(out, (1 - ss(e, .020, .032)) * .9)
    out = np.maximum(out, (1 - ss(noseat(p), .4, 1.5)) * .8)
    lip = .953 - .16 * np.maximum(np.abs(h[:, 2]) - .004, 0) + .014 * ss(np.abs(h[:, 2]), .035, .07); out = np.maximum(out, (1 - ss(np.abs(h[:, 1] - lip), .0015, .0055)) * (h[:, 0] > .742) * .95)
    out = np.maximum(out, (1 - ss(np.abs(h[:, 2]), .001, .004)) * (h[:, 0] > .80) * (h[:, 1] < .985) * (h[:, 1] > .952) * .9)
    warm = np.clip(ss(p[:, 1], .42, .86) * 1.0 + rg["leg"] * .45 - belly_of(n) * .9 - .85 * rg["head"] * ss(h[:, 0], .73, .80) * (h[:, 1] < 1.01), 0, 1) * (1 - .75 * rg["tail"] * belly_of(n)); return np.clip(out, 0, 1), warm
def belly_of(n): return np.clip(-n[:, 1] * 1.4, 0, 1)
def ao(p, n): return np.clip(.45 * sdf(p + n * .05) / .05 + .55 * sdf(p + n * .16) / .16, 0, 1)

# ── Fur: where each hair starts, which way it lies, how long it is ──
tri = vert[face]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1); NF = 172000
rh = region(tri.mean(1)); pick = rng.choice(len(face), NF, p=(q := area * (1 + 5.5 * rh["head"] + 1.2 * (tri.mean(1)[:, 1] < .12))) / q.sum()); u, v = rng.random(NF), rng.random(NF); fl = u + v > 1; u[fl], v[fl] = 1 - u[fl], 1 - v[fl]
fp = (tri[pick, 0] + u[:, None] * (tri[pick, 1] - tri[pick, 0]) + v[:, None] * (tri[pick, 2] - tri[pick, 0])).astype(np.float32); fn = nrm(grad(fp)).astype(np.float32); fr = region(fp)
flow = np.tile(V(-1, -.28, 0), (NF, 1)); flow[fr["leg"] > .4] = V(-.15, -1, 0); hm = fr["head"] > .5; flow[hm] = nrm(fp[hm] - V(.90, 1.0, 0)); tl = fr["tail"] > .5
tt = np.clip((tail_t(fp) * 7).astype(int), 0, 6); td = np.array([nrm(T[i + 1] - T[i]) for i in range(7)]); flow[tl] = td[tt[tl]]
flow = nrm(flow - (flow * fn).sum(1, keepdims=True) * fn + rng.normal(0, .16, (NF, 3))); under = ss(-fn[:, 1], .1, .7) * (fp[:, 1] > .3)
length = np.where(tl, .054, np.where(hm, .0080 + .026 * ss(.72 - fp[:, 0], 0, .14), np.where(fr["leg"] > .4, .019, .034 + .040 * under))) + .030 * ss(fp[:, 0], .30, .46) * (1 - fr["head"]) * (fp[:, 1] < .95) * (fp[:, 1] > .45); paw = fp[:, 1] < .10; length[paw] = .015; length *= rng.uniform(.65, 1.25, NF)
eye = np.min([np.where(eyexy(fp, z)[2] > -.7, np.hypot(eyexy(fp, z)[0] / 1.02, (eyexy(fp, z)[1] + .06) / .70), 9) for z in (1, -1)], 0); near = 1 - ss(eye, 1.0, 2.0); length *= 1 - .5 * near; nose = noseat(fp); length *= .55 + .45 * ss(nose, .5, 5.); keep = (eye > 1.0) & (nose > .45)
fdir = nrm(flow * .92 + fn * .42); fp, fn, fdir, length = fp[keep], fn[keep], fdir[keep], length[keep].astype(np.float32)
# Real fur gathers into locks: the tips of neighbours lean towards one another
lead = rng.choice(len(fp), len(fp) // 15, replace=False); _, near2 = cKDTree(np.concatenate([fp[lead], fn[lead] * .03], 1)).query(np.concatenate([fp, fn * .03], 1)); lock = fp[lead][near2] - fp; lock -= (lock * fn).sum(1, keepdims=True) * fn

def pack(p, n):
    m, w = coat(p, n); bi, bw = weights(p); return bi, np.round(bw * 255).astype(np.uint8), np.stack([m, w, ao(p, n), rng.random(len(p))], -1).clip(0, 1)
bi, bw, ma = pack(vert, nor); fbi, fbw, fma = pack(fp, fn)
out, info = bytearray(), {"bones": BONES, "rest": [[*map(float, a), *map(float, b)] for a, b in J.values()], "eyes": [*map(float, EY), ER], "parts": {}}
def add(name, a):
    global out
    while len(out) % 4: out += b"\0"
    info["parts"][name] = [len(out), int(a.size), a.dtype.name, int(a.shape[1]) if a.ndim > 1 else 1]; out += a.tobytes()
q16 = lambda p: np.round(p * 16000).astype(np.int16); pad = lambda a: np.concatenate([a, np.zeros((len(a), 1), a.dtype)], 1); n8 = lambda v: pad(np.round(v * 127).astype(np.int8))
add("pos", pad(q16(vert))); add("nor", n8(nor)); add("bi", bi); add("bw", bw); add("ma", np.round(ma * 255).astype(np.uint8)); add("ix", face.astype(np.uint32).reshape(-1))
fpp = pad(q16(fp)); fpp[:, 3] = np.round(length * 16000); add("fpos", fpp); add("fnor", n8(fn)); add("fdir", n8(fdir)); add("flock", n8(np.clip(lock / .05, -1, 1))); add("fbi", fbi); add("fbw", fbw); add("fma", np.round(fma * 255).astype(np.uint8))
open("sketches/leopard3d/leopard.bin", "wb").write(out); json.dump(info, open("sketches/leopard3d/leopard.json", "w")); print(len(vert), "vertices", len(face), "faces", len(fp), "hairs", round(len(out) / 1e6, 2), "MB")
