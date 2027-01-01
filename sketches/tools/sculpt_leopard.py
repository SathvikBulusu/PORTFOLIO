"""Sculpts a snow leopard in 3D from smooth shapes, gives it a skeleton and a coat,
and writes sketches/leopard3d/leopard.bin + leopard.json. Original artwork, no photos.
x = forward, y = up, z = its left. Shoulder height is about 1."""
import numpy as np, json
from skimage import measure
from scipy.spatial import cKDTree
rng = np.random.default_rng(4)
V = lambda *a: np.array(a, np.float32)

# Long and low, but powerful: everything behind the ribs moves back a little
def X(*a): v = V(*a); v[0] -= .245 * np.clip((.10 - v[0]) / .5, 0, 1); return v

# ── Skeleton at rest: bone -> (start, end) ──
J = {"pelvis": (X(-.30,.76,0), X(-.62,.74,0)), "spine": (X(-.30,.76,0), X(.06,.77,0)), "chest": (X(.06,.77,0), V(.40,.82,0)),
     "neck": (V(.40,.82,0), V(.56,1.0,0)), "head": (V(.56,1.0,0), V(.92,.97,0))}
T = [X(-.62,.77,0), X(-.77,.62,0), X(-.88,.44,0), X(-1.0,.28,0), X(-1.16,.18,0), X(-1.35,.16,0), X(-1.54,.22,0), X(-1.69,.34,0)]
T = [T[0] + (q - T[0]) * V(1.16, 1, 1) for q in T]   # nearly as long as the body
for i in range(7): J[f"t{i}"] = (T[i], T[i + 1])
for s, z in (("L", 1), ("R", -1)):
    H = [X(-.45,.66,.112*z), X(-.385,.425,.138*z), X(-.575,.245,.124*z), X(-.50,.055,.124*z), X(-.385,.035,.124*z)]
    F = [V(.27,.68,.130*z), V(.19,.42,.142*z), V(.250,.13,.128*z), V(.275,.055,.128*z), V(.385,.035,.128*z)]
    H[4][0] = H[3][0] + .115
    for i in range(4): J[f"h{s}{i}"] = (H[i], H[i + 1]); J[f"f{s}{i}"] = (F[i], F[i + 1])
for s, z in (("L", 1), ("R", -1)): J[f"s{s}"] = (V(.16,.93,.078*z), V(.27,.68,.130*z))   # shoulder blades slide under the coat
HS, HP = 1.05, V(.56,1.0,0)   # a smaller head makes the body read as big
MZ = .81   # the muzzle is a little shorter than its drawing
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
tr((.13,.706,0), (.36,.238,.180), .07); tr((-.10,.728,0), (.36,.192,.156), .07); tr((-.28,.745,0), (.33,.156,.136), .07); tr((-.47,.735,0), (.20,.170,.140), .07)
tr((.31,.695,0), (.17,.222,.166), .07); tr((-.44,.850,0), (.17,.050,.070), .07); ell("body", (.22,.880,0), (.22,.066,.066), .08)
cone("body", (.27,.800,0), (.560,.985,0), .172, .112, .09, 1.08)   # one clean line from skull to back
for z in (1, -1):
    ell("body", (.372,.655,.070*z), (.070,.125,.066), .050)                 # chest muscle
    tr((-.44,.765,.096*z), (.170,.110,.064), .060)                          # the big muscle over the hip
# head: broad and heavy. Flat wide nose, deep square muzzle, strong chin, small round ears far apart
ell("head", (.628,1.048,0), (.118,.112,.114), .045); ell("head", (.692,1.074,0), (.070,.060,.082), .04, -.30)
cone("head", (.712,1.038,0), (.832,1.004,0), .0425, .0350, .026, .84)
ell("head", (.762,.972,0), (.066,.046,.072), .03)
for z in (1, -1):
    ell("head", (.672,.994,.067*z), (.078,.056,.048), .030)                  # cheekbone
    ell("head", (.614,.956,.056*z), (.076,.060,.046), .04)                  # jaw muscle under the ruff
    ell("head", (.804,.9700,.0330*z), (.050,.0345,.044), .022)              # whisker pads
    ell("head", (.728,1.0690,.046*z), (.056,.0170,.044), .024, -.20)        # a heavy brow that hangs over the eye
    ell("head", (.577,1.126,.100*z), (.017,.026,.031), .014, .25)
