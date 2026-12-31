"""Sculpts a snow leopard in 3D from smooth shapes, gives it a skeleton and a coat,
and writes sketches/leopard3d/leopard.bin + leopard.json. Original artwork, no photos.
x = forward, y = up, z = its left. Shoulder height is about 1."""
import numpy as np, json
from skimage import measure
from scipy.spatial import cKDTree
rng = np.random.default_rng(4)
V = lambda *a: np.array(a, np.float32)

# Long and low, but powerful: everything behind the ribs moves back a little
def X(*a): v = V(*a); v[0] -= .07 * np.clip((.10 - v[0]) / .5, 0, 1); return v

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
HS, HP = 1.22, V(.56,1.0,0)
MZ = .80   # the muzzle is a little shorter than its drawing
def hd(*a): v = V(*a); v[0] = min(v[0], .74 + (v[0] - .74) * MZ); return HP + (v - HP) * HS
def un(p): h = (p - HP) / HS + HP; h[:, 0] = np.maximum(h[:, 0], .74 + (h[:, 0] - .74) / MZ); return h
for s, z in (("L", 1), ("R", -1)): J[f"ear{s}"] = (hd(.585,1.092,.088*z), hd(.575,1.176,.112*z))   # each ear turns on its own
J["jaw"] = (hd(.690,.955,0), hd(.812,.930,0))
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
# trunk: a deep chest, a tucked waist, heavy hindquarters
def tr(c, r, k, rot=0., b="body"): ell(b, X(*c), r, k, rot)
tr((.13,.680,0), (.34,.250,.182), .08); tr((-.10,.690,0), (.34,.212,.166), .08); tr((-.27,.700,0), (.30,.192,.156), .08); tr((-.47,.705,0), (.20,.205,.158), .08)
tr((.33,.665,0), (.17,.245,.168), .07); tr((-.44,.850,0), (.17,.055,.080), .06); ell("body", (.23,.875,0), (.17,.070,.072), .06)
cone("body", (.34,.785,0), (.545,.975,0), .206, .158, .07, 1.04)
for z in (1, -1):
    ell("body", (.385,.640,.070*z), (.085,.135,.075), .035)                 # chest muscle
    tr((-.44,.765,.092*z), (.150,.105,.074), .035)                          # the big muscle over the hip
    ell("body", (.42,.86,.085*z), (.13,.085,.070), .04, .72)                # neck strap
# head: broad and heavy. Flat wide nose, deep square muzzle, strong chin, small round ears far apart
ell("head", (.625,1.040,0), (.122,.106,.124), .05); ell("head", (.690,1.060,0), (.074,.054,.086), .04, -.35)
cone("head", (.712,1.038,0), (.832,1.004,0), .0425, .0350, .026, .84)
ell("head", (.762,.972,0), (.066,.046,.072), .03)
for z in (1, -1):
    ell("head", (.668,.992,.078*z), (.082,.066,.058), .03)                  # cheekbone
    ell("head", (.612,.948,.080*z), (.080,.074,.060), .04)                  # jaw muscle under the ruff
    ell("head", (.806,.9705,.0315*z), (.050,.0345,.041), .018)              # whisker pads
    ell("head", (.727,1.077,.050*z), (.042,.0150,.034), .022, -.30)         # brow
    ell("head", (.577,1.124,.103*z), (.021,.041,.042), .014, .25)
