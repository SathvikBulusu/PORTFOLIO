/* Musu, the 3D snow leopard: loads the sculpt, moves the skeleton, draws coat and eyes.
   Poses are plain numbers, so any pose can blend into any other. */
import info from "./leopard.json";
import * as THREE from "three";
const { Vector3: V3, Quaternion: Q, Matrix4: M4 } = THREE;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
const Z = new V3(0, 0, 1), Y = new V3(0, 1, 0), X = new V3(1, 0, 0), TOUCH = 8;

/* root: middle of the back. Angles are turns away from standing, in radians.
   h/f = hind and front paws [x, y, foot angle]; s = shoulder blades [swing, rise];
   tail = lift of each joint, curl = sideways turn of each joint */
export const GROW = 1.12; /* how big Musu stands in the world */
const HX = -0.095, RX = -0.076, UP = 0.115; /* the body is longer, and taller, than when the poses were first set */
const base = { x: -0.42 + RX, y: 0.768 + UP, pelvis: 0, spine: 0, chest: 0, neck: -0.1, head: 0, hL: [-0.66 + HX, 0.055, 0], hR: [-0.56 + HX, 0.055, 0], fL: [0.275, 0.055, 0], fR: [0.33, 0.055, 0], sL: [0, 0], sR: [0, 0], tail: [0, 0, 0, 0, 0, 0, 0], curl: [0, 0, 0, 0, 0, 0, 0], wag: 1, sway: 0, roll: 0, twist: 0, air: 0 };
const P = o => { const p = { ...base, ...o }; if ('x' in o) p.x += RX; for (const k of ['hL', 'hR']) if (o[k]) p[k] = [o[k][0] + HX, o[k][1], o[k][2]]; return p; };
export const POSES = {
  stand: base,
  sit: P({ x: -0.40, y: 0.44, pelvis: 0.78, spine: 0.70, chest: 0.52, neck: 0.10, hL: [-0.24, 0.05, 1.12], hR: [-0.21, 0.05, 1.12], fL: [0.165, 0.055, 0], fR: [0.215, 0.055, 0], tail: [-0.10, -0.72, -0.90, -0.56, -0.10, 0.30, 0.45], curl: [0.1, 0.25, 0.35, 0.40, 0.40, 0.35, 0.3], wag: 0.45 }),
  /* Sitting with the tail brought round the paws */
  wrap: P({ x: -0.40, y: 0.44, pelvis: 0.78, spine: 0.70, chest: 0.52, neck: 0.10, hL: [-0.24, 0.05, 1.12], hR: [-0.21, 0.05, 1.12], fL: [0.165, 0.055, 0], fR: [0.215, 0.055, 0], tail: [-0.10, -0.72, -0.90, -0.56, -0.10, 0.02, 0.10], curl: [-0.60, -1.10, -0.80, -0.25, -0.10, -0.15, -0.30], wag: 0.22 }),
  drink: P({ x: -0.44, y: 0.745, pelvis: -0.12, spine: -0.33, chest: -0.42, neck: -1.38, head: -0.92, hL: [-0.72, 0.055, 0.05], hR: [-0.60, 0.055, 0.05], fL: [0.31, 0.055, 0.30], fR: [0.23, 0.055, 0.22], sL: [0.10, 0.045], sR: [0.02, 0.05], tail: [0.1, 0.05, 0, 0, 0, 0, 0], wag: 1.3 }),
  lie: P({ x: -0.40, y: 0.285, pelvis: 0.12, spine: 0.10, chest: 0.20, neck: 0.10, head: -0.06, hL: [-0.34, 0.05, 1.12], hR: [-0.30, 0.05, 1.12], fL: [0.60, 0.05, 1.30], fR: [0.52, 0.05, 1.30], tail: [-0.20, -0.78, -0.92, -0.56, -0.10, 0.1, 0.2], curl: [-0.15, -0.35, -0.40, -0.35, -0.30, -0.35, -0.4], wag: 0.4 }),
  /* The leap, in five beats */
  crouch: P({ x: -0.47, y: 0.545, pelvis: -0.16, spine: -0.04, chest: 0.06, neck: -0.42, head: 0.04, hL: [-0.60, 0.055, 0.25], hR: [-0.52, 0.055, 0.25], fL: [0.30, 0.055, 0.1], fR: [0.24, 0.055, 0.1], sL: [0.05, 0.07], sR: [0, 0.07], tail: [-0.15, -0.35, -0.35, -0.15, 0, 0, 0.1] }),
  push: P({ x: -0.30, y: 0.90, pelvis: 0.42, spine: 0.40, chest: 0.34, neck: -0.12, head: 0.12, hL: [-0.92, 0.06, -0.85], hR: [-0.84, 0.06, -0.85], fL: [0.52, 0.62, -1.0], fR: [0.44, 0.56, -1.1], sL: [0.25, 0], sR: [0.2, 0], tail: [-0.45, -0.65, -0.65, -0.35, -0.05, 0.05, 0.1], air: 0.3 }),
  fly: P({ x: -0.40, y: 0.86, pelvis: 0.12, spine: 0.08, chest: 0.10, neck: -0.42, head: -0.02, hL: [-1.16, 0.37, -1.05], hR: [-1.06, 0.31, -1.05], fL: [0.78, 0.62, 0.55], fR: [0.72, 0.55, 0.50], sL: [0.38, 0], sR: [0.34, 0], tail: [-0.75, -1.0, -1.0, -0.62, -0.12, 0.05, 0.25], air: 1 }),
  reach: P({ x: -0.38, y: 0.92, pelvis: -0.42, spine: -0.38, chest: -0.30, neck: -0.05, head: -0.10, hL: [-0.50, 0.50, -0.5], hR: [-0.42, 0.46, -0.5], fL: [0.62, 0.10, 0.35], fR: [0.54, 0.16, 0.30], sL: [0.25, 0], sR: [0.2, 0], tail: [-1.25, -1.5, -1.45, -1.0, -0.4, -0.1, 0.1], air: 0.7 }),
  land: P({ x: -0.40, y: 0.61, pelvis: -0.06, spine: -0.12, chest: -0.12, neck: -0.30, head: 0.0, hL: [-0.44, 0.055, 0.15], hR: [-0.34, 0.055, 0.15], fL: [0.30, 0.055, 0.2], fR: [0.38, 0.055, 0.2], sL: [-0.05, 0.08], sR: [0.02, 0.08], tail: [-0.6, -0.8, -0.8, -0.5, -0.1, 0.05, 0.2] }),
};
export const mixPose = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k], t); return o; };
/* Change pose the way a cat does: the body flows, the paws lift and step one at a time */
export function stepMix(a, b, t) {
  const o = mixPose(a, b, ramp(t, 0, 1));
  [["fL", 0], ["hR", 0.18], ["fR", 0.34], ["hL", 0.5]].forEach(([k, d]) => { const q = ramp(t, d, d + 0.5), far = Math.hypot(b[k][0] - a[k][0], b[k][1] - a[k][1]); o[k] = a[k].map((v, i) => lerp(v, b[k][i], q)); o[k][1] += Math.sin(q * Math.PI) * Math.min(0.09, far * 0.6); });
  return o;
}
/* One stride. ph counts strides, run 0..1 goes from a walk to a trot, rest 0..1 lets a lifted paw come down.
   Walk: hind, front, other hind, other front. The hind paw lands where the front paw was. */
