"""Sculpts a snow leopard in 3D from smooth shapes, gives it a skeleton and a coat,
and writes body.bin, fur.bin, fur-more.bin and leopard.json in src/walk. Original artwork, no photos.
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
# A snow leopard's muzzle is short, deep and blunt, and its nose sits well below the eyes: MZ sets how far it reaches from the eyes on (1.18 was a wolf, .81 a house cat), DR how low it sits
MZ, DR = .94, .032
def s1(x): t = np.clip((x - .725) / .105, 0, 1); return t * t * (3 - 2 * t)
def hd(*a): v = V(*a); v[1] -= DR * s1(v[0]); v[0] = v[0] if v[0] < .74 else .74 + (v[0] - .74) * MZ; return HP + (v - HP) * HS
def un(p): h = (p - HP) / HS + HP; h[:, 0] = np.where(h[:, 0] < .74, h[:, 0], .74 + (h[:, 0] - .74) / MZ); h[:, 1] += DR * s1(h[:, 0]); return h
for s, z in (("L", 1), ("R", -1)): J[f"ear{s}"] = (hd(.585,1.092,.088*z), hd(.575,1.176,.112*z))   # each ear turns on its own
J["jaw"] = (hd(.690,.955,0), hd(.812,.930,0))
BONES = list(J); BI = {b: i for i, b in enumerate(BONES)}

def nrm0(v): return v / np.linalg.norm(v)
# ── Shapes: (bone, blend, distance function) ──
P = []
def ell(b, c, r, k=.05, rot=0.):
    c, r = (hd(*c), V(r[0] * (MZ if c[0] > .745 else 1), r[1], r[2]) * HS) if b == 'head' else (V(*c), V(*r)); cs, sn = np.cos(rot), np.sin(rot)
    def d(p):
        q = p - c; x = q[..., 0] * cs + q[..., 1] * sn; y = -q[..., 0] * sn + q[..., 1] * cs; q = np.stack([x, y, q[..., 2]], -1)
        k0 = np.linalg.norm(q / r, axis=-1); k1 = np.linalg.norm(q / (r * r), axis=-1); return k0 * (k0 - 1) / np.maximum(k1, 1e-6)
    P.append((b, k, d))
def cone(b, a, c, ra, rb, k=.04, sq=1.):
    a, c = (hd(*a), hd(*c)) if b == 'head' else (V(*a), V(*c)); ra, rb = (ra * HS, rb * HS) if b == 'head' else (ra, rb)
    def d(p):
        q = p - a; e = c - a; t = np.clip((q @ e) / (e @ e), 0, 1); w = q - t[..., None] * e; w = w * V(1, 1, sq); return np.linalg.norm(w, axis=-1) - (ra + (rb - ra) * t)
    P.append((b, k, d))
# trunk: a full, low body under a heavy coat. One line runs from the back of the skull to the hip, one from the chin to the low chest
def tr(c, r, k, rot=0., b="body"): ell(b, X(*c), r, k, rot)
tr((.10,.700,0), (.38,.226,.170), .09); tr((-.12,.712,0), (.38,.200,.158), .09); tr((-.30,.722,0), (.34,.180,.146), .09); tr((-.47,.735,0), (.20,.172,.142), .08)
tr((.255,.640,0), (.17,.205,.158), .09); tr((-.44,.845,0), (.18,.052,.072), .09); tr((-.10,.850,0), (.34,.058,.076), .10)
cone("body", (.06,.815,0), (.535,1.018,0), .128, .124, .11, 1.04)     # the nape: thick fur fills it, so the head never sits on a stalk
cone("body", (.265,.700,0), (.612,.908,0), .158, .100, .12, 1.05)      # the throat and ruff, straight down to the chest
for z in (1, -1):
    tr((-.44,.765,.092*z), (.170,.112,.062), .075)                          # haunch, soft under the coat
# head: a domed skull, a broad nose bridge, a short, deep, square muzzle with a strong chin, short ears set wide at the sides
ell("head", (.628,1.046,0), (.122,.112,.126), .05); ell("head", (.692,1.072,0), (.072,.058,.088), .045, -.30)
cone("head", (.700,1.046,0), (.836,1.002,0), .0450, .0370, .030, .74)
ell("head", (.768,.970,0), (.064,.049,.070), .03)
for z in (1, -1):
    ell("head", (.664,.996,.078*z), (.084,.062,.052), .045)                  # cheekbone
    ell("head", (.600,.962,.080*z), (.084,.078,.056), .07)                  # the ruff behind the jaw
    ell("head", (.812,.9680,.0330*z), (.046,.0370,.042), .022)              # whisker pads
    ell("head", (.708,1.0780,.056*z), (.056,.0170,.046), .034, -.28)        # a heavy brow that hangs over the eye
ell("head", (.856,.994,0), (.0160,.0200,.0290), .012)
cone("head", (.68,.934,0), (.792,.930,0), .058, .031, .026, .85); ell("head", (.814,.9245,0), (.032,.0215,.034), .016)
# ears: a rounded triangle, cupped, turned a little outwards, leaning away from the crown
EU = [nrm0(V(-.10, .80, .52 * z)) for z in (1, -1)]; EF = [nrm0(V(.86, .05, .50 * z)) for z in (1, -1)]
EF = [nrm0(f - u * (f @ u)) for f, u in zip(EF, EU)]; EW = [np.cross(u, f) for u, f in zip(EU, EF)]; EC = [hd(.584, 1.124, .100 * z) for z in (1, -1)]
def earq(p, i):
    """a point seen from one ear: across its width, up towards the tip, out of its face"""
    q = p - EC[i]; return q @ EW[i] / HS, q @ EU[i] / HS, q @ EF[i] / HS
def ears(p):
    d = np.full(p.shape[:-1], 9., np.float32)
    for i in (0, 1):
        w, u, f = earq(p, i); k = np.sqrt((w / (.0430 * (1 - .30 * np.clip(u / .050, -.6, 1)))) ** 2 + (u / .0560) ** 2 + (f / .0150) ** 2); d = np.minimum(d, (k - 1) * .0150)
    return d * HS
P.append(("head", .020, ears))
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
    A = nrm(EA(z)); S_ = nrm(np.cross(A, V(0, 1, 0)) * -z); U = np.cross(S_, A) * z; U = U if U[1] > 0 else -U; q = (p - EY * V(1, 1, z)) / ER; a, b = q @ S_, q @ U; return a * .9763 - b * .2164, b * .9763 + a * .2164, q @ A
def noseat(p):
    h = un(p); k = np.clip((h[:, 1] - .9710) / .0330, 0, 1); w = .0048 + .0235 * k ** .80; e = np.maximum(np.maximum((np.abs(h[:, 2]) - w) / .006, (h[:, 1] - 1.0090 + 7 * h[:, 2] ** 2) / .005), (.9710 - h[:, 1]) / .004); return np.where(h[:, 0] > .830, e, 9)
def cut(p, d):
    for z in (1, -1):
        w, u, f = earq(p, 0 if z > 0 else 1); d = np.maximum(d, -(np.sqrt((w / (.0335 * (1 - .30 * np.clip(u / .050, -.6, 1)))) ** 2 + ((u - .003) / .0460) ** 2 + ((f - .0150) / .0165) ** 2) - 1) * .0165 * HS)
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
ER = .0232; EY = seat(1.0480, .0555, ER).astype(np.float32); print("eye", EY)

res = .0092; lo, hi = V(-2.38, -.03, -.30), V(1.00, 1.32, .30); n = np.ceil((hi - lo) / res).astype(int)
g = np.stack(np.meshgrid(*[lo[i] + np.arange(n[i]) * res for i in range(3)], indexing="ij"), -1).astype(np.float32)
# Only the cells near the skin need the full answer: look coarsely first, then closely
D = np.full(g.shape[:3], .2, np.float32); c4 = sdf(g[2::5, 2::5, 2::5].reshape(-1, 3)).reshape(g[2::5, 2::5, 2::5].shape[:3]); near = np.repeat(np.repeat(np.repeat(c4, 5, 0), 5, 1), 5, 2); near = np.pad(near, [(0, max(0, a - b)) for a, b in zip(D.shape, near.shape)], mode="edge")[:D.shape[0], :D.shape[1], :D.shape[2]]
D = np.where(near < 0, -.2, .2).astype(np.float32); m = np.abs(near) < .075; D[m] = sdf(g[m]); vert, face, _, _ = measure.marching_cubes(D, 0); vert = (vert * res + lo).astype(np.float32)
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
# small freckles over the nose bridge, between the eyes and on the muzzle
hv = un(vert); fm_ = np.where((hv[:, 0] > .715) & (hv[:, 0] < .842) & (hv[:, 1] > .972) & (hv[:, 1] < 1.088) & (reg["head"] > .5))[0]; FC = []
for i in rng.permutation(fm_):
    if all(np.sum((vert[i] - q) ** 2) > .0165 ** 2 for q in FC): FC.append(vert[i])
FC = np.array(FC); fh_ = un(FC); fk = rng.random(len(FC)) < np.where(fh_[:, 0] > .80, .55, .85); FC, fh_ = FC[fk], fh_[fk]; FR = rng.uniform(.0040, .0066, len(FC)) * np.where(fh_[:, 0] > .79, .74, 1); ftree = cKDTree(FC)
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
    clean = rg["head"] * np.clip(ss(h[:, 0], .742, .770) * (1 - ss(h[:, 1], 1.060, 1.075)) + ss(h[:, 0], .70, .75) * (1 - ss(h[:, 1], .955, .975)), 0, 1); out *= 1 - clean; out *= 1 - .8 * rg['head'] * (1 - ss(h[:, 1], .925, .950)) * ss(h[:, 0], .64, .70)
    crown = rg["head"] * ss(h[:, 1], 1.075, 1.10) * (1 - ss(az, .070, .092)); out = np.maximum(out, crown * ss(np.sin(az * 330 + 2.2 * np.sin(h[:, 0] * 60)) + .6 * np.sin(h[:, 0] * 130 + az * 60), .25, .95) * .92)
    t = tail_t(p); rings = ss(np.sin(t * 50 + 1.0 * np.sin(np.arctan2(n[:, 2], n[:, 1]) * 2)), .10, .55) * (1 - .70 * ss(-n[:, 1], .1, .7)); rings = np.maximum(rings * ss(t, .04, .14), ss(t, .925, .955)); out = np.where(tl, rings, out)
    back = ss(p[:, 1], .84, .93) * (np.abs(p[:, 2]) < .050) * (p[:, 0] < .40) * (~tl) * (1 - rg["head"]); out = np.maximum(out, back * ss(np.sin(p[:, 0] * 46 + np.sin(p[:, 2] * 60)), -.1, .6) * .75)
    white = np.zeros(len(p)); 
    for z in (1, -1):
        a, b, c = eyexy(p, z); r = np.hypot(a / 1.04, b / .92); s = h[:, 2] * z
        white = np.maximum(white, .60 * (1 - ss(np.hypot((a - .1) / 1.9, (b - 2.15) / .55), .2, 1.2)) * (c > -1.6)); white = np.maximum(white, .62 * (1 - ss(np.hypot((a - .1) / 1.9, (b + 1.70) / .75), .2, 1.2)) * (c > -1.2))
        w = np.clip(1 - (np.abs(a) / 1.34) ** 2.0, 0, 1); rim = np.maximum(b - .84 * w, -.80 * w - b); out = np.maximum(out * (1 - .9 * white), (1 - ss(rim, .02, .17)) * (np.abs(a) < 1.34) * (c > -.9))
        k = np.clip((a - .95) / 1.0, 0, 1); out = np.maximum(out, (1 - ss(np.abs(b + .10 + .62 * k), .20 - .12 * k, .34 - .16 * k)) * (a > .90) * (a < 1.95) * (c > -1.5))     # the pointed inner corner
        k = np.clip((-a - 1.0) / .8, 0, 1); out = np.maximum(out, (1 - ss(np.abs(b - .06 - .30 * k), .12 - .08 * k, .24 - .10 * k)) * (a < -.95) * (a > -1.8) * (c > -2.2))     # and the outer one, lifted
        t1 = np.clip((1.036 - h[:, 1]) / .050, 0, 1); out = np.maximum(out, (1 - ss(np.abs(s - (.0320 - .0070 * t1)), .0018, .0060)) * (h[:, 1] < 1.040) * (h[:, 1] > .996) * (h[:, 0] > .735) * np.clip(.50 - .75 * t1, 0, 1))   # the tear line
        for y0, sl, x0, x1, wd in ((1.034, .16, .612, .716, .0058), (1.000, .04, .605, .704, .0060), (.966, -.08, .618, .712, .0052)):
            ln = np.abs(h[:, 1] - (y0 + sl * (.72 - h[:, 0]) + .004 * np.sin(h[:, 0] * 130))); out = np.maximum(out, (1 - ss(ln, wd * .55, wd * 1.25)) * ss(h[:, 0], x0, x0 + .02) * (1 - ss(h[:, 0], x1 - .012, x1)) * (s > .045) * ss(np.sin(h[:, 0] * 150 + y0 * 90), -.75, -.25))
        # rows of dark streaks along the muzzle: dots near the nose that run together into dashes towards the cheek
        for row in range(4):
            far = np.clip((.845 - h[:, 0]) / .13, 0, 1); wy = .9895 - row * .0112 + (.012 - .0045 * row) * far ** 1.3; ln = np.abs(h[:, 1] - wy - .0008 * np.sin(h[:, 0] * 210 + row * 2)); wd = .0021 + .0020 * ss(far, .1, .7)
            dash = ss(np.sin((h[:, 0] + row * .0063) * (330 - 150 * far)), -.55 * far - .05, .35 - .5 * far); out = np.maximum(out, (1 - ss(ln, wd * .6, wd * 1.5)) * dash * ss(h[:, 0], .726 + .006 * row, .744 + .006 * row) * (1 - ss(h[:, 0], .832, .842)) * (s > .022) * .95)
        ew, eu, ef = earq(p, 0 if z > 0 else 1); on = (eu > -.022) * (np.abs(ew) < .05) * (eu < .07) * (np.abs(ef) < .05); edge = np.hypot(ew / .0430, eu / .0560)
        inner = on * ss(ef, -.006, .004) * (1 - ss(edge, .84, .98)); out *= 1 - .92 * inner; white = np.maximum(white, .80 * inner); out = np.maximum(out, inner * (1 - ss(np.hypot((ew + .002) / .012, (eu + .016) / .016), .5, 1.2)) * .72)     # pale inside, dark only deep in the cup
        backp = on * (1 - ss(ef, -.010, -.002)) * ss(eu, -.014, .004); out = np.maximum(out, backp * .92 * (1 - .75 * (1 - ss(np.hypot(ew / .014, (eu - .016) / .018), .6, 1.15)))); out = np.maximum(out, on * ss(edge, .80, .95) * ss(eu, -.004, .012) * (1 - ss(ef, .008, .016)) * .80)
    fd_, fi_ = ftree.query(p); out = np.maximum(out, (1 - ss(fd_ / FR[fi_], .55, 1.15)) * rg['head'] * (1 - white) * (h[:, 1] > .972) * .88)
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
tri = vert[face]; area = np.linalg.norm(np.cross(tri[:, 1] - tri[:, 0], tri[:, 2] - tri[:, 0]), axis=1); NF = int(__import__("os").environ.get("NF", 250000))
rh = region(tri.mean(1)); pick = rng.choice(len(face), NF, p=(q := area * (1 + 5.0 * rh["head"] + 1.2 * (tri.mean(1)[:, 1] < .12))) / q.sum()); u, v = rng.random(NF), rng.random(NF); fl = u + v > 1; u[fl], v[fl] = 1 - u[fl], 1 - v[fl]
fp = (tri[pick, 0] + u[:, None] * (tri[pick, 1] - tri[pick, 0]) + v[:, None] * (tri[pick, 2] - tri[pick, 0])).astype(np.float32); fn = nrm(grad(fp)).astype(np.float32); fr = region(fp)
# Which way the coat lies, muscle by muscle: back along the spine and ribs, down over the shoulder, round the haunch, straight down the legs
GUIDE = [((.50,.90,.09), (-.85,-.55)), ((.52,.80,.03), (-.50,-.90)), ((.43,.62,.06), (-.12,-1)), ((.30,.90,.05), (-1,-.20)), ((.10,.93,.03), (-1,-.06)), ((.26,.78,.17), (-.62,-.80)), ((.14,.80,.17), (-.90,-.50)),
  ((.20,.60,.18), (-.40,-1)), ((.23,.42,.15), (-.12,-1)), ((.26,.20,.13), (-.05,-1)), ((-.06,.78,.15), (-1,-.22)), ((-.10,.58,.05), (-1,-.42)), ((-.26,.74,.13), (-1,-.30)), ((-.30,.60,.08), (-.85,-.60)),
  ((-.45,.89,.05), (-1,-.16)), ((-.45,.74,.15), (-.80,-.60)), ((-.38,.58,.18), (-.42,-1)), ((-.55,.55,.17), (-.30,-1)), ((-.62,.72,.12), (-.55,-.90)), ((-.44,.36,.15), (-.30,-1)), ((-.55,.20,.13), (-.05,-1))]
gp = np.array([X(*a) for a, _ in GUIDE]); gd = np.array([nrm(V(*b, 0)) for _, b in GUIDE]); fm = fp * V(1, 1, 0) + np.abs(fp) * V(0, 0, 1)
gw = np.exp(-((fm[:, None] - gp[None]) ** 2 * V(1, 1, .6)).sum(-1) / .012) + 1e-9; flow = (gw @ gd) / gw.sum(1, keepdims=True); hm = fr["head"] > .5; flow[hm] = nrm(fp[hm] - hd(.850, 1.005, 0)); tl = fr["tail"] > .5
tt = np.clip((tail_t(fp) * 7).astype(int), 0, 6); td = np.array([nrm(T[i + 1] - T[i]) for i in range(7)]); flow[tl] = td[tt[tl]]
flow = nrm(flow - (flow * fn).sum(1, keepdims=True) * fn + rng.normal(0, .12, (NF, 3)) * np.where(hm, .6, 1)[:, None]); under = ss(-fn[:, 1], .1, .7) * (fp[:, 1] > .3)
fh = un(fp); ruff = ss(fp[:, 0], .30, .46) * (1 - fr["head"]) * (fp[:, 1] < 1.0) * (fp[:, 1] > .42); cheek = fr["head"] * ss(.735 - fh[:, 0], 0, .09) * (1 - ss(fh[:, 1], 1.03, 1.09)); chin = fr["head"] * (1 - ss(fh[:, 1], .915, .930)) * ss(fh[:, 0], .74, .78)
# A winter coat: long and uneven on the trunk, longest under the belly, round the neck and on the tail, short only on the face and paws
napeh = fr["head"] * ss(.655 - fh[:, 0], 0, .07)
length = np.where(tl, .100, np.where(hm, .0085 + .010 * ss(.76 - fh[:, 0], 0, .12) + .024 * cheek + .010 * chin + .018 * napeh, np.where(fr["leg"] > .4, .030, .060 + .034 * under))) + .022 * ruff
# the coat thins smoothly from the trunk down the legs
length = np.where(tl | hm, length, np.where(fr["leg"] > .4, length, length * (.72 + .28 * ss(fp[:, 1], .48, .66))))
ei = np.zeros(NF, bool); tuft = np.zeros(NF, bool); rimh = np.zeros(NF, bool)
for i in (0, 1): ew, eu, ef = earq(fp, i); q = (np.abs(ew) < .05) & (eu > -.02) & (eu < .07) & (np.abs(ef) < .05); ei |= q; tuft |= q & (ef > -.002) & (eu < .022) & (np.hypot(ew / .0430, eu / .056) < .96); rimh |= q & (np.hypot(ew / .0430, eu / .056) > .8)
length[ei] = .0125; length[tuft] = .030; feather = (fr["leg"] > .4) * ss(np.sign(fp[:, 2]) * -fn[:, 2], .2, .8) * (fp[:, 1] > .2); length += .018 * feather; paw = fp[:, 1] < .11; length[paw] = .022; length *= rng.uniform(.55, 1.38, NF)
loft = np.where(tl, .52, np.where(hm, .24, .40)) + .18 * under + .14 * ruff + .20 * cheek + .10 * napeh
eye = np.min([np.where(eyexy(fp, z)[2] > -.7, np.hypot(eyexy(fp, z)[0] / 1.02, (eyexy(fp, z)[1] + .01) / .74), 9) for z in (1, -1)], 0); near = 1 - ss(eye, 1.0, 2.0); length *= 1 - .5 * near; nose = noseat(fp); length *= .55 + .45 * ss(nose, .5, 5.); keep = (eye > 1.0) & (nose > .45)
fdir = nrm(flow * .92 + fn * loft[:, None]); fp, fn, fdir, length = fp[keep], fn[keep], fdir[keep], length[keep].astype(np.float32)
# Real fur gathers into tufts: the tips of neighbours lean together, and every tuft has its own shade and its own way of falling
def gather(every): lead = rng.choice(len(fp), len(fp) // every, replace=False); _, n = cKDTree(np.concatenate([fp[lead], fn[lead] * .03], 1)).query(np.concatenate([fp, fn * .03], 1)); return fp[lead][n], rng.uniform(-1, 1, len(lead))[n]
(small_, r1), (big_, r2) = gather(14), gather(70); trunk = (fp[:, 1] > .40) & (region(fp)["head"] < .5); lock = np.where(trunk[:, None], .45 * small_ + .55 * big_, small_) - fp; lock -= (lock * fn).sum(1, keepdims=True) * fn; tone1 = np.where(trunk, .35 * r1 + .65 * r2, .6 * r1)

UP = .115
def lift(p): q = np.array(p, np.float32); q[..., 1] += UP * ss(q[..., 1], .08, .62); return q
def pack(p, n):
    m, w = coat(p, n); bi, bw = weights(p); return bi, np.round(bw * 255).astype(np.uint8), np.stack([m, w, ao(p, n), rng.random(len(p))], -1).clip(0, 1)
bi, bw, ma = pack(vert, nor); fbi, fbw, fma = pack(fp, fn)
out, info = bytearray(), {"bones": BONES, "rest": [[*map(float, lift(a)), *map(float, lift(b))] for a, b in J.values()], "eyes": [*map(float, lift(EY)), ER], "up": UP, "hs": HS, "mz": MZ, "dr": DR, "parts": {}}
def add(name, a):
    global out
    while len(out) % 4: out += b"\0"
    info["parts"][name] = [len(out), int(a.size), a.dtype.name, int(a.shape[1]) if a.ndim > 1 else 1]; out += a.tobytes()
q16 = lambda p: np.round(p * 13500).astype(np.int16); pad = lambda a: np.concatenate([a, np.zeros((len(a), 1), a.dtype)], 1); n8 = lambda v: pad(np.round(v * 127).astype(np.int8))
add("pos", pad(q16(lift(vert)))); add("nor", n8(nor)); add("bi", bi); add("bw", bw); add("ma", np.round(ma * 255).astype(np.uint8)); add("ix", face.astype(np.uint32).reshape(-1))
fpp = pad(q16(lift(fp))); fpp[:, 3] = np.round(length * 13500); add("fpos", fpp); add("fnor", n8(fn)); add("fdir", n8(fdir)); add("flock", np.round(np.concatenate([np.clip(lock / .05, -1, 1), tone1[:, None]], 1) * 127).astype(np.int8)); add("fbi", fbi); add("fbw", fbw); add("fma", np.round(fma * 255).astype(np.uint8))
import os, sys; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from pack_leopard import pack; pack(bytes(out), info); vl = lift(vert); top = vl[(vl[:, 0] > .1) & (vl[:, 0] < .3), 1].max(); bodyl = vl[:, 0].max() - J["pelvis"][1][0] + .10; taill = sum(np.linalg.norm(T[i + 1] - T[i]) for i in range(7)); print(f"body / shoulder {bodyl / top:.2f}  tail / body {taill / bodyl:.2f}"); assert np.all(vert.min(0) > lo + res) and np.all(vert.max(0) < hi - res), "the body runs out of the sculpting space"; assert np.abs(lift(vert)).max() * 13500 < 32767, "too long to store"; print(len(vert), "vertices", len(face), "faces", len(fp), "hairs", round(len(out) / 1e6, 2), "MB")