ell("head", (.856,1.000,0), (.0135,.0165,.0285), .008)
cone("head", (.68,.930,0), (.782,.920,0), .058, .036, .022, .85); ell("head", (.802,.918,0), (.034,.0265,.037), .014)
# tail: as long as the body and as thick as a leg
R = [.084,.078,.078,.082,.088,.090,.088,.070]
for i in range(7): cone(f"t{i}", T[i], T[i + 1], R[i], R[i + 1], .05 if i == 0 else .02)
# legs: thick columns of muscle on very wide paws
for s, z in (("L", 1), ("R", -1)):
    h = [J[f"h{s}{i}"][0] for i in range(4)] + [J[f"h{s}3"][1]]; f = [J[f"f{s}{i}"][0] for i in range(4)] + [J[f"f{s}3"][1]]
    ell(f"h{s}0", X(-.415,.600,.118*z), (.165,.205,.090), .024, .25); ell(f"h{s}0", X(-.550,.550,.116*z), (.078,.175,.066), .024, .10)
    cone(f"h{s}0", h[0], h[1], .125, .096, .05, 1.2); cone(f"h{s}1", h[1], h[2], .096, .056, .03, 1.05); ell(f"h{s}1", (h[1] * .62 + h[2] * .38) + V(-.022, .0, .008*z), (.076,.115,.066), .024, -.75); cone(f"h{s}2", h[2], h[3], .062, .070, .025)
    ell(f"s{s}", (.205,.800,.120*z), (.100,.170,.062), .024, -.38); ell(f"s{s}", (.285,.690,.134*z), (.085,.110,.064), .022, -.2)
    ell(f"f{s}0", (.160,.600,.138*z), (.098,.140,.068), .022, .30); cone(f"f{s}0", f[0], f[1], .110, .100, .04, 1.12); cone(f"f{s}1", f[1], f[2], .099, .074, .03); ell(f"f{s}1", f[1] * .66 + f[2] * .34 + V(.018, 0, .012*z), (.077,.118,.071), .024, .15); cone(f"f{s}2", f[2], f[3], .074, .080, .025)
    for q, b in ((h, f"h{s}3"), (f, f"f{s}3")):
        c = q[3]; ell(b, (c[0] + .045, .052, c[2]), (.118, .055, .090), .03)
        for j, o in enumerate((-.057, -.020, .020, .057)): ell(b, (c[0] + .136 - abs(o) * .50, .040, c[2] + o), (.046, .037, .0235), .010)
# the eyes sit in the surface, wherever the face ends up
EA = lambda z: V(.965, .05, .255 * z)
def seat(y, z, er):
    a, p = EA(1), hd(.70, y, z)
    p = p + a * .2
    while (e := smin_all(p[None])[0]) > .0004: p = p - a * min(max(e, .0004), .02)
    return p - a * er * .74
def eyexy(p, z):
    """position on the face of one eye: across, up, out"""
    A = nrm(EA(z)); S_ = nrm(np.cross(A, V(0, 1, 0)) * -z); U = np.cross(S_, A) * z; U = U if U[1] > 0 else -U; q = (p - EY * V(1, 1, z)) / ER; a, b = q @ S_, q @ U; return a * .970 - b * .24, b * .970 + a * .24, q @ A
def noseat(p):
    h = un(p); k = np.clip((h[:, 1] - .9780) / .0310, 0, 1); w = .0050 + .0200 * k ** .7; e = np.maximum(np.maximum((np.abs(h[:, 2]) - w) / .006, (h[:, 1] - 1.0115 + 8 * h[:, 2] ** 2) / .005), (.9780 - h[:, 1]) / .004); return np.where(h[:, 0] > .830, e, 9)
def cut(p, d):
    for z in (1, -1):
        q = (p - hd(.601, 1.128, .108 * z)) / (V(.021, .029, .026) * HS); d = np.maximum(d, -(np.linalg.norm(q, axis=-1) - 1) * .022)
        q = np.linalg.norm(p - EY * V(1, 1, z), axis=-1) - (ER - .0006); d = np.maximum(d, -q)
    return d
def smin(a, b, k): h = np.maximum(k - np.abs(a - b), 0) / k; return np.minimum(a, b) - h * h * k * .25
from concurrent.futures import ThreadPoolExecutor
pool = ThreadPoolExecutor(6)
def sdf(p):
    if len(p) > 9000 and p.ndim == 2: return np.concatenate(list(pool.map(sdf1, np.array_split(p, 6))))
    return sdf1(p)
def smin_all(p):
    d = np.full(p.shape[:-1], 9., np.float32)
    for _, k, fn in P: d = smin(d, fn(p), k)
    return d
def sdf1(p): return cut(p, smin_all(p))
ER = .0252; EY = seat(1.0405, .0485, ER).astype(np.float32); print("eye", EY)

res = .0092; lo, hi = V(-1.90, -.03, -.30), V(1.00, 1.32, .30); n = np.ceil((hi - lo) / res).astype(int)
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
    hs = ss(p[:, 0] + (p[:, 1] - 1.0) * .35, .50, .62) * ss(p[:, 1], .80, .90); W[:, BI["head"]] = np.maximum(W[:, BI["head"]] * hs, 1e-9)
    for s_, z in (("L", 1), ("R", -1)):
        a, e = J[f"ear{s_}"]; ax = e - a; t = ((p - a) @ ax) / (ax @ ax); far = np.linalg.norm(p - a - np.clip(t, 0, 1)[:, None] * ax, axis=1)
        m = ss(t, -.05, .42) * (1 - ss(far, .072, .096)) * (p[:, 2] * z > .03); W[:, BI[f"ear{s_}"]] = W[:, BI["head"]] * m; W[:, BI["head"]] *= 1 - m
    q = un(p); m = (1 - ss(q[:, 1], .9370, .9470)) * ss(q[:, 0], .685, .750) * (q[:, 1] > .86); W[:, BI["jaw"]] = W[:, BI["head"]] * m; W[:, BI["head"]] *= 1 - m
    ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1) + 1e-9; return ix.astype(np.uint8), w / w.sum(1, keepdims=True)