ell("head", (.856,.998,0), (.0130,.0145,.0215), .010)
cone("head", (.68,.934,0), (.780,.928,0), .056, .030, .026, .85); ell("head", (.800,.9245,0), (.030,.0195,.030), .016)
# tail: as long as the body and as thick as a leg
R = [.084,.078,.078,.082,.088,.090,.088,.070]
for i in range(7): cone(f"t{i}", T[i], T[i + 1], R[i], R[i + 1], .05 if i == 0 else .02)
# legs: thick columns of muscle on very wide paws
for s, z in (("L", 1), ("R", -1)):
    h = [J[f"h{s}{i}"][0] for i in range(4)] + [J[f"h{s}3"][1]]; f = [J[f"f{s}{i}"][0] for i in range(4)] + [J[f"f{s}3"][1]]
    ell(f"h{s}0", X(-.415,.600,.134*z), (.165,.205,.078), .055, .25); ell(f"h{s}0", X(-.550,.550,.130*z), (.084,.180,.066), .050, .10)
    cone(f"h{s}0", h[0], h[1], .112, .080, .04, 1.25); cone(f"h{s}1", h[1], h[2], .086, .056, .034, 1.05); ell(f"h{s}1", (h[1] * .62 + h[2] * .38) + V(-.022, .0, .008*z), (.062,.108,.050), .030, -.75); cone(f"h{s}2", h[2], h[3], .058, .066, .022)
    ell(f"s{s}", (.200,.775,.116*z), (.120,.165,.060), .070, -.38); ell(f"s{s}", (.275,.690,.132*z), (.092,.115,.060), .060, -.2)
    ell(f"f{s}0", (.180,.600,.146*z), (.092,.140,.060), .050, .30); cone(f"f{s}0", f[0], f[1], .104, .092, .050, 1.10); cone(f"f{s}1", f[1], f[2], .090, .063, .034); ell(f"f{s}1", f[1] * .66 + f[2] * .34 + V(.018, 0, .012*z), (.070,.125,.060), .034, .15); cone(f"f{s}2", f[2], f[3], .064, .070, .022)
    for q, b in ((h, f"h{s}3"), (f, f"f{s}3")):
        c = q[3]; ell(b, (c[0] + .045, .052, c[2]), (.126, .057, .100), .03)
        for j, o in enumerate((-.063, -.022, .022, .063)): ell(b, (c[0] + .136 - abs(o) * .50, .040, c[2] + o), (.050, .039, .0262), .010)
# the eyes sit in the surface, wherever the face ends up
EA = lambda z: V(.965, .05, .255 * z)
def seat(y, z, er):
    a, p = EA(1), hd(.70, y, z)
    p = p + a * .2
    while (e := smin_all(p[None])[0]) > .0004: p = p - a * min(max(e, .0004), .02)
    return p - a * er * .74
def eyexy(p, z):
    """position on the face of one eye: across, up, out"""
    A = nrm(EA(z)); S_ = nrm(np.cross(A, V(0, 1, 0)) * -z); U = np.cross(S_, A) * z; U = U if U[1] > 0 else -U; q = (p - EY * V(1, 1, z)) / ER; a, b = q @ S_, q @ U; return a * .9945 - b * .105, b * .9945 + a * .105, q @ A
def noseat(p):
    h = un(p); k = np.clip((h[:, 1] - .9780) / .0310, 0, 1); w = .0042 + .0170 * k ** .75; e = np.maximum(np.maximum((np.abs(h[:, 2]) - w) / .006, (h[:, 1] - 1.0065 + 10 * h[:, 2] ** 2) / .005), (.9780 - h[:, 1]) / .004); return np.where(h[:, 0] > .830, e, 9)
