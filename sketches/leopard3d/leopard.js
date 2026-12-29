/* The 3D snow leopard: loads the sculpt, moves its skeleton, draws its coat.
   Poses are plain numbers, so any pose can blend into any other. */
import * as THREE from "three";
const { Vector3: V3, Quaternion: Q, Matrix4: M4 } = THREE;
export const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
export const lerp = (a, b, t) => a + (b - a) * t;
const Z = new V3(0, 0, 1), Y = new V3(0, 1, 0), X = new V3(1, 0, 0);

/* root: middle of the back. Angles are turns away from standing, in radians.
   h/f = hind and front paws: [x, y, foot angle] for left and right */
const stand = { x: -0.30, y: 0.76, pelvis: 0, spine: 0, chest: 0, neck: 0, head: 0, hL: [-0.50, 0.055, 0], hR: [-0.40, 0.055, 0.1], fL: [0.275, 0.055, 0], fR: [0.33, 0.055, 0.05], tail: [0, 0, 0, 0, 0, 0, 0], curl: 0, wag: 1, sway: 0, roll: 0, liftL: 0, liftR: 0 };
export const POSES = {
  stand,
  sit: { x: -0.33, y: 0.425, pelvis: 0.80, spine: 0.74, chest: 0.52, neck: 0.10, head: 0.0, hL: [-0.13, 0.05, 1.12], hR: [-0.10, 0.05, 1.12], fL: [0.165, 0.055, 0.0], fR: [0.215, 0.055, 0.0], tail: [-0.12, -0.72, -0.90, -0.56, -0.10, 0.42, 0.72], curl: 0.34, wag: 0.45, sway: 0, roll: 0, liftL: 0, liftR: 0 },
  drink: { x: -0.32, y: 0.685, pelvis: -0.12, spine: -0.38, chest: -0.42, neck: -1.38, head: -0.92, hL: [-0.56, 0.055, 0.05], hR: [-0.44, 0.055, 0.1], fL: [0.31, 0.055, 0.40], fR: [0.23, 0.055, 0.3], tail: [0.1, 0.05, 0, 0, 0, 0, 0], curl: 0, wag: 1.3, sway: 0, roll: 0, liftL: 0, liftR: 0 },
  lie: { x: -0.30, y: 0.285, pelvis: 0.12, spine: 0.10, chest: 0.20, neck: 0.12, head: -0.10, hL: [-0.22, 0.05, 1.12], hR: [-0.18, 0.05, 1.12], fL: [0.60, 0.05, 1.30], fR: [0.52, 0.05, 1.30], tail: [-0.20, -0.78, -0.92, -0.56, -0.10, 0.42, 0.72], curl: 0.30, wag: 0.4, sway: 0, roll: 0, liftL: 0, liftR: 0 },
};
export const mixPose = (a, b, t) => { const o = {}; for (const k in a) o[k] = Array.isArray(a[k]) ? a[k].map((v, i) => lerp(v, b[k][i], t)) : lerp(a[k], b[k] ?? 0, t); return o; };
export const STRIDE = 0.86;
/* The walk, laid over standing. d = distance walked, in leopard lengths */
export function walkPose(d) {
  const ph = d / STRIDE, o = mixPose(stand, stand, 0), duty = 0.64, reach = STRIDE * duty / 2;
  [["hL", 0, -0.47, 0.13], ["fL", 0.25, 0.30, 0.10], ["hR", 0.5, -0.47, 0.13], ["fR", 0.75, 0.30, 0.10]].forEach(([k, off, cx, up]) => {
    const f = ((ph + off) % 1 + 1) % 1, st = f < duty, q = st ? f / duty : (f - duty) / (1 - duty), front = k[0] === "f";
    const x = cx + (st ? reach * (1 - 2 * q) : lerp(-reach, reach, ramp(q, 0, 1))), sw = Math.sin(q * Math.PI);
    /* Heel rises before the paw leaves, the wrist folds as it swings */
    const foot = st ? -0.75 * ramp(q, 0.62, 1) * (front ? 0.8 : 1) + 0.22 * (1 - ramp(q, 0, 0.18)) : lerp(-0.75, 0.22, q) - sw * (front ? 0.95 : 0.35);
    o[k] = [x, 0.055 + (st ? 0.05 * ramp(q, 0.72, 1) : lerp(0.05, 0, q) + sw * up), foot]; if (front) o[k[1] === "L" ? "liftL" : "liftR"] = st ? Math.sin(q * Math.PI) : -0.4 * sw;
  });
  const s = Math.sin(ph * Math.PI * 4), c = Math.sin(ph * Math.PI * 2);
  o.y = 0.735 + s * 0.008; o.spine = -0.02 + s * 0.018; o.chest = -0.03 - s * 0.02; o.neck = -0.34 + s * 0.03; o.head = 0.02 - s * 0.02; o.pelvis = s * -0.02;
  o.sway = c * 0.07; o.roll = Math.cos(ph * Math.PI * 2) * 0.035; o.wag = 1.2; return o;
}