export const strideOf = run => lerp(1.30, 1.90, run);
const CXH = -0.62 + HX, CXF = 0.30;
export function walkPose(ph, run = 0, rest = 0) {
  const o = mixPose(base, base, 0), S = strideOf(run), duty = lerp(0.66, 0.47, run), r = S * duty / 2, lead = lerp(0.246, 0.46, run), at = {};
  [["hL", 0], ["fL", lead], ["hR", 0.5], ["fR", lead + 0.5]].forEach(([k, off]) => {
    const f = ((ph + off) % 1 + 1) % 1, st = f < duty, q = st ? f / duty : (f - duty) / (1 - duty), front = k[0] === "f", cx = front ? CXF : CXH;
    let x, y, a;
    if (st) { x = r * (1 - 2 * q); y = 0.055 + 0.045 * ramp(q, 0.74, 1); a = -0.70 * ramp(q, 0.62, 1); }
    else { /* The swing leaves and lands at the speed of the ground, so there is no snap */
      const m = -2 * r / duty * (1 - duty), q2 = q * q, q3 = q2 * q; x = (2 * q3 - 3 * q2 + 1) * -r + (q3 - 2 * q2 + q) * m + (-2 * q3 + 3 * q2) * r + (q3 - q2) * m;
      const up = Math.sin(Math.PI * Math.pow(q, 0.85)); y = 0.055 + 0.045 * (1 - ramp(q, 0, 0.5)) + up * (front ? 0.085 : 0.095) * lerp(1, 1.5, run); a = lerp(-0.70, 0, ramp(q, 0.1, 0.9)) - Math.sin(Math.PI * q) * (front ? 0.85 : 0.40) + 0.16 * Math.sin(Math.PI * ramp(q, 0.6, 1));
    }
    y = lerp(y, 0.055, rest); a *= 1 - rest; o[k] = [cx + x, y, a]; at[k] = { x: x / r, load: st ? Math.sin(Math.PI * q) : -0.35 * Math.sin(Math.PI * q) };
  });
  const c1 = (at.hL.x - at.hR.x) / 2, c2 = (at.fL.x - at.fR.x) / 2, two = Math.cos(ph * Math.PI * 4 - 0.6), live = 1 - rest * 0.55;
  for (const s of "LR") o["s" + s] = [at["f" + s].x * 0.15, at["f" + s].load * 0.024 * live + 0.004];
  o.y = UP + lerp(0.760, 0.758, run) + two * lerp(0.007, 0.018, run) * live; o.pelvis = -0.02 + 0.022 * Math.sin(ph * Math.PI * 4) * live; o.spine = -0.015 + two * 0.014 * live; o.chest = -0.035 - Math.sin(ph * Math.PI * 4 + 0.8) * 0.020 * live;
  o.neck = -0.19 + two * 0.018 * live; o.head = -0.05; o.sway = c1 * 0.085; o.twist = c2 * 0.075; o.roll = (at.hR.load - at.hL.load) * 0.045 * live;
  o.tail = [0.05, 0.02, -0.02, -0.06, -0.06, 0, 0.1]; o.wag = 1.1; return o;
}
/* The leap. t: 0 gather, 0.22 off the ground, 0.82 front paws down, 1 up and moving */
export const LEAP = [0.22, 0.82];
export function leapPose(t, from, to) {
  const K = [[0, from], [0.13, POSES.crouch], [0.235, POSES.push], [0.42, POSES.fly], [0.60, POSES.fly], [0.80, POSES.reach], [0.90, POSES.land], [1, to]]; let i = 0; while (i < K.length - 2 && t > K[i + 1][0]) i++;
  return mixPose(K[i][1], K[i + 1][1], ramp(t, K[i][0], K[i + 1][0]));
}