def cut(p, d):
    for z in (1, -1):
        q = (p - hd(.600, 1.130, .104 * z)) / (V(.020, .024, .023) * HS); d = np.maximum(d, -(np.linalg.norm(q, axis=-1) - 1) * .022)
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
ER = .0236; EY = seat(1.0385, .0465, ER).astype(np.float32); print("eye", EY)

res = .0092; lo, hi = V(-2.38, -.03, -.30), V(1.00, 1.32, .30); n = np.ceil((hi - lo) / res).astype(int)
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
    k = .034; W = np.exp(-np.maximum(near + .012, 0) / k) + np.exp(-np.maximum(body + .012, 0) / k)[:, None] * B
    # upper legs fade into the trunk, so shoulders and hips slide under the coat
    for s_ in "LR":
        for a, top, low in ((f"h{s_}0", .80, .50), (f"f{s_}0", .84, .54)): m = 1 - ss(p[:, 1], low, top); W[:, BI[a]] *= m * .97 + .03
        W[:, BI[f"s{s_}"]] *= .70 * (1 - ss(p[:, 1], .78, .94))
    hs = ss(p[:, 0] + (p[:, 1] - 1.0) * .35, .50, .62) * ss(p[:, 1], .80, .90); W[:, BI["head"]] = np.maximum(W[:, BI["head"]] * hs, 1e-9)
    for s_, z in (("L", 1), ("R", -1)):
        a, e = J[f"ear{s_}"]; ax = e - a; t = ((p - a) @ ax) / (ax @ ax); far = np.linalg.norm(p - a - np.clip(t, 0, 1)[:, None] * ax, axis=1)
        m = ss(t, -.05, .42) * (1 - ss(far, .072, .096)) * (p[:, 2] * z > .03); W[:, BI[f"ear{s_}"]] = W[:, BI["head"]] * m; W[:, BI["head"]] *= 1 - m
    q = un(p); m = (1 - ss(q[:, 1], .9370, .9470)) * ss(q[:, 0], .685, .750) * (q[:, 1] > .86); W[:, BI["jaw"]] = W[:, BI["head"]] * m; W[:, BI["head"]] *= 1 - m
    ix = np.argsort(-W, 1)[:, :4]; w = np.take_along_axis(W, ix, 1) + 1e-9; return ix.astype(np.uint8), w / w.sum(1, keepdims=True)

def region(p):
    r = {}; r["tail"] = ss(-p[:, 0], .66, .74) * (1 - ss(p[:, 1], .72, .80) * 0); r["tail"] = ((p[:, 0] < -.930) & (p[:, 1] < .9)).astype(np.float32)
    r["head"] = ss(p[:, 0] + (p[:, 1] - 1) * .4, .52, .62) * (p[:, 1] > .85); r["leg"] = 1 - ss(p[:, 1], .36, .50); r["leg"] = r["leg"] * (1 - r["tail"]); return r
def tail_t(p):
    best = np.full(len(p), 9.); t = np.zeros(len(p))
    for i in range(7):
        a, e = T[i], T[i + 1] - T[i]; k = np.clip(((p - a) @ e) / (e @ e), 0, 1); d = np.linalg.norm(p - a - k[:, None] * e, axis=1); m = d < best; best[m] = d[m]; t[m] = i + k[m]
    return t / 7