const SKIN = `uniform mat4 bones[28];attribute vec4 bi;attribute vec4 bw;
mat4 skin(){return (bones[int(bi.x+.5)]*bw.x+bones[int(bi.y+.5)]*bw.y+bones[int(bi.z+.5)]*bw.z+bones[int(bi.w+.5)]*bw.w)*(1./dot(bw,vec4(1.)));}`;
const LIGHT = `uniform vec3 pale,warm,ink,key,sky,rim,keyDir,fogC;uniform vec2 fog;
vec3 coat(vec4 ma){return mix(mix(pale,warm,ma.y*.62),ink,smoothstep(.12,.72,ma.x));}
vec3 lit(vec3 c,vec3 n,vec3 v,float ao,float tip){float d=dot(n,normalize(keyDir));float w=smoothstep(-.35,1.,d);float r=pow(1.-clamp(dot(n,v),0.,1.),3.)*smoothstep(-.3,.6,n.y+.35*d);
return c*(sky*(.45+.55*(n.y*.5+.5))*mix(.32,1.,ao)+key*w*mix(.5,1.,ao))*mix(.62,1.12,tip)+rim*r*ao*.7;}`;

export async function loadLeopard(base, { hairs = 1 } = {}) {
  const [info, buf] = await Promise.all([fetch(base + "leopard.json").then(r => r.json()), fetch(base + "leopard.bin").then(r => r.arrayBuffer())]);
  const TY = { int16: Int16Array, int8: Int8Array, uint8: Uint8Array, uint32: Uint32Array }, get = n => { const [o, c, t] = info.parts[n]; return new TY[t](buf, o, c); };
  const N = info.bones.length, id = Object.fromEntries(info.bones.map((b, i) => [b, i])), rest = info.rest.map(r => [new V3(r[0], r[1], r[2]), new V3(r[3], r[4], r[5])]), len = rest.map(([a, b]) => a.distanceTo(b)), dir = rest.map(([a, b]) => b.clone().sub(a).normalize());
  const mats = Array.from({ length: N }, () => new M4()), uni = {
    bones: { value: mats }, pale: { value: new THREE.Color(0.80, 0.785, 0.75) }, warm: { value: new THREE.Color(0.46, 0.44, 0.415) }, ink: { value: new THREE.Color(0.022, 0.021, 0.024) },
    key: { value: new THREE.Color(0.85, 0.82, 0.76) }, sky: { value: new THREE.Color(0.50, 0.54, 0.60) }, rim: { value: new THREE.Color(0.28, 0.30, 0.33) }, keyDir: { value: new V3(0.35, 0.85, 0.55) }, fogC: { value: new THREE.Color(1, 1, 1) }, fog: { value: new THREE.Vector2(50, 90) },
    form: { value: 1 }, dust: { value: new THREE.Color(0.02, 0.02, 0.03) }, time: { value: 0 }, fluff: { value: 1 }, wire: { value: 0 }, px: { value: 1 },
  };

  /* Skin */
  const g = new THREE.BufferGeometry(), at = (geo, name, key, size, norm, inst) => geo.setAttribute(name, inst ? new THREE.InstancedBufferAttribute(get(key), size, norm) : new THREE.BufferAttribute(get(key), size, norm));
  at(g, "position", "pos", 4, false); at(g, "normal", "nor", 4, true); at(g, "bi", "bi", 4, false); at(g, "bw", "bw", 4, true); at(g, "ma", "ma", 4, true); g.setIndex(new THREE.BufferAttribute(get("ix"), 1));
  const skin = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: uni, vertexShader: `${SKIN}attribute vec4 ma;varying vec4 vm;varying vec3 vn,vw;varying float vr;varying float vq;void main(){vec3 o=position/16000.;vq=length((o-vec3(.876,1.0,0.))/vec3(1.2,.95,1.15));mat4 s=skin();vec4 w=modelMatrix*(s*vec4(position/16000.,1.));vn=normalize(mat3(modelMatrix)*(mat3(s)*normal));vw=w.xyz;vm=ma;vr=position.y/16000.;gl_Position=projectionMatrix*viewMatrix*w;}`,
    fragmentShader: `${LIGHT}uniform float form;varying vec4 vm;varying vec3 vn,vw;varying float vr;varying float vq;void main(){if(vm.w>form*1.6-.55)discard;vec3 v=normalize(cameraPosition-vw);vec3 c=lit(mix(vec3(.20,.105,.095),coat(vm)*.8,smoothstep(.017,.024,vq)),normalize(vn),v,vm.z,.5);gl_FragColor=vec4(mix(c,fogC,smoothstep(fog.x,fog.y,length(cameraPosition-vw))),1.);
#include <colorspace_fragment>
}` }));

  /* Coat: every hair is a tiny curved blade */
  const f = new THREE.InstancedBufferGeometry(); f.setAttribute("position", new THREE.BufferAttribute(new Float32Array([-1, 0, 0, 1, 0, 0, -0.72, 0.5, 0, 0.72, 0.5, 0, 0, 1, 0]), 3)); f.setIndex([0, 1, 2, 2, 1, 3, 2, 3, 4]);
  at(f, "root", "fpos", 4, false, 1); at(f, "nor", "fnor", 4, true, 1); at(f, "lay", "fdir", 4, true, 1); at(f, "bi", "fbi", 4, false, 1); at(f, "bw", "fbw", 4, true, 1); at(f, "ma", "fma", 4, true, 1);
  const total = info.parts.fpos[1] / 4; f.instanceCount = Math.floor(total * hairs);
  const home = new THREE.InstancedBufferAttribute(new Float32Array(total * 3), 3); f.setAttribute("home", home);
  const fur = new THREE.Mesh(f, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: uni, vertexShader: `${SKIN}${LIGHT}attribute vec4 root,nor,lay,ma;attribute vec3 home;uniform float form,time,fluff,px;uniform vec3 dust;varying vec3 vc;
void main(){mat4 s=skin();vec3 r=root.xyz/16000.;float L=root.w/16000.*fluff;vec4 w=modelMatrix*(s*vec4(r,1.));mat3 m=mat3(modelMatrix)*mat3(s);vec3 n=normalize(m*nor.xyz),d=normalize(m*lay.xyz);
 float h=position.y;vec3 p=w.xyz+d*L*h+n*L*.12*sin(h*3.1416)+vec3(0,-1,0)*L*.16*h*h;p+=d*0.+vec3(sin(time*1.7+r.x*9.),0.,cos(time*1.3+r.y*8.))*L*.05*h;
 vec3 v=normalize(cameraPosition-p);vec3 side=normalize(cross(d,v));float wd=mix(.0015,.0040,clamp((L-.006)/.035,0.,1.))*(1.-h*.35)*${hairs < 1 ? "1.45" : "1."};vec3 q=p+side*position.x*wd;
 float e=smoothstep(0.,1.,clamp(form*1.7-ma.w*.7,0.,1.));
 if(e<1.){float a=sin(e*3.1416);vec3 c=mix(home+(modelMatrix*vec4(0.,0.,0.,1.)).xyz,w.xyz,e)+vec3(sin(ma.w*91.+e*4.),cos(ma.w*57.+e*3.)*.6+.25,sin(ma.w*33.))*a*.34;vec3 rt=normalize(vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0])),up=normalize(vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]));
  vec3 dt=c+(rt*position.x*1.25*step(.25,h)+up*(h*2.-1.))*.0040*px*mix(step(.80,fract(ma.w*7.31+root.x*.013)),1.,smoothstep(.30,.75,e));q=mix(dt,q,smoothstep(.82,1.,e));}
 vec3 col=lit(coat(ma),normalize(n+d*.25),v,ma.z,h);vec3 dk=dust;vc=mix(dk,col,smoothstep(.35,.95,e));vc=mix(vc,fogC,smoothstep(fog.x,fog.y,length(cameraPosition-q)));gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
    fragmentShader: `varying vec3 vc;void main(){gl_FragColor=vec4(vc,1.);
#include <colorspace_fragment>
}` }));
  skin.frustumCulled = fur.frustumCulled = false;

  /* Eyes and whiskers ride on the head */
  const face = new THREE.Group(); face.matrixAutoUpdate = false; const [ex, ey, ez, er] = info.eyes, eyes = [];
  for (const z of [1, -1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(er, 24, 18), new THREE.ShaderMaterial({ uniforms: { glow: { value: 1 }, side: { value: z }, look: { value: new V3(0.88, 0.0, 0.46 * z) }, iris: { value: new THREE.Color(0.36, 0.42, 0.30) }, lid: { value: 0 } }, vertexShader: "varying vec3 n;varying vec3 w;void main(){n=normal;w=normalize((modelMatrix*vec4(normal,0.)).xyz);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
    fragmentShader: "uniform vec3 look,iris;uniform float glow,lid,side;varying vec3 n,w;void main(){float d=acos(clamp(dot(normalize(n),normalize(look)),-1.,1.));vec3 c=mix(iris*1.25,iris*.55,smoothstep(.35,.95,d));c=mix(vec3(.006),c,smoothstep(.33,.39,d));c=mix(c,vec3(.008),smoothstep(.86,1.,d));c*=mix(.45,1.,smoothstep(.62,.15,n.y));float s=smoothstep(.965,.985,dot(normalize(n),normalize(vec3(.80,.30,.52*side))));c+=s*.9;if(n.y>.36+.34*n.z*side-lid*1.5||n.y<-.78)c=vec3(.012);gl_FragColor=vec4(c*glow,1.);\n#include <colorspace_fragment>\n}" })); e.position.set(ex, ey, ez * z); face.add(e); eyes.push(e); }
  { const p = []; let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647; for (const z of [1, -1]) for (let i = 0; i < 11; i++) { const a = new V3(0.845 - r() * 0.03, 0.962 + (i % 4) * 0.007, 0.062 * z), d = new V3(-0.05 - r() * 0.10, -0.03 + r() * 0.05, (0.11 + r() * 0.05) * z); for (let k = 0; k < 6; k++) for (const u of [k / 6, (k + 1) / 6]) p.push(a.x + d.x * u, a.y + d.y * u - u * u * 0.02, a.z + d.z * u * (1 - u * 0.15)); }
    const w = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute("position", new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: 0xf4f2ec, transparent: true, opacity: 0.75 })); face.add(w); face.userData.whiskers = w; }
  const group = new THREE.Group(); group.add(skin, fur, face);

  /* ── Skeleton ── */
  const q0 = new Q(), q1 = new Q(), t0 = new M4(), v0 = new V3(), one = new V3(1, 1, 1);
  const put = (i, start, q, stretch = 1) => { mats[i].compose(start, q, one); if (stretch !== 1) { const s = t0.makeScale(1, 1, 1), d = dir[i], k = stretch - 1, e = s.elements; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) e[a * 4 + b] = (a === b ? 1 : 0) + k * d.getComponent(a) * d.getComponent(b); mats[i].multiply(s); } mats[i].multiply(new M4().makeTranslation(-rest[i][0].x, -rest[i][0].y, -rest[i][0].z)); };
  const end = (i) => rest[i][1].clone().applyMatrix4(mats[i]);
  function pose(p, { yaw = 0, nod = 0, t = 0, breathe = 1, bend = 0 } = {}) {
    const br = Math.sin(t * 1.55) * 0.006 * breathe, turn = (a, y, r = 0) => new Q().setFromAxisAngle(Y, y).multiply(new Q().setFromAxisAngle(X, r)).multiply(new Q().setFromAxisAngle(Z, a)), sway = p.sway || 0, roll = p.roll || 0;
    const root = new V3(p.x, p.y + br, 0);
    put(id.pelvis, root, turn(p.pelvis, sway * 0.8 - bend * 0.5, roll)); put(id.spine, root, turn(p.spine + br, -sway * 0.3 + bend * 0.25, 0)); put(id.chest, end(id.spine), turn(p.chest + br, -sway * 0.7 + bend * 0.6, -roll));
    put(id.neck, end(id.chest), turn(p.neck + nod * 0.45, yaw * 0.42 + bend * 0.7)); put(id.head, end(id.neck), turn(p.head + nod, yaw + bend * 0.8)); face.matrix.copy(mats[id.head]);
    let at = rest[id.t0][0].clone().applyMatrix4(mats[id.pelvis]), sw = sway * 0.8 - bend * 0.5;
    for (let i = 0; i < 7; i++) { const w = p.wag * (0.4 + i * 0.22); sw += p.curl + Math.sin(t * 0.8 - i * 0.55) * 0.055 * w; put(id["t" + i], at, turn(p.tail[i] + Math.sin(t * 0.63 - i * 0.6) * 0.035 * w, sw)); at = end(id["t" + i]); }
    for (const s of "LR") for (const k of "hf") {
      const b = i => id[k + s + i], foot = p[k + s], z = s === "L" ? 1 : -1, zf = rest[b(3)][0].z * (k === "h" && foot[2] > 0.5 ? 1.35 : 0.92), hip = rest[b(0)][0].clone().applyMatrix4(mats[k === "h" ? id.pelvis : id.chest]);
      if (k === "f") hip.y += p["lift" + s] * 0.022;
      const ank = new V3(foot[0], foot[1], zf), md = dir[b(2)].clone().applyAxisAngle(Z, foot[2]), hock = ank.clone().addScaledVector(md, -len[b(2)]), a = len[b(0)], c = len[b(1)], d3 = hock.clone().sub(hip), full = d3.length(), st = Math.max(1, full / ((a + c) * 0.985)), A = a * st, C = c * st, d = Math.min(full, (A + C) * 0.999);
      d3.normalize(); const pole = v0.set(k === "h" ? 1 : -1, k === "h" ? 0.25 : -0.05, z * (k === "h" ? 0.22 : 0.12)); pole.addScaledVector(d3, -pole.dot(d3)).normalize();
      const u = (A * A + d * d - C * C) / (2 * d), h = Math.sqrt(Math.max(0, A * A - u * u)), knee = hip.clone().addScaledVector(d3, u).addScaledVector(pole, h);
      put(b(0), hip, q0.setFromUnitVectors(dir[b(0)], knee.clone().sub(hip).normalize()), st); put(b(1), knee, q0.setFromUnitVectors(dir[b(1)], hock.clone().sub(knee).normalize()), st); put(b(2), hock, q0.setFromUnitVectors(dir[b(2)], md)); put(b(3), ank, q1.setFromAxisAngle(Z, Math.min(0, foot[2] < 0 ? foot[2] * 0.75 : 0)));
    }
    uni.time.value = t;
  }
  return { group, uni, pose, home, eyes, fur, skin, face, mats, id, muzzle: () => new V3(0.84, 0.955, 0).applyMatrix4(mats[id.head]) };
}