def region(p):
    r = {}; r["tail"] = ss(-p[:, 0], .66, .74) * (1 - ss(p[:, 1], .72, .80) * 0); r["tail"] = ((p[:, 0] < -.755) & (p[:, 1] < .9)).astype(np.float32)
    r["head"] = ss(p[:, 0] + (p[:, 1] - 1) * .4, .52, .62) * (p[:, 1] > .85); r["leg"] = 1 - ss(p[:, 1], .36, .50); r["leg"] = r["leg"] * (1 - r["tail"]); return r
def tail_t(p):
    best = np.full(len(p), 9.); t = np.zeros(len(p))
    for i in range(7):
        a, e = T[i], T[i + 1] - T[i]; k = np.clip(((p - a) @ e) / (e @ e), 0, 1); d = np.linalg.norm(p - a - k[:, None] * e, axis=1); m = d < best; best[m] = d[m]; t[m] = i + k[m]
    return t / 7

# ── Coat: smoke on the back, sand on the sides, white below. Broken rings on the body, solid spots on the legs, streaks on the face ──
nor = nrm(grad(vert)); reg = region(vert)
want = np.where(reg["head"] > .5, .0270, np.where(reg["leg"] > .5, np.where(vert[:, 1] < .13, .050, .070), np.where(vert[:, 0] > .36, .092, .132))); order = rng.permutation(len(vert)); C = []; cr = []
cell = {}
for i in order:
    p = vert[i]
    if reg["tail"][i]: continue
    r = want[i]; key = tuple(np.floor(p / .13).astype(int)); ok = True
    for a in range(-1, 2):
        for b in range(-1, 2):
            for c in range(-1, 2):
                for q, rq in cell.get((key[0] + a, key[1] + b, key[2] + c), ()):
                    if np.sum((p - q) ** 2) < (.5 * (r + rq)) ** 2: ok = False; break
    if ok: cell.setdefault(key, []).append((p, r)); C.append(p); cr.append(r)