# ── Coat: white, with a breath of smoke along the back. Broken rings on the body, solid spots on the legs, streaks on the face ──
nor = nrm(grad(vert)); reg = region(vert)
want = np.where(reg["head"] > .5, .0215, np.where(reg["leg"] > .5, np.where(vert[:, 1] < .13, .050, .070), np.where(vert[:, 0] > .36, .084, .112))); order = rng.permutation(len(vert)); C = []; cr = []
cell = {}
for i in order:
    p = vert[i]
    if reg["tail"][i]: continue
    r = want[i]; key = tuple(np.floor(p / .13).astype(int)); ok = True
    for a in range(-1, 2):
        for b in range(-1, 2):
            for c in range(-1, 2):
                for q, rq in cell.get((key[0] + a, key[1] + b, key[2] + c), ()):
                    if np.sum((p - q) ** 2) < (.545 * (r + rq)) ** 2: ok = False; break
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
        m = np.where(hdk | lg, solid, np.maximum(ring, (1 - ss(rad * wob, 0, .36)) * .34)); m *= 1 - ss(-n[:, 1], .30, .70) * (p[:, 1] > .3); m = m * np.where(hdk, .78 + .22 * (cgap[i] > .25), 1); out = np.maximum(out, m)
    white_chest = rg["head"] * 0 + ss(p[:, 0], .40, .47) * (np.abs(p[:, 2]) < .13) * (p[:, 1] < .93) * (p[:, 1] > .42) * (1 - rg["head"]); out *= 1 - .88 * white_chest; out *= 1 - .55 * (p[:, 1] < .085)
    # the face keeps its nose, muzzle, chin and the patches round the eyes clean
    clean = rg["head"] * np.clip(ss(h[:, 0], .748, .790) * (1 - ss(h[:, 1], 1.060, 1.075)) + ss(h[:, 0], .70, .75) * (1 - ss(h[:, 1], .955, .975)), 0, 1); out *= 1 - clean; out *= 1 - .8 * rg['head'] * (1 - ss(h[:, 1], .925, .950)) * ss(h[:, 0], .64, .70)
    crown = rg["head"] * ss(h[:, 1], 1.075, 1.10) * (1 - ss(az, .070, .092)); out = np.maximum(out, crown * ss(np.sin(az * 330 + 2.2 * np.sin(h[:, 0] * 60)) + .6 * np.sin(h[:, 0] * 130 + az * 60), .25, .95) * .92)
    t = tail_t(p); rings = ss(np.sin(t * 50 + 1.0 * np.sin(np.arctan2(n[:, 2], n[:, 1]) * 2)), .10, .55) * (1 - .70 * ss(-n[:, 1], .1, .7)); rings = np.maximum(rings * ss(t, .04, .14), ss(t, .925, .955)); out = np.where(tl, rings, out)
    back = ss(p[:, 1], .84, .93) * (np.abs(p[:, 2]) < .050) * (p[:, 0] < .40) * (~tl) * (1 - rg["head"]); out = np.maximum(out, back * ss(np.sin(p[:, 0] * 46 + np.sin(p[:, 2] * 60)), -.1, .6) * .75)
    white = np.zeros(len(p)); 
    for z in (1, -1):
        a, b, c = eyexy(p, z); r = np.hypot(a / 1.04, b / .92); s = h[:, 2] * z
        white = np.maximum(white, .60 * (1 - ss(np.hypot((a - .1) / 1.9, (b - 2.15) / .55), .2, 1.2)) * (c > -1.6)); white = np.maximum(white, .62 * (1 - ss(np.hypot((a - .1) / 1.9, (b + 1.70) / .75), .2, 1.2)) * (c > -1.2))
        out = np.maximum(out * (1 - .9 * white), (1 - ss(np.hypot((a + .04) / 1.04, (b + .15) / .66), .92, 1.14)) * (c > -.8))
        # dark brow spot, tear line, and the stripe that runs from the eye back across the cheek
        out = np.maximum(out, (1 - ss(np.hypot((a - .15) / 1.1, (b - 2.75) / .50), .6, 1.05)) * (c > -2.6) * .0)
        t1 = np.clip((1.036 - h[:, 1]) / .046, 0, 1); out = np.maximum(out, (1 - ss(np.abs(s - (.0285 - .0045 * t1)), .0022, .0062)) * (h[:, 1] < 1.040) * (h[:, 1] > .986) * (h[:, 0] > .735) * (.95 - .55 * t1))   # the tear line
        for y0, sl, x0, x1, wd in ((1.022, .10, .615, .722, .0062), (.992, .02, .610, .706, .0058), (.962, -.10, .625, .715, .0050)):
            ln = np.abs(h[:, 1] - (y0 + sl * (.72 - h[:, 0]) + .004 * np.sin(h[:, 0] * 130))); out = np.maximum(out, (1 - ss(ln, wd * .55, wd * 1.25)) * ss(h[:, 0], x0, x0 + .02) * (1 - ss(h[:, 0], x1 - .012, x1)) * (s > .045) * ss(np.sin(h[:, 0] * 150 + y0 * 90), -.75, -.25))
        # rows of whisker dots
        for row in range(4):
            wy = .984 - row * .0095; ln = np.abs(h[:, 1] - (wy - .10 * (.83 - h[:, 0]))); out = np.maximum(out, (1 - ss(ln, .0018, .0044)) * (h[:, 0] > .770) * (h[:, 0] < .838) * (s > .020) * ss(np.sin((h[:, 0] + row * .004) * 520), .0, .7) * .80)
        inner = (1 - ss(np.linalg.norm((h - V(.600, 1.126, .108 * z)) / V(1, 1.2, 1.1), axis=1), .024, .036)); out *= 1 - .85 * inner; white = np.maximum(white, .7 * inner)
        e = np.linalg.norm((h - V(.548, 1.124, .110 * z)) / V(1, 1.2, 1.2), axis=1); out = np.maximum(out, (1 - ss(e, .024, .036)) * .92)
    out = np.maximum(out, (1 - ss(noseat(p), .4, 1.6)) * .92)
    lip = .9482 - .24 * np.clip(az - .003, 0, .024) + .22 * np.maximum(az - .032, 0); out = np.maximum(out, (1 - .55 * ss(az, .018, .050)) * (1 - ss(np.abs(h[:, 1] - lip), .0006, .0028)) * ss(h[:, 0], .752, .800) * (1 - ss(az, .046, .064)) * .95)
    out = np.maximum(out, (1 - ss(np.hypot((h[:, 0] - .764) / 1.5, h[:, 1] - .930), .006, .014)) * (az > .045) * .45)      # dark corner of the mouth
    out = np.maximum(out, (1 - ss(az, .001, .0040)) * (h[:, 0] > .83) * (h[:, 1] < .985) * (h[:, 1] > .943) * .9)
    # tone
    up = ss(p[:, 1] + .10 * n[:, 1], .50, .74); tone = .52 * up + .48 * ss(p[:, 1] + .10 * n[:, 1], .80, .98); tone = np.where(rg["leg"] > .4, .42 * ss(np.abs(n[:, 2]) * np.sign(n[:, 2] * p[:, 2]) + .35, .2, .9), tone); limb = ss(np.abs(p[:, 2]), .095, .135) * np.maximum(ss(p[:, 0], -.64, -.56) * (1 - ss(p[:, 0], -.32, -.22)), ss(p[:, 0], .04, .12) * (1 - ss(p[:, 0], .30, .40))) * ss(n[:, 2] * np.sign(p[:, 2]), .0, .5) * (1 - rg['head']); tone = np.maximum(tone * (1 - belly_of(n)), .40 * limb) * (1 - white_chest)
    ht = .62 + .25 * ss(h[:, 1], 1.03, 1.10); ht = np.where((h[:, 0] > .74) & (az < .034) & (h[:, 1] > .995), .80, ht); low = np.maximum(1 - ss(h[:, 1], .945, 1.005), ss(h[:, 0], .760, .80) * (1 - ss(h[:, 1], .975, 1.010))); ht = ht * (1 - low) * (1 - white); tone = np.where(rg["head"] > .5, ht, tone)
    tone = np.where(tl, .55 * (1 - ss(-n[:, 1], -.2, .5)), tone); return np.clip(out, 0, 1), np.clip(tone, 0, 1)