const SKIN = (n, up) => `uniform mat4 bones[${n}];attribute vec4 bi;attribute vec4 bw;
uniform float breath;vec3 lungs(vec3 p,vec3 n){p.y-=${up.toFixed(3)};float m=smoothstep(-.42,-.05,p.x)*(1.-smoothstep(.22,.46,p.x))*smoothstep(.40,.58,p.y)*(1.-smoothstep(.86,.95,p.y));return n*breath*m*(.6+.8*abs(n.z)+.5*max(-n.y,0.));}
mat4 skin(){return (bones[int(bi.x+.5)]*bw.x+bones[int(bi.y+.5)]*bw.y+bones[int(bi.z+.5)]*bw.z+bones[int(bi.w+.5)]*bw.w)*(1./dot(bw,vec4(1.)));}`;
const LIGHT = `uniform vec3 pale,warm,ink,key,sky,rim,keyDir,fogC;uniform vec2 fog;
uniform vec3 smoke;vec3 coat(vec4 ma){vec3 c=mix(pale,warm,smoothstep(0.,.55,ma.y));c=mix(c,smoke,smoothstep(.5,1.,ma.y));return mix(c,ink,smoothstep(.10,.80,ma.x));}
vec3 lit(vec3 c,vec3 n,vec3 v,float ao,float tip){float d=dot(n,normalize(keyDir));float w=smoothstep(-.35,1.,d);float r=pow(1.-clamp(dot(n,v),0.,1.),3.)*smoothstep(-.3,.6,n.y+.35*d);
return c*(sky*(.45+.55*(n.y*.5+.5))*mix(.30,1.,ao)+key*w*mix(.45,1.,ao))*mix(.58,1.10,tip*(2.-tip))+rim*r*ao*.7;}`;