C, cr = np.array(C), np.array(cr); ca, cph, cgap, cst = rng.uniform(0, 6.28, len(C)), rng.uniform(0, 6.28, len(C)), rng.uniform(0, 1, len(C)), rng.uniform(.80, 1.2, len(C)); tree = cKDTree(C); cn = nrm(grad(C.astype(np.float32)))
chead = region(C.astype(np.float32))["head"] > .5; cleg = region(C.astype(np.float32))["leg"] > .5
hc = (C - HP) / HS + HP
# streaks on the head run back from the eyes and up over the forehead
fdir0 = nrm(C - hd(.845, 1.015, 0)); fdir0 = nrm(fdir0 - (fdir0 * cn).sum(1, keepdims=True) * cn)
def coat(p, n):
    """0 = pale fur, 1 = black mark; and tone of the pale fur: 0 white, .5 sand, 1 smoke"""
    d, ix = tree.query(p, 3); out = np.zeros(len(p)); rg = region(p); tl = rg["tail"] > .5; h = un(p); az = np.abs(h[:, 2])
    for k in range(3):
        i = ix[:, k]; q = p - C[i]; r = cr[i]; hdk = chead[i]; lg = cleg[i]
        e1 = np.where(hdk[:, None], fdir0[i], nrm(np.cross(cn[i], V(0, 1, .02)))); e2 = np.cross(cn[i], e1); u, v = (q * e1).sum(1), (q * e2).sum(1)
        u, v = np.where(hdk, u * .56, np.where(lg, u * .74, u)), np.where(hdk, v * 1.30, np.where(lg, v * 1.18, v * cst[i]))
        rad = np.hypot(u, v) / r; an = np.arctan2(v, u); wob = 1 + .17 * np.sin(an * 3 + cph[i]) + .11 * np.sin(an * 5 + ca[i])
        solid = 1 - ss(rad * wob, .25, .40)
        ring = (1 - ss(np.abs(rad * wob - .335), .085, .150)) * ss(np.sin(an * 3.0 + ca[i]) + .5 * np.sin(an * 2 + cph[i]) + 1.28, .10, .55)
        m = np.where(hdk | lg, solid, np.maximum(ring, (1 - ss(rad * wob, 0, .36)) * .34)); m *= 1 - ss(-n[:, 1], .30, .70) * (p[:, 1] > .3); m = m * np.where(hdk, .55 + .45 * (cgap[i] > .25), 1); out = np.maximum(out, m)
    white_chest = rg["head"] * 0 + ss(p[:, 0], .40, .47) * (np.abs(p[:, 2]) < .13) * (p[:, 1] < .93) * (p[:, 1] > .42) * (1 - rg["head"]); out *= 1 - .45 * white_chest; out *= 1 - .55 * (p[:, 1] < .085)
    # the face keeps its nose, muzzle, chin and the patches round the eyes clean
    clean = rg["head"] * np.clip(ss(h[:, 0], .748, .790) * (1 - ss(h[:, 1], 1.060, 1.075)) + ss(h[:, 0], .70, .75) * (1 - ss(h[:, 1], .955, .975)), 0, 1); out *= 1 - clean; out *= 1 - .8 * rg['head'] * (1 - ss(h[:, 1], .925, .950)) * ss(h[:, 0], .64, .70)
    crown = rg["head"] * ss(h[:, 1], 1.075, 1.10) * (1 - ss(az, .070, .092)); out = np.maximum(out, crown * ss(np.sin(az * 330 + 2.2 * np.sin(h[:, 0] * 60)) + .6 * np.sin(h[:, 0] * 130 + az * 60), .25, .95) * .92)
    t = tail_t(p); rings = ss(np.sin(t * 50 + 1.0 * np.sin(np.arctan2(n[:, 2], n[:, 1]) * 2)), .10, .55) * (1 - .70 * ss(-n[:, 1], .1, .7)); rings = np.maximum(rings * ss(t, .04, .14), ss(t, .925, .955)); out = np.where(tl, rings, out)
    back = ss(p[:, 1], .84, .93) * (np.abs(p[:, 2]) < .050) * (p[:, 0] < .40) * (~tl) * (1 - rg["head"]); out = np.maximum(out, back * ss(np.sin(p[:, 0] * 46 + np.sin(p[:, 2] * 60)), -.1, .6) * .75)
    white = np.zeros(len(p)); 
    for z in (1, -1):
        a, b, c = eyexy(p, z); r = np.hypot(a / 1.04, b / .92); s = h[:, 2] * z
        white = np.maximum(white, .42 * (1 - ss(np.hypot((a - .1) / 1.9, (b - 1.75) / .85), .2, 1.2)) * (c > -1.6)); white = np.maximum(white, .62 * (1 - ss(np.hypot((a - .1) / 1.9, (b + 1.70) / .75), .2, 1.2)) * (c > -1.2))
        out = np.maximum(out * (1 - .9 * white), (1 - ss(r, 1.02, 1.24)) * (c > -.8))
        # dark brow spot, tear line, and the stripe that runs from the eye back across the cheek
        out = np.maximum(out, (1 - ss(np.hypot((a - .15) / 1.1, (b - 2.75) / .50), .6, 1.05)) * (c > -2.6) * .80)
        t1 = np.clip((h[:, 0] - .775) / .040, 0, 1); bb = np.hypot(h[:, 1] - (1.026 - .024 * t1), s - (.036 - .008 * t1)); out = np.maximum(out, (1 - ss(bb, .003, .010)) * (h[:, 0] > .770) * (h[:, 0] < .822) * .85)
        for y0, sl, x0, x1, wd in ((1.022, .10, .615, .722, .0062), (.992, .02, .610, .706, .0058), (.962, -.10, .625, .715, .0050)):
            ln = np.abs(h[:, 1] - (y0 + sl * (.72 - h[:, 0]) + .004 * np.sin(h[:, 0] * 130))); out = np.maximum(out, (1 - ss(ln, wd * .55, wd * 1.25)) * ss(h[:, 0], x0, x0 + .02) * (1 - ss(h[:, 0], x1 - .012, x1)) * (s > .045) * ss(np.sin(h[:, 0] * 150 + y0 * 90), -.75, -.25))
        # rows of whisker dots
        for row in range(4):
            wy = .984 - row * .0095; ln = np.abs(h[:, 1] - (wy - .10 * (.83 - h[:, 0]))); out = np.maximum(out, (1 - ss(ln, .0012, .0036)) * (h[:, 0] > .775) * (h[:, 0] < .838) * (s > .020) * ss(np.sin((h[:, 0] + row * .004) * 520), .0, .7) * .80)
        inner = (1 - ss(np.linalg.norm((h - V(.600, 1.126, .108 * z)) / V(1, 1.2, 1.1), axis=1), .024, .036)); out *= 1 - .85 * inner; white = np.maximum(white, .7 * inner)
        e = np.linalg.norm((h - V(.548, 1.124, .110 * z)) / V(1, 1.2, 1.2), axis=1); out = np.maximum(out, (1 - ss(e, .024, .036)) * .92)
    out = np.maximum(out, (1 - ss(noseat(p), .4, 1.6)) * .92)
    lip = .9465 - .0070 * np.sin(np.pi * np.clip(az / .062, 0, 1)) - .03 * np.maximum(az - .062, 0); out = np.maximum(out, (1 - ss(np.abs(h[:, 1] - lip), .0012, .0042)) * ss(h[:, 0], .752, .800) * .95)
    out = np.maximum(out, (1 - ss(np.hypot((h[:, 0] - .764) / 1.5, h[:, 1] - .930), .006, .014)) * (az > .045) * .45)      # dark corner of the mouth
    out = np.maximum(out, (1 - ss(az, .001, .0040)) * (h[:, 0] > .83) * (h[:, 1] < .985) * (h[:, 1] > .943) * .9)
    # tone
    up = ss(p[:, 1] + .10 * n[:, 1], .50, .74); tone = .52 * up + .48 * ss(p[:, 1] + .10 * n[:, 1], .80, .98); tone = np.where(rg["leg"] > .4, .42 * ss(np.abs(n[:, 2]) * np.sign(n[:, 2] * p[:, 2]) + .35, .2, .9), tone); limb = ss(np.abs(p[:, 2]), .095, .135) * np.maximum(ss(p[:, 0], -.64, -.56) * (1 - ss(p[:, 0], -.32, -.22)), ss(p[:, 0], .04, .12) * (1 - ss(p[:, 0], .30, .40))) * ss(n[:, 2] * np.sign(p[:, 2]), .0, .5) * (1 - rg['head']); tone = np.maximum(tone * (1 - belly_of(n)), .40 * limb) * (1 - white_chest)
    ht = .62 + .25 * ss(h[:, 1], 1.03, 1.10); ht = np.where((h[:, 0] > .74) & (az < .034) & (h[:, 1] > .995), .80, ht); low = np.maximum(1 - ss(h[:, 1], .945, 1.005), ss(h[:, 0], .760, .80) * (1 - ss(h[:, 1], .975, 1.010))); ht = ht * (1 - low) * (1 - white); tone = np.where(rg["head"] > .5, ht, tone)
    tone = np.where(tl, .55 * (1 - ss(-n[:, 1], -.2, .5)), tone); return np.clip(out, 0, 1), np.clip(tone, 0, 1)