def belly_of(n): return np.clip(-n[:, 1] * 1.4, 0, 1)
def ao(p, n): return np.clip(.35 * sdf(p + n * .04) / .04 + .30 * sdf(p + n * .10) / .10 + .35 * sdf(p + n * .20) / .20, 0, 1)

# ── Fur: where each hair starts, which way it lies, how long it is ──
tri = vert[face]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1); NF = int(__import__("os").environ.get("NF", 230000))
rh = region(tri.mean(1)); pick = rng.choice(len(face), NF, p=(q := area * (1 + 5.0 * rh["head"] + 1.2 * (tri.mean(1)[:, 1] < .12))) / q.sum()); u, v = rng.random(NF), rng.random(NF); fl = u + v > 1; u[fl], v[fl] = 1 - u[fl], 1 - v[fl]
fp = (tri[pick, 0] + u[:, None] * (tri[pick, 1] - tri[pick, 0]) + v[:, None] * (tri[pick, 2] - tri[pick, 0])).astype(np.float32); fn = nrm(grad(fp)).astype(np.float32); fr = region(fp)
# Which way the coat lies, muscle by muscle: back along the spine and ribs, down over the shoulder, round the haunch, straight down the legs
GUIDE = [((.50,.90,.09), (-.85,-.55)), ((.52,.80,.03), (-.50,-.90)), ((.43,.62,.06), (-.12,-1)), ((.30,.90,.05), (-1,-.20)), ((.10,.93,.03), (-1,-.06)), ((.26,.78,.17), (-.62,-.80)), ((.14,.80,.17), (-.90,-.50)),
  ((.20,.60,.18), (-.40,-1)), ((.23,.42,.15), (-.12,-1)), ((.26,.20,.13), (-.05,-1)), ((-.06,.78,.15), (-1,-.22)), ((-.10,.58,.05), (-1,-.42)), ((-.26,.74,.13), (-1,-.30)), ((-.30,.60,.08), (-.85,-.60)),
  ((-.45,.89,.05), (-1,-.16)), ((-.45,.74,.15), (-.80,-.60)), ((-.38,.58,.18), (-.42,-1)), ((-.55,.55,.17), (-.30,-1)), ((-.62,.72,.12), (-.55,-.90)), ((-.44,.36,.15), (-.30,-1)), ((-.55,.20,.13), (-.05,-1))]