/* The files are gzip, with the numbers stored byte by byte in columns (tools/pack_leopard.py). A phone never asks for the hairs it will not draw */
export const PHONE = 0.42;
const grab = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${r.status} ${url}`); if (window.DecompressionStream) return new Uint8Array(await new Response(r.body.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()); const { gunzipSync } = await import("three/examples/jsm/libs/fflate.module.js"); return gunzipSync(new Uint8Array(await r.arrayBuffer())); };
export async function loadLeopard({ hairs = 1 } = {}) {
  const [body, furA, furB] = await Promise.all([grab(new URL("./body.bin", import.meta.url)), grab(new URL("./fur.bin", import.meta.url)), hairs > PHONE ? grab(new URL("./fur-more.bin", import.meta.url)) : null]);
  const TY = { int16: Int16Array, int8: Int8Array, uint8: Uint8Array, uint32: Uint32Array }, get = n => { const [, t, cols] = info.parts[n], from = [[body, "body"], [furA, "fur"], [furB, "more"]].filter(([b, k]) => b && info.packs[k][n]).map(([b, k]) => [b, ...info.packs[k][n]]), T = TY[t], w = cols * T.BYTES_PER_ELEMENT, out = new Uint8Array(from.reduce((v, q) => v + q[2], 0) * w); let at = 0; for (const [b, o, rows] of from) { for (let j = 0; j < w; j++) for (let i = 0, p = o + j * rows, q = at * w + j; i < rows; i++, q += w) out[q] = b[p + i]; at += rows; } return new T(out.buffer); };
  const hd = (x, y, z) => new V3(0.56 + ((x < 0.74 ? x : 0.74 + (x - 0.74) * info.mz) - 0.56) * info.hs, 1 + info.up + (y - info.dr * ramp(x, 0.725, 0.83) - 1) * info.hs, z * info.hs), N = info.bones.length, id = Object.fromEntries(info.bones.map((b, i) => [b, i])), rest = info.rest.map(r => [new V3(r[0], r[1], r[2]), new V3(r[3], r[4], r[5])]), len = rest.map(([a, b]) => a.distanceTo(b)), dir = rest.map(([a, b]) => b.clone().sub(a).normalize());
  const mats = Array.from({ length: N }, () => new M4()), C = (r, g, b) => ({ value: new THREE.Color(r, g, b) }), uni = {
    bones: { value: mats }, pale: C(0.90, 0.895, 0.88), warm: C(0.70, 0.705, 0.715), smoke: C(0.44, 0.45, 0.47), ink: C(0.030, 0.027, 0.027),
    key: C(0.85, 0.82, 0.76), sky: C(0.50, 0.54, 0.60), rim: C(0.28, 0.30, 0.33), keyDir: { value: new V3(0.35, 0.85, 0.55) }, fogC: C(1, 1, 1), fog: { value: new THREE.Vector2(50, 90) },
    form: { value: 1 }, dust: C(0.02, 0.02, 0.03), time: { value: 0 }, hot: { value: 0 }, keep: { value: 1 }, breath: { value: 0 }, drift: { value: Array.from({ length: N }, () => new V3()) }, fluff: { value: 1 }, px: { value: 1 }, wind: { value: new V3() },
    touch: { value: Array.from({ length: TOUCH }, () => new THREE.Vector4(0, -99, 0, 0)) }, push: { value: Array.from({ length: TOUCH }, () => new V3()) },
  };

  /* Skin */
  const g = new THREE.BufferGeometry(), at = (geo, name, key, size, norm, inst) => geo.setAttribute(name, inst ? new THREE.InstancedBufferAttribute(get(key), size, norm) : new THREE.BufferAttribute(get(key), size, norm));
  at(g, "position", "pos", 4, false); at(g, "normal", "nor", 4, true); at(g, "bi", "bi", 4, false); at(g, "bw", "bw", 4, true); at(g, "ma", "ma", 4, true); g.setIndex(new THREE.BufferAttribute(get("ix"), 1));
  const skin = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: `${SKIN(N, info.up)}attribute vec4 ma;varying vec4 vm;varying vec3 vn,vw,vo;void main(){vo=position/13500.;mat4 s=skin();vec4 w=modelMatrix*(s*vec4(vo+lungs(vo,normal),1.));vn=normalize(mat3(modelMatrix)*(mat3(s)*normal));vw=w.xyz;vm=ma;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `#define HS ${info.hs.toFixed(4)}
#define MZ ${info.mz.toFixed(4)}
#define UP ${info.up.toFixed(4)}
#define DR ${info.dr.toFixed(4)}
${LIGHT}uniform float form;varying vec4 vm;varying vec3 vn,vw,vo;void main(){if(vm.w>form*1.6-.55)discard;vec3 v=normalize(cameraPosition-vw),n=normalize(vn);
 vec3 h=(vo-vec3(.56,1.+UP,0.))/HS+vec3(.56,1.,0.);h.x=h.x<.74?h.x:.74+(h.x-.74)/MZ;h.y+=DR*smoothstep(.725,.83,h.x);float k=clamp((h.y-.9710)/.0330,0.,1.),nw=.0048+.0235*pow(k,.80),ne=max(max((abs(h.z)-nw)/.006,(h.y-1.0090+7.*h.z*h.z)/.005),(.9710-h.y)/.004),nose=(1.-smoothstep(.2,1.1,ne))*step(.830,h.x);vec2 hq=vec2(abs(h.z),h.y)-vec2(.0180,.9920);hq=vec2(hq.x*.86+hq.y*.5,hq.y*.86-hq.x*.5);float hole=1.-smoothstep(.0034,.0066,length(hq*vec2(.62,1.25)));hole=max(hole,(1.-smoothstep(.0006,.0018,abs(h.z)))*step(h.y,.992));float peb=.5+.5*sin(h.z*2300.+sin(h.y*1700.)*1.6)*sin(h.y*2500.+sin(h.z*1500.)*1.6);
 vec3 c=mix(coat(vm)*.72,mix(mix(mix(vec3(.118,.064,.062),vec3(.030,.025,.026),clamp(smoothstep(.008,.026,abs(h.z))+smoothstep(.994,1.008,h.y)*.75,0.,1.)),vec3(.016,.014,.014),smoothstep(-1.3,.1,ne)),vec3(.006),hole*.95)*(.72+.5*peb),nose);c=lit(c,n,v,vm.z,.5);c+=nose*(1.-hole)*key*pow(max(dot(reflect(-normalize(keyDir),n),v),0.),18.)*(.10+.22*peb);gl_FragColor=vec4(mix(c,fogC,smoothstep(fog.x,fog.y,length(cameraPosition-vw))),0.);
#include <colorspace_fragment>
}` }));

  /* Coat: every hair is a tiny curved blade that wind and a hand can bend */
  const f = new THREE.InstancedBufferGeometry(); { const p = [], ix = [], n = hairs < 1 ? 1 : 3; for (let b = 0; b < n; b++) { const o = b * 7; p.push(-1, 0, b, 1, 0, b, -0.86, 0.34, b, 0.86, 0.34, b, -0.52, 0.70, b, 0.52, 0.70, b, 0, 1, b); ix.push(o, o + 1, o + 2, o + 2, o + 1, o + 3, o + 2, o + 3, o + 4, o + 4, o + 3, o + 5, o + 4, o + 5, o + 6); } f.setAttribute("position", new THREE.BufferAttribute(new Float32Array(p), 3)); f.setIndex(ix); }
  at(f, "root", "fpos", 4, false, 1); at(f, "nor", "fnor", 4, true, 1); at(f, "lay", "fdir", 4, true, 1); at(f, "bi", "fbi", 4, false, 1); at(f, "bw", "fbw", 4, true, 1); at(f, "ma", "fma", 4, true, 1); at(f, "lock", "flock", 4, true, 1);
  const total = info.parts.fpos[0] / 4; f.instanceCount = Math.floor(total * hairs);
  const home = new THREE.InstancedBufferAttribute(new Float32Array(f.attributes.root.count * 3), 3); f.setAttribute("home", home);
  const fur = new THREE.Mesh(f, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: uni, vertexShader: `${SKIN(N, info.up)}${LIGHT}attribute vec4 root,nor,lay,ma,lock;attribute vec3 home;uniform float form,time,fluff,px,hot,keep;uniform vec3 dust,wind,drift[${N}];uniform vec4 touch[${TOUCH}];uniform vec3 push[${TOUCH}];varying vec3 vc;
void main(){mat4 s=skin();vec3 r=root.xyz/13500.;r+=lungs(r,nor.xyz);float live=1.-smoothstep(keep-.10,keep,float(gl_InstanceID)/${total}.);float tw=position.z,r1=fract(ma.w*51.3+root.x*.0137),r2=fract(ma.w*23.9+root.z*.0191);float L=root.w/13500.*fluff*(.55+.45*live)*(1.-min(tw,1.)*(.10+.38*r1));vec4 w=modelMatrix*(s*vec4(r,1.));mat3 m=mat3(modelMatrix)*mat3(s);vec3 n=normalize(m*nor.xyz),d=normalize(m*lay.xyz);{vec3 sd=normalize(cross(n,d));d=normalize(d+(sd*lock.w*.42+n*lock.w*.16)*smoothstep(.016,.05,L));w.xyz+=tw*(sd*(r1-.5)+d*(r2-.5))*.0085*smoothstep(.006,.03,L);d=normalize(d+tw*sd*(r2-.5)*.42+tw*n*(r1-.4)*.25);}
 float h=position.y,soft=smoothstep(.006,.034,L);
 vec3 b=vec3(0.);float hit=0.;if(hot>.5)for(int i=0;i<${TOUCH};i++){vec3 q=w.xyz-touch[i].xyz;float k=exp(-dot(q,q)*95.);b+=push[i]*k;hit+=abs(touch[i].w)*k;}
 vec3 dr=(drift[int(bi.x+.5)]*bw.x+drift[int(bi.y+.5)]*bw.y+drift[int(bi.z+.5)]*bw.z+drift[int(bi.w+.5)]*bw.w)/dot(bw,vec4(1.));float g=sin(time*.9-w.x*1.7+w.y*.8)*.5+sin(time*.53+w.z*2.1+w.x*.6)*.5;b+=(wind*(.75+.35*g)-dr)*(.25+.75*soft);
 vec3 d2=d+b*mix(.6,1.25,soft);d2+=n*(max(0.,.16-dot(d2,n))-.34*min(hit,1.));d2=normalize(d2);d=normalize(mix(d,d2,.35+.65*h));
 vec3 p=w.xyz+d*L*h+n*L*.12*sin(h*3.1416)+vec3(0,-1,0)*L*.26*h*h+m*lock.xyz*.05*(.72*h*h)*smoothstep(.010,.030,L)*(1.-.8*min(hit,1.));
 vec3 v=normalize(cameraPosition-p),side=normalize(cross(d,v));float wd=live*pow(1./keep,.55)*mix(.00050,.00135,clamp((L-.006)/.045,0.,1.))*${hairs < 1 ? "1.9" : "1."};vec3 q=p+side*position.x*wd;
 float e=smoothstep(0.,1.,clamp(form*1.7-ma.w*.7,0.,1.));
 if(e<1.){float a=sin(e*3.1416);vec3 c=mix(home+(modelMatrix*vec4(0.,0.,0.,1.)).xyz,w.xyz,e)+vec3(sin(ma.w*91.+e*4.),cos(ma.w*57.+e*3.)*.6+.25,sin(ma.w*33.))*a*.34;vec3 rt=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),up=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]));
  vec3 dt=c+(rt*position.x*1.25*step(.25,h)+up*(h*2.-1.))*(1.-tw)*.0040*px*mix(step(.86,fract(ma.w*7.31+root.x*.013)),1.,smoothstep(.30,.75,e));q=mix(dt,q,smoothstep(.82,1.,e));}
 float rnd=fract(ma.w*37.7+root.y*.0171);vec3 cc=coat(vec4(clamp(ma.x+(rnd-.5)*.22*step(.08,ma.x)*step(ma.x,.95),0.,1.),ma.yzw));cc=mix(cc,pale*.55,h*h*.10)*(.90+.18*rnd)*(1.+.15*lock.w*smoothstep(.012,.04,L));
 vec3 nn=normalize(n+d*.28);vec3 col=lit(cc,nn,v,ma.z,h);vec3 hv=normalize(normalize(keyDir)+v);float th=dot(d,hv);col+=key*pow(max(1.-th*th,0.),22.)*.085*ma.z*h*smoothstep(-.1,.6,dot(n,normalize(keyDir)))*(1.-.5*ma.x);
 vc=mix(dust,col,smoothstep(.35,.95,e));vc=mix(vc,fogC,smoothstep(fog.x,fog.y,length(cameraPosition-q)));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader: `varying vec3 vc;void main(){gl_FragColor=vec4(vc,0.);/* alpha 0 says: this is Musu, leave its light alone */
#include <colorspace_fragment>
}` }));
  skin.frustumCulled = fur.frustumCulled = false;

  /* Eyes: a wet lens over an iris that sits behind it, inside an almond of lids */
  const face = new THREE.Group(); face.matrixAutoUpdate = false; const [ex, ey, ez, er] = info.eyes, eyes = [], look = { pupil: { value: 0.26 }, lid: { value: 0 }, gaze: { value: new V3(1, 0, 0) }, glow: { value: 0 }, skyA: C(0.5, 0.6, 0.7), skyB: C(0.8, 0.8, 0.8), key: uni.key, sky: uni.sky, keyDir: uni.keyDir, pale: uni.pale };
  for (const z of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(er, 48, 36), new THREE.ShaderMaterial({ uniforms: { ...look, z: { value: z } }, vertexShader: "varying vec3 n,v,wn,wv;void main(){n=normal;vec4 w=modelMatrix*vec4(position,1.);mat3 m=mat3(modelMatrix);wn=normalize(m*normal);wv=normalize(cameraPosition-w.xyz);v=normalize(transpose(m)*wv);gl_Position=projectionMatrix*viewMatrix*w;}",
    fragmentShader: `uniform vec3 gaze,skyA,skyB,key,sky,keyDir,pale;uniform float z,pupil,lid,glow;varying vec3 n,v,wn,wv;
float hs(float x){return fract(sin(x*127.1)*43758.5);}float ns(float x){float i=floor(x),f=fract(x);return mix(hs(i),hs(i+1.),f*f*(3.-2.*f));}
void main(){vec3 N=normalize(n),V=normalize(v),A=normalize(vec3(.965,.05,.255*z)),S=normalize(cross(A,vec3(0.,1.,0.))*-z),U=cross(S,A);if(U.y<0.)U=-U;float a0=dot(N,S),b0=dot(N,U),a=a0*.9763-b0*.2164,b=b0*.9763+a0*.2164;
 float w=max(1.-a*a/.94,0.),up=min(.60*pow(w,.82),.255-.15*a),lo=-.60*pow(w,.80);/* an almond with two sharp corners, the inner one low; the brow cuts the top flat: the look of a hunter */up=mix(up,lo+.03,lid);
 vec3 G=normalize(normalize(mix(A,gaze,.86))+vec3(0.,0.,.27*z)),T=refract(-V,N,.75);float t=(.60-dot(N,G))/min(dot(T,G),-.12);vec3 q=N+T*t;q-=G*dot(q,G);float r=length(q)/.80;vec3 e1=normalize(cross(G,vec3(0.,1.,0.)));float an=atan(q.y,dot(q,e1));
 /* a clear iris, pale green-grey: fine threads run out from a small round pupil to a thin dark ring. Edges are only as soft as one pixel, so it stays crisp at any size */
 float px=max(fwidth(r),.004),near=1.-smoothstep(.02,.07,px),fib=mix(.5,ns(an*19.+40.+r*1.5)*.40+ns(an*43.-r*4.+90.)*.34+ns(an*91.+r*7.)*.26,near),fr=smoothstep(pupil-px,pupil+px+.015,r),fold=smoothstep(.0,.07,abs(r-.52-.05*ns(an*9.)));
 vec3 c=mix(vec3(.315,.325,.235),vec3(.305,.355,.290),smoothstep(pupil+.02,pupil+.26,r));c=mix(c,vec3(.220,.272,.238),smoothstep(.50,.88,r));c*=.62+.66*fib;c*=mix(.86,1.,fold);c=mix(c,vec3(.020,.028,.028),smoothstep(.84,.95,r));c=mix(vec3(.003),c,fr);c=mix(c,vec3(.020,.018,.017),smoothstep(1.-px,1.03+px,r));
 float d=dot(normalize(wn),normalize(keyDir));float lt=.50+.65*smoothstep(-.4,.9,d)+.55*smoothstep(.1,.7,dot(normalize(q+1e-4),-normalize(U*.8+S*.2)))*r;vec3 kw=mix(key,vec3(dot(key,vec3(.3,.59,.11))),.72);/* the eye keeps its own cold colour in warm light */c*=(sky*1.0+kw*.74)*lt;c+=vec3(.30,.55,.34)*glow*(1.-smoothstep(pupil*.5,pupil*1.1,r))*.16;c+=vec3(.16,.24,.15)*glow*smoothstep(1.,.4,r)*fr;
 c*=mix(.16,1.,smoothstep(0.,.24,up-b));
 vec3 R=reflect(-normalize(wv),normalize(wn));float fz=.03+.34*pow(1.-max(dot(normalize(wn),normalize(wv)),0.),3.);vec3 env=mix(skyB*.55,skyA,smoothstep(-.05,.6,R.y))*smoothstep(-.35,.05,R.y+.06*sin(R.x*9.+R.z*7.));float shade=smoothstep(.02,.22,up-b);c+=env*fz*shade;{float cl=dot(normalize(wn),normalize(normalize(wv)+vec3(0.,.16,0.)+normalize(cross(normalize(wv),vec3(0.,1.,0.)))*.20));c+=(sky*1.7+kw*.8)*smoothstep(.9966,.9980,cl)*shade;}/* one clean light in the eye */float sp=max(dot(R,normalize(keyDir)),0.);c+=(key*(smoothstep(.978,.990,sp)*.9+pow(sp,14.)*.10))*shade;
 float wet=smoothstep(.09,.03,abs(b-lo-.05))*w;c+=env*wet*.35;
 float rim=max(b-up,lo-b);float hr=ns(a*46.+b*7.)*.5+ns(a*110.-b*9.)*.5;vec3 l=mix(vec3(.010,.009,.010),pale*vec3(.84,.80,.76)*(sky*.75+key*.55*smoothstep(-.3,.9,d))*(.50+.45*hr)*mix(.34,1.,smoothstep(-.60,.02,b))*mix(1.,.40,smoothstep(.45,.95,abs(a)))*mix(1.,.50,smoothstep(.10,.45,b)),max(smoothstep(.10,.26,b-up)*smoothstep(.2,.6,lid),max(smoothstep(.20,.42,lo-b)*.35,smoothstep(.50,.75,b-up)*.5)));l=mix(l,l*.42,smoothstep(.3,.9,lid));c=mix(c,l,smoothstep(-.025,.025,rim));gl_FragColor=vec4(c,0.);
#include <colorspace_fragment>
}` })); e.position.set(ex, ey, ez * z); face.add(e); eyes.push(e); }
  { const p = []; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const z of [1, -1]) for (let i = 0; i < 16; i++) { const a = hd(0.826 - r() * 0.034, 0.957 + (i % 4) * 0.0092, 0.064 * z), d = new V3(-0.06 - r() * 0.13, -0.05 + r() * 0.08, (0.13 + r() * 0.09) * z); for (let k = 0; k < 8; k++) for (const u of [k / 8, (k + 1) / 8]) p.push(a.x + d.x * u * u, a.y + d.y * u - u * u * 0.035, a.z + d.z * u * (1 - u * 0.15)); }
    const w = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: 0xf4f2ec, transparent: true, opacity: 0.42 })); face.add(w); face.userData.whiskers = w; }
  const tongue = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), new THREE.ShaderMaterial({ uniforms: { key: uni.key, sky: uni.sky, keyDir: uni.keyDir }, vertexShader: "varying vec3 n,v;void main(){vec4 w=modelMatrix*vec4(position,1.);n=normalize(mat3(modelMatrix)*normal);v=normalize(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}", fragmentShader: "uniform vec3 key,sky,keyDir;varying vec3 n,v;void main(){float d=max(dot(n,normalize(keyDir)),0.);vec3 c=vec3(.46,.17,.17)*(sky+key*(.25+.75*d))+key*pow(max(dot(reflect(-normalize(keyDir),n),v),0.),24.)*.35;gl_FragColor=vec4(c,1.);\n#include <colorspace_fragment>\n}" })); tongue.visible = false; tongue.frustumCulled = false;
  const group = new THREE.Group(); group.scale.setScalar(GROW); group.add(skin, fur, face, tongue);

  /* ── Skeleton ── */
  const q0 = new Q(), q1 = new Q(), t0 = new M4(), t1 = new M4(), v0 = new V3(), one = new V3(1, 1, 1);
  const put = (i, start, q, stretch = 1) => { mats[i].compose(start, q, one); if (stretch !== 1) { const s = t0.makeScale(1, 1, 1), d = dir[i], k = stretch - 1, e = s.elements; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) e[a * 4 + b] = (a === b ? 1 : 0) + k * d.getComponent(a) * d.getComponent(b); mats[i].multiply(s); } mats[i].multiply(t1.makeTranslation(-rest[i][0].x, -rest[i][0].y, -rest[i][0].z)); };
  const end = i => rest[i][1].clone().applyMatrix4(mats[i]);
  const tl = Array.from({ length: 7 }, () => ({ p: 0, y: 0 })); let fresh = true;
  let level = null;
  function pose(p, { yaw = 0, nod = 0, tilt = 0, t = 0, dt = 0, floor = 0, life = null } = {}) {
    const B = life || { ears: [[0, 0], [0, 0]], jaw: 0, breath: 0, shift: 0, flick: 0, shake: 0 }, shk = ph => B.shake * Math.sin(t * 27 - ph); uni.breath.value = B.breath * (1 - p.air);
    const br = B.breath * 0.22 * (1 - p.air), turn = (a, y, r = 0) => new Q().setFromAxisAngle(Y, y).multiply(new Q().setFromAxisAngle(X, r)).multiply(new Q().setFromAxisAngle(Z, a)), sw = p.sway, tw = p.twist;
    const root = new V3(p.x, p.y + br, B.shift * 0.5);
    put(id.pelvis, root, turn(p.pelvis, sw, p.roll + B.shift + shk(1.5))); put(id.spine, root, turn(p.spine + br, (sw - tw) * 0.25, p.roll * 0.3 + shk(1.0))); put(id.chest, end(id.spine), turn(p.chest + br, -tw, -p.roll * 0.6 - B.shift * 0.5 + shk(0.5)));
    /* The eyes need a still head: the neck takes out the bob of the walk */
    const nb = end(id.chest); if (level === null || fresh || !dt || Math.abs(nb.y - level) > 0.09) level = nb.y; else level += (nb.y - level) * (1 - Math.exp(-dt * 2.2)); const fix = clamp((level - nb.y) * 3.1, -0.16, 0.16) * (1 - p.air);
    put(id.neck, nb, turn(p.neck + nod * 0.45 + fix, yaw * 0.45 - tw * 0.4, shk(0.25) * 0.8)); put(id.head, end(id.neck), turn(p.head + nod, yaw, tilt + shk(0) * 1.3)); face.matrix.copy(mats[id.head]);
    for (const [k, z, e] of [["earL", 1, B.ears[0]], ["earR", -1, B.ears[1]]]) { const b = id[k], a = rest[b][0]; mats[b].copy(mats[id.head]).multiply(t0.makeTranslation(a.x, a.y, a.z)).multiply(t1.makeRotationFromQuaternion(q0.setFromAxisAngle(dir[b], e[0] * z).multiply(q1.setFromAxisAngle(X, e[1] * z)))).multiply(t0.makeTranslation(-a.x, -a.y, -a.z)); }
    { const b = id.jaw, a = rest[b][0]; mats[b].copy(mats[id.head]).multiply(t0.makeTranslation(a.x, a.y, a.z)).multiply(t1.makeRotationZ(-B.jaw)).multiply(t0.makeTranslation(-a.x, -a.y, -a.z)); }
    /* The tail follows the hips late, each joint later than the last */
    let a0 = rest[id.t0][0].clone().applyMatrix4(mats[id.pelvis]), ya = sw * 1.2, wantY = sw * 1.2, lagY = 0;
    for (let i = 0; i < 7; i++) {
      const w = p.wag * (0.4 + i * 0.22), py = p.tail[i] + Math.sin(t * 0.63 - i * 0.6) * 0.035 * w; wantY += p.curl[i] + Math.sin(t * 0.8 - i * 0.55) * 0.055 * w - sw * 0.34 + B.flick * Math.max(0, i - 3) * 0.16 + shk(2 + i * 0.4) * 0.35; const k = fresh || !dt ? 1 : 1 - Math.exp(-dt * (11 - i * 1.2)); tl[i].p += (py - tl[i].p) * k; tl[i].y += (wantY + lagY * 0.5 - tl[i].y) * k; lagY = tl[i].y - wantY; ya = tl[i].y;
      const b = id["t" + i], qq = turn(tl[i].p, ya), d = dir[b].clone().applyQuaternion(qq), low = floor + 0.088 - (i === 6 ? 0.02 : 0);
      if (p.air < 0.05 && a0.y + d.y * len[b] < low) { const dy = clamp((low - a0.y) / len[b], -0.98, 0.98), h = Math.hypot(d.x, d.z) || 1, m = Math.sqrt(1 - dy * dy) / h; d.set(d.x * m, dy, d.z * m); qq.setFromUnitVectors(v0.copy(dir[b]).applyAxisAngle(Y, ya), d).multiply(q1.setFromAxisAngle(Y, ya)); }
      put(b, a0, qq); a0 = end(b);
    }
    fresh = false;
    for (const s of "LR") {
      const top = rest[id["s" + s]][0].clone().applyMatrix4(mats[id.chest]); top.y += p["s" + s][1]; put(id["s" + s], top, turn(p.chest + p["s" + s][0], -tw));
      for (const k of "hf") {
        const b = i => id[k + s + i], foot = p[k + s], z = s === "L" ? 1 : -1, sitz = k === "h" ? ramp(foot[2], 0.4, 1) : 0, zf = rest[b(3)][0].z * lerp(k === "h" ? 0.80 : 0.90, 1.35, sitz), hip = k === "h" ? rest[b(0)][0].clone().applyMatrix4(mats[id.pelvis]) : end(id["s" + s]);
        const ank = new V3(foot[0], foot[1], zf), md = dir[b(2)].clone().applyAxisAngle(Z, foot[2]), hock = ank.clone().addScaledVector(md, -len[b(2)]), a = len[b(0)], c = len[b(1)], d3 = hock.clone().sub(hip), full = d3.length(), st = clamp(full / ((a + c) * 0.985), 1, 1.10), A = a * st, C = c * st, d = Math.min(full, (A + C) * 0.999);
        d3.normalize(); const pole = v0.set(k === "h" ? 1 : -1, k === "h" ? 0.25 : -0.05, z * (k === "h" ? 0.22 : 0.12)); pole.addScaledVector(d3, -pole.dot(d3)).normalize();
        const u = (A * A + d * d - C * C) / (2 * d), h = Math.sqrt(Math.max(0, A * A - u * u)), knee = hip.clone().addScaledVector(d3, u).addScaledVector(pole, h), hk = hip.clone().addScaledVector(d3, d), an = hk.clone().addScaledVector(md, len[b(2)]);
        put(b(0), hip, q0.setFromUnitVectors(dir[b(0)], knee.clone().sub(hip).normalize()), st); put(b(1), knee, q0.setFromUnitVectors(dir[b(1)], hk.clone().sub(knee).normalize()), st); put(b(2), hk, q0.setFromUnitVectors(dir[b(2)], md)); put(b(3), an, q1.setFromAxisAngle(Z, foot[2] < 0 ? foot[2] * 0.75 : p.air ? foot[2] * 0.6 * p.air : 0)); { /* broad paws spread as they take weight */ const ld = clamp((0.075 - foot[1]) / 0.02) * (1 - p.air), a = rest[b(3)][0]; mats[b(3)].multiply(t0.makeTranslation(a.x, a.y, a.z)).multiply(t1.makeScale(1 + 0.04 * ld, 1 - 0.07 * ld, 1 + 0.10 * ld)).multiply(t0.makeTranslation(-a.x, -a.y, -a.z)); }
      }
    }
    uni.time.value = t;
  }

  /* Fewer, thicker hairs when Musu is further away. Hairs shrink away one by one, so nothing pops */
  const density = (far, lean = 1) => { const k = lerp(1, 0.45, ramp(far, 2.4, 4.4)) * lean; uni.keep.value = k; f.instanceCount = Math.min(f.instanceCount0, Math.ceil(total * hairs * k / 4000) * 4000); }; f.instanceCount0 = Math.floor(total * hairs);
  /* The coat has weight: every part of it trails the bone underneath and catches up */
  const hair = Array.from({ length: N }, () => ({ p: new V3(), v: new V3() })), mid = rest.map(([a, b]) => a.clone().lerp(b, 0.6)), now = new V3(), pull = new V3(); let settled = false;
  function trail(dt) { const n = Math.max(1, Math.ceil(dt / 0.009)), h = dt / n; for (let i = 0; i < N; i++) { const o = hair[i]; now.copy(mid[i]).applyMatrix4(mats[i]).applyMatrix4(group.matrixWorld); if (!settled || !dt || now.distanceToSquared(o.p) > 1) { o.p.copy(now); o.v.set(0, 0, 0); } else for (let k = 0; k < n; k++) { pull.copy(now).sub(o.p).multiplyScalar(420).addScaledVector(o.v, -23); o.v.addScaledVector(pull, h); o.p.addScaledVector(o.v, h); } uni.drift.value[i].copy(now).sub(o.p).multiplyScalar(2.6).clampLength(0, 0.62); } settled = true; }

  /* ── A hand on the fur: where a line of sight meets the body, and what it leaves behind ── */
  const BODY = [["pelvis", 0.20], ["spine", 0.20], ["chest", 0.22], ["neck", 0.17], ["head", 0.115], ...[0, 1, 2, 3, 4, 5, 6].map(i => ["t" + i, 0.115]), ...["hL", "hR", "fL", "fR"].flatMap(k => [[k + 0, 0.12], [k + 1, 0.075], [k + 2, 0.06]])].map(([n, r]) => [id[n], r, n]);
  function hitTest(ray) {
    let best = null; const a = new V3(), b = new V3(), on = new V3(), seg = new V3();
    for (const [i, r, n] of BODY) { a.copy(rest[i][0]).applyMatrix4(mats[i]).applyMatrix4(group.matrixWorld); b.copy(rest[i][1]).applyMatrix4(mats[i]).applyMatrix4(group.matrixWorld); const d2 = ray.distanceSqToSegment(a, b, on, seg); if (d2 < r * r) { const near = on.distanceTo(ray.origin) - Math.sqrt(r * r - d2); if (!best || near < best.far) best = { far: near, part: n, point: ray.at(near, new V3()) }; } }
    return best;
  }
  const strokes = []; let lastP = null;
  function stroke(ray, dt) {
    const h = ray && hitTest(ray); let moved = 0; for (let i = strokes.length - 1; i >= 0; i--) if (strokes[i].age > 2.3) strokes.splice(i, 1);
    if (h) { if (lastP && h.point.distanceTo(lastP) < 0.5) { const v = h.point.clone().sub(lastP); moved = v.length(); if (moved > 0.035) { strokes.unshift({ at: h.point, v: v.normalize(), age: 0 }); strokes.length = Math.min(strokes.length, TOUCH); lastP = h.point; } } else lastP = h.point; } else lastP = null;
    for (let i = 0; i < TOUCH; i++) { const s = strokes[i]; if (!s) { uni.touch.value[i].w = 0; uni.push.value[i].set(0, 0, 0); continue; } s.age += dt; /* the parting stays for a moment, then slowly closes */ const k = 1 - ramp(s.age, 0.35, 2.2); uni.touch.value[i].set(s.at.x, s.at.y, s.at.z, k); uni.push.value[i].copy(s.v).multiplyScalar(k * 1.7); }
    uni.hot.value = strokes.some(s => s.age < 2.2) ? 1 : 0; return h ? { ...h, moved } : null;
  }
  return { group, uni, pose, home, eyes, look, fur, skin, face, mats, id, density, trail, tongue, stroke, hitTest, reset: () => { fresh = true; settled = false; }, mouth: () => hd(0.822, 0.942, 0).applyMatrix4(mats[id.jaw]), muzzle: () => hd(0.846, 0.962, 0).applyMatrix4(mats[id.head]), paw: k => rest[id[k + 3]][0].clone().applyMatrix4(mats[id[k + 3]]) };
}