def belly_of(n): return np.clip(-n[:, 1] * 1.4, 0, 1)
def ao(p, n): return np.clip(.35 * sdf(p + n * .04) / .04 + .30 * sdf(p + n * .10) / .10 + .35 * sdf(p + n * .20) / .20, 0, 1)

# ── Fur: where each hair starts, which way it lies, how long it is ──
tri = vert[face]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1); NF = int(__import__("os").environ.get("NF", 176000))
rh = region(tri.mean(1)); pick = rng.choice(len(face), NF, p=(q := area * (1 + 5.0 * rh["head"] + 1.2 * (tri.mean(1)[:, 1] < .12))) / q.sum()); u, v = rng.random(NF), rng.random(NF); fl = u + v > 1; u[fl], v[fl] = 1 - u[fl], 1 - v[fl]
fp = (tri[pick, 0] + u[:, None] * (tri[pick, 1] - tri[pick, 0]) + v[:, None] * (tri[pick, 2] - tri[pick, 0])).astype(np.float32); fn = nrm(grad(fp)).astype(np.float32); fr = region(fp)
flow = np.tile(V(-1, -.28, 0), (NF, 1)); flow[fr["leg"] > .4] = V(-.15, -1, 0); hm = fr["head"] > .5; flow[hm] = nrm(fp[hm] - hd(.850, 1.005, 0)); tl = fr["tail"] > .5
tt = np.clip((tail_t(fp) * 7).astype(int), 0, 6); td = np.array([nrm(T[i + 1] - T[i]) for i in range(7)]); flow[tl] = td[tt[tl]]
flow = nrm(flow - (flow * fn).sum(1, keepdims=True) * fn + rng.normal(0, .15, (NF, 3))); under = ss(-fn[:, 1], .1, .7) * (fp[:, 1] > .3)
fh = un(fp); ruff = ss(fp[:, 0], .30, .46) * (1 - fr["head"]) * (fp[:, 1] < 1.0) * (fp[:, 1] > .42); cheek = fr["head"] * ss(.735 - fh[:, 0], 0, .09) * (1 - ss(fh[:, 1], 1.03, 1.09)); chin = fr["head"] * (1 - ss(fh[:, 1], .915, .930)) * ss(fh[:, 0], .74, .78)
mus = ss(np.abs(fp[:, 2]), .13, .17) * (fp[:, 1] < .86) * (1 - under)          # shorter over shoulder and thigh, so the muscle shows
length = np.where(tl, .080, np.where(hm, .0095 + .012 * ss(.76 - fh[:, 0], 0, .12) + .040 * cheek + .012 * chin, np.where(fr["leg"] > .4, .031, .050 - .018 * mus + .066 * under))) + .024 * ruff
earin = hm & (fh[:, 1] > 1.10) & (np.abs(fh[:, 2]) > .075); length[earin] = .019; feather = (fr["leg"] > .4) * ss(np.sign(fp[:, 2]) * -fn[:, 2], .2, .8) * (fp[:, 1] > .2); length += .018 * feather; paw = fp[:, 1] < .11; length[paw] = .021; length *= rng.uniform(.60, 1.30, NF)
loft = np.where(tl, .62, .40) + .22 * under + .18 * ruff + .20 * cheek
eye = np.min([np.where(eyexy(fp, z)[2] > -.7, np.hypot(eyexy(fp, z)[0] / 1.02, (eyexy(fp, z)[1] + .01) / .82), 9) for z in (1, -1)], 0); near = 1 - ss(eye, 1.0, 2.0); length *= 1 - .5 * near; nose = noseat(fp); length *= .55 + .45 * ss(nose, .5, 5.); keep = (eye > 1.0) & (nose > .45)
fdir = nrm(flow * .92 + fn * loft[:, None]); fp, fn, fdir, length = fp[keep], fn[keep], fdir[keep], length[keep].astype(np.float32)
# Real fur gathers into locks: the tips of neighbours lean towards one another
lead = rng.choice(len(fp), len(fp) // 15, replace=False); _, near2 = cKDTree(np.concatenate([fp[lead], fn[lead] * .03], 1)).query(np.concatenate([fp, fn * .03], 1)); lock = fp[lead][near2] - fp; lock -= (lock * fn).sum(1, keepdims=True) * fn

def pack(p, n):
    m, w = coat(p, n); bi, bw = weights(p); return bi, np.round(bw * 255).astype(np.uint8), np.stack([m, w, ao(p, n), rng.random(len(p))], -1).clip(0, 1)
bi, bw, ma = pack(vert, nor); fbi, fbw, fma = pack(fp, fn)
out, info = bytearray(), {"bones": BONES, "rest": [[*map(float, a), *map(float, b)] for a, b in J.values()], "eyes": [*map(float, EY), ER], "hs": HS, "mz": MZ, "parts": {}}
def add(name, a):
    global out
    while len(out) % 4: out += b"\0"
    info["parts"][name] = [len(out), int(a.size), a.dtype.name, int(a.shape[1]) if a.ndim > 1 else 1]; out += a.tobytes()
q16 = lambda p: np.round(p * 16000).astype(np.int16); pad = lambda a: np.concatenate([a, np.zeros((len(a), 1), a.dtype)], 1); n8 = lambda v: pad(np.round(v * 127).astype(np.int8))
add("pos", pad(q16(vert))); add("nor", n8(nor)); add("bi", bi); add("bw", bw); add("ma", np.round(ma * 255).astype(np.uint8)); add("ix", face.astype(np.uint32).reshape(-1))
fpp = pad(q16(fp)); fpp[:, 3] = np.round(length * 16000); add("fpos", fpp); add("fnor", n8(fn)); add("fdir", n8(fdir)); add("flock", n8(np.clip(lock / .05, -1, 1))); add("fbi", fbi); add("fbw", fbw); add("fma", np.round(fma * 255).astype(np.uint8))
open("sketches/leopard3d/leopard.bin", "wb").write(out); json.dump(info, open("sketches/leopard3d/leopard.json", "w")); print(len(vert), "vertices", len(face), "faces", len(fp), "hairs", round(len(out) / 1e6, 2), "MB")