gp = np.array([X(*a) for a, _ in GUIDE]); gd = np.array([nrm(V(*b, 0)) for _, b in GUIDE]); fm = fp * V(1, 1, 0) + np.abs(fp) * V(0, 0, 1)
gw = np.exp(-((fm[:, None] - gp[None]) ** 2 * V(1, 1, .6)).sum(-1) / .012) + 1e-9; flow = (gw @ gd) / gw.sum(1, keepdims=True); hm = fr["head"] > .5; flow[hm] = nrm(fp[hm] - hd(.850, 1.005, 0)); tl = fr["tail"] > .5
tt = np.clip((tail_t(fp) * 7).astype(int), 0, 6); td = np.array([nrm(T[i + 1] - T[i]) for i in range(7)]); flow[tl] = td[tt[tl]]
flow = nrm(flow - (flow * fn).sum(1, keepdims=True) * fn + rng.normal(0, .085, (NF, 3))); under = ss(-fn[:, 1], .1, .7) * (fp[:, 1] > .3)
fh = un(fp); ruff = ss(fp[:, 0], .30, .46) * (1 - fr["head"]) * (fp[:, 1] < 1.0) * (fp[:, 1] > .42); cheek = fr["head"] * ss(.735 - fh[:, 0], 0, .09) * (1 - ss(fh[:, 1], 1.03, 1.09)); chin = fr["head"] * (1 - ss(fh[:, 1], .915, .930)) * ss(fh[:, 0], .74, .78)
# Every big muscle has its own short, close coat; the length comes back in the hollows between them
mus = np.zeros(NF)
for c, r in (((.20,.77,.17), (.15,.18,.10)), ((.24,.62,.18), (.13,.15,.10)), ((-.43,.62,.18), (.18,.20,.10)), ((-.44,.78,.14), (.17,.11,.09)), ((-.57,.55,.17), (.10,.18,.10)), ((.22,.44,.16), (.09,.16,.10))): mus = np.maximum(mus, 1 - ss(np.linalg.norm((fm - X(*c)) / V(*r), axis=1), .45, 1.15))
mus *= 1 - under
length = np.where(tl, .080, np.where(hm, .0090 + .009 * ss(.76 - fh[:, 0], 0, .12) + .012 * cheek + .008 * chin, np.where(fr["leg"] > .4, .021, .034 + .024 * under))) * (1 - .46 * mus) + .012 * ruff
earin = hm & (fh[:, 1] > 1.10) & (np.abs(fh[:, 2]) > .075); length[earin] = .013; feather = (fr["leg"] > .4) * ss(np.sign(fp[:, 2]) * -fn[:, 2], .2, .8) * (fp[:, 1] > .2); length += .012 * feather; paw = fp[:, 1] < .11; length[paw] = .021; length *= rng.uniform(.60, 1.30, NF)
loft = np.where(tl, .50, .27) + .20 * under + .12 * ruff + .16 * cheek - .07 * mus
eye = np.min([np.where(eyexy(fp, z)[2] > -.7, np.hypot(eyexy(fp, z)[0] / 1.02, (eyexy(fp, z)[1] + .01) / .82), 9) for z in (1, -1)], 0); near = 1 - ss(eye, 1.0, 2.0); length *= 1 - .5 * near; nose = noseat(fp); length *= .55 + .45 * ss(nose, .5, 5.); keep = (eye > 1.0) & (nose > .45)
fdir = nrm(flow * .92 + fn * loft[:, None]); fp, fn, fdir, length = fp[keep], fn[keep], fdir[keep], length[keep].astype(np.float32)
# Real fur gathers into locks: the tips of neighbours lean towards one another
lead = rng.choice(len(fp), len(fp) // 15, replace=False); _, near2 = cKDTree(np.concatenate([fp[lead], fn[lead] * .03], 1)).query(np.concatenate([fp, fn * .03], 1)); lock = fp[lead][near2] - fp; lock -= (lock * fn).sum(1, keepdims=True) * fn

UP = .115
def lift(p): q = np.array(p, np.float32); q[..., 1] += UP * ss(q[..., 1], .08, .62); return q
def pack(p, n):
    m, w = coat(p, n); bi, bw = weights(p); return bi, np.round(bw * 255).astype(np.uint8), np.stack([m, w, ao(p, n), rng.random(len(p))], -1).clip(0, 1)
bi, bw, ma = pack(vert, nor); fbi, fbw, fma = pack(fp, fn)
out, info = bytearray(), {"bones": BONES, "rest": [[*map(float, lift(a)), *map(float, lift(b))] for a, b in J.values()], "eyes": [*map(float, lift(EY)), ER], "up": UP, "hs": HS, "mz": MZ, "parts": {}}
def add(name, a):
    global out
    while len(out) % 4: out += b"\0"
    info["parts"][name] = [len(out), int(a.size), a.dtype.name, int(a.shape[1]) if a.ndim > 1 else 1]; out += a.tobytes()
q16 = lambda p: np.round(p * 13500).astype(np.int16); pad = lambda a: np.concatenate([a, np.zeros((len(a), 1), a.dtype)], 1); n8 = lambda v: pad(np.round(v * 127).astype(np.int8))
add("pos", pad(q16(lift(vert)))); add("nor", n8(nor)); add("bi", bi); add("bw", bw); add("ma", np.round(ma * 255).astype(np.uint8)); add("ix", face.astype(np.uint32).reshape(-1))
fpp = pad(q16(lift(fp))); fpp[:, 3] = np.round(length * 13500); add("fpos", fpp); add("fnor", n8(fn)); add("fdir", n8(fdir)); add("flock", n8(np.clip(lock / .05, -1, 1))); add("fbi", fbi); add("fbw", fbw); add("fma", np.round(fma * 255).astype(np.uint8))
open("sketches/leopard3d/leopard.bin", "wb").write(out); json.dump(info, open("sketches/leopard3d/leopard.json", "w")); vl = lift(vert); top = vl[(vl[:, 0] > .1) & (vl[:, 0] < .3), 1].max(); bodyl = vl[:, 0].max() - J["pelvis"][1][0] + .10; taill = sum(np.linalg.norm(T[i + 1] - T[i]) for i in range(7)); print(f"body / shoulder {bodyl / top:.2f}  tail / body {taill / bodyl:.2f}"); assert np.all(vert.min(0) > lo + res) and np.all(vert.max(0) < hi - res), "the body runs out of the sculpting space"; assert np.abs(lift(vert)).max() * 13500 < 32767, "too long to store"; print(len(vert), "vertices", len(face), "faces", len(fp), "hairs", round(len(out) / 1e6, 2), "MB")
