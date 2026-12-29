/* The walking leopard: one real photo, cut into layers and bent by bones in WebGL.
   Everything below is in the photo's own pixels (1500 x 851), feet at y = 835. */
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ramp = (v, a, b) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
const PW = 1500, PH = 851, FOOT = 835, MID = 900;
const LEGS = {
  nh: { A: [585, 400], B: [428, 622], C: [478, 800], cx: 575, ph: 0 },
  nf: { A: [1060, 380], B: [945, 585], C: [908, 800], cx: 1035, ph: 0.25 },
  fh: { A: [660, 440], B: [545, 652], C: [588, 805], cx: 600, ph: 0.5 },
  ff: { A: [1205, 420], B: [1285, 610], C: [1372, 800], cx: 1205, ph: 0.75 },
};
const SWING = 118, DUTY = 0.64;
export const STRIDE = 2 * SWING / DUTY;
const TAIL = [[430, 560], [350, 660], [235, 758], [120, 765], [40, 640]];

const seg = (a, b, a2, b2) => { const r = Math.atan2(b2[1] - a2[1], b2[0] - a2[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]), c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, a2[0] - c * a[0] + s * a[1], a2[1] - s * a[0] - c * a[1]]; };
const turn = (p, r, dx = 0, dy = 0) => { const c = Math.cos(r), s = Math.sin(r); return [c, s, -s, c, p[0] - c * p[0] + s * p[1] + dx, p[1] - s * p[0] - c * p[1] + dy]; };
const mul = (m, n) => [m[0] * n[0] + m[2] * n[1], m[1] * n[0] + m[3] * n[1], m[0] * n[2] + m[2] * n[3], m[1] * n[2] + m[3] * n[3], m[0] * n[4] + m[2] * n[5] + m[4], m[1] * n[4] + m[3] * n[5] + m[5]];
const app = (m, p) => [m[0] * p[0] + m[2] * p[1] + m[4], m[1] * p[0] + m[3] * p[1] + m[5]];

/* Which bones pull on each point of each layer */
const WEIGH = {
  body(x, y) {
    const w = { root: 1 };
    const take = (k, amt) => { for (const n in w) w[n] *= 1 - amt; w[k] = (w[k] || 0) + amt; };
    const head = ramp(x - (y - 200) * 0.25, 1040, 1230) * (1 - ramp(y, 300, 440)); take("head", head);
    const h = ramp(y, 350, 600) * (1 - ramp(x - Math.max(0, 640 - y) * 0.5, 500, 640));
    take("nh1", h); const h2 = h * ramp(y, 585, 665); take("nh2", h2 ? ramp(y, 585, 665) * (h > 0.02 ? h : 0) : 0); take("nh3", h * ramp(y, 755, 800));
    const f = ramp(y, 400, 610) * ramp(x, 790, 890) * (1 - ramp(x + Math.max(0, y - 560) * 0.2, 1050, 1150));
    take("nf1", f); take("nf2", f * ramp(y, 545, 650)); take("nf3", f * ramp(y, 755, 800));
    return w;
  },
  farhind: (x, y) => { const a = ramp(y, 600, 700), b = ramp(y, 755, 800); return { fh1: 1 - a, fh2: a * (1 - b), fh3: a * b }; },
  farfront: (x, y) => { const a = ramp(y, 550, 670), b = ramp(y, 750, 795); return { ff1: 1 - a, ff2: a * (1 - b), ff3: a * b }; },
  tail(x, y) {
    let best = 1e9, t = 0;
    for (let i = 0; i < TAIL.length - 1; i++) { const [a, b] = [TAIL[i], TAIL[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], k = clamp(((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy)), d = Math.hypot(a[0] + dx * k - x, a[1] + dy * k - y); if (d < best) { best = d; t = i + k; } }
    const i = Math.min(3, Math.floor(t)), k = ramp(t - i, 0, 1); return { ["t" + i]: 1 - k, ["t" + Math.min(4, i + 1)]: k };
  },
};
const ORDER = ["tail", "farfront", "farhind", "body"];

const VS = `attribute vec2 p;attribute vec2 uv;uniform vec4 m;uniform vec2 r;varying vec2 v;varying vec2 q;void main(){v=uv;q=p;vec2 s=(p*m.xy+m.zw)/r*2.-1.;gl_Position=vec4(s.x,-s.y,0.,1.);}`;
const NOISE = `float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}`;
const FS = `precision mediump float;varying vec2 v;varying vec2 q;uniform sampler2D t;uniform float show;uniform float dim;${NOISE}
void main(){vec4 c=texture2D(t,v);float n=vn(v*22.)*.6+vn(v*70.)*.4;c.a*=smoothstep(n-.12,n+.12,show*1.3-.15);gl_FragColor=vec4(c.rgb*dim*c.a,c.a);}`;
const VS2 = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
/* Last step: light it for the scene, and change it as it crosses each world */
const FS2 = `precision highp float;varying vec2 v;uniform sampler2D t;uniform vec2 r;uniform vec3 mul,add,rim;uniform vec2 sun;uniform vec2 film,game;uniform vec3 lake;uniform float done,time,px;${NOISE}
vec4 at(vec2 p){return texture2D(t,vec2(p.x,r.y-p.y)/r);}
vec3 light(vec4 c,vec2 p){vec3 k=c.rgb/max(c.a,.001);k=pow(k,vec3(1.05))*mul+add;float e=clamp(c.a-at(p+sun*px).a,0.,1.);k*=mix(1.,.8,smoothstep(.55,.9,v.y*0.+p.y/r.y));return k+rim*e*.36;}
void main(){vec2 p=vec2(v.x,1.-v.y)*r;vec4 o=vec4(0.);
 if(p.y>lake.z&&p.x>lake.x&&p.x<lake.y){float d=p.y-lake.z;float g=4.6*px;vec2 cell=floor(p/g);vec2 mid=(cell+.5)*g;float y=lake.z-(mid.y-lake.z)*1.02;
  vec2 s=vec2(mid.x+sin(mid.y*.05/px+time*1.6)*(1.+d*.02),y);vec4 c=at(s);float l=dot(c.rgb,vec3(.33))/max(c.a,.01);
  float here=smoothstep(-.06,.06,done-vn(cell*.055+3.)*.72-vn(cell*.21)*.28);float rad=g*.5*sqrt(clamp(l*1.15,0.,1.))*c.a*here;
  float dotm=1.-smoothstep(rad-px*.6,rad+px*.6,length(p-mid));o=vec4(vec3(.95,.93,.86),1.)*dotm*.8*step(.05,c.a)*(1.-smoothstep(0.,r.y*.34,d)*.6);}
 else{vec2 s=p;bool g=p.x>game.x&&p.x<game.y;if(g){float z=7.*px;s=(floor(p/z)+.5)*z;}
  vec4 c=at(s);if(c.a>.003){vec3 k=light(c,s);float a=c.a;
   if(g){a=step(.5,a);float l=dot(k,vec3(.33));k*=(floor(l*6.+.5)/6.)/max(l,.02);}
   if(p.x>film.x&&p.x<film.y){float l=dot(k,vec3(.3,.59,.11));l=(l-.5)*1.25+.5;l+=(hash(p+floor(time*18.))-.5)*.14;k=vec3(l);}
   o=vec4(clamp(k,0.,1.)*a,a);}}
 gl_FragColor=o;}`;

export async function makeLeopard(canvas, base) {
  const gl = canvas.getContext("webgl", { alpha: true, premultipliedAlpha: true, antialias: true });
  const prog = (a, b) => { const P = gl.createProgram(); [[gl.VERTEX_SHADER, a], [gl.FRAGMENT_SHADER, b]].forEach(([k, s]) => { const h = gl.createShader(k); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(P, h); }); gl.linkProgram(P); return P; };
  const A = prog(VS, FS), B = prog(VS2, FS2), U = (P, n) => gl.getUniformLocation(P, n), cache = {}, u = (P, k, n) => cache[k + n] ??= U(P, n);
  const tex = async n => { const i = new Image(); i.src = `${base}${n}.webp`; await i.decode(); const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, i); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); return { t, w: i.width, h: i.height }; };
  const names = [...ORDER, "sit", "face"], T = Object.fromEntries(await Promise.all(names.map(async n => [n, await tex(n)])));

  const mesh = (w, h, nx, ny, weigh) => {
    const P = [], uv = [], ix = [], W = [];
    for (let j = 0; j <= ny; j++) for (let i = 0; i <= nx; i++) { const x = w * i / nx, y = h * j / ny; P.push([x, y]); uv.push(i / nx, j / ny); if (weigh) W.push(Object.entries(weigh(x, y)).filter(e => e[1] > 0.004)); }
    for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1; ix.push(a, b, c, b, c + 1, c); }
    const mk = (k, d, use) => { const b = gl.createBuffer(); gl.bindBuffer(k, b); gl.bufferData(k, d, use); return b; };
    return { P, W, n: ix.length, now: new Float32Array(P.flat()), pb: mk(gl.ARRAY_BUFFER, new Float32Array(P.flat()), gl.DYNAMIC_DRAW), ub: mk(gl.ARRAY_BUFFER, new Float32Array(uv), gl.STATIC_DRAW), ib: mk(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(ix), gl.STATIC_DRAW) };
  };
  const M = Object.fromEntries(ORDER.map(n => [n, mesh(PW, PH, 62, 36, WEIGH[n])])); M.sit = mesh(T.sit.w, T.sit.h, 1, 1); M.face = mesh(T.face.w, T.face.h, 1, 1);
  const quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, quad); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const ft = gl.createTexture(), fb = gl.createFramebuffer(); let W = 0, H = 0;
  const size = (w, h) => { if (w === W && h === H) return; W = canvas.width = w; H = canvas.height = h; gl.bindTexture(gl.TEXTURE_2D, ft); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]].forEach(([a, b]) => gl.texParameteri(gl.TEXTURE_2D, a, b)); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ft, 0); };

  /* dist: distance walked in photo pixels. land(ix): ground height under a point, relative to the feet */
  function bones(dist, t, land, look) {
    const ph = dist / STRIDE, lh = land(575), lf = land(1130), tilt = Math.atan2(lf - lh, 555) * 0.86, bob = Math.sin(ph * 12.566 + 0.6) * 4 + Math.sin(t * 1.4) * 1.6;
    const root = turn([MID, 480], tilt, 0, (lh + lf) / 2 + bob + 6), B = { root };
    B.head = mul(root, turn([1130, 260], look - tilt * 0.45 + Math.sin(ph * 12.566) * 0.018));
    for (const k in LEGS) {
      const { A, B: J, C, cx, ph: o } = LEGS[k], f = ((ph + o) % 1 + 1) % 1, st = f < DUTY, q = st ? f / DUTY : (f - DUTY) / (1 - DUTY);
      const x = cx + (st ? SWING * (1 - 2 * q) : -SWING + 2 * SWING * ramp(q, 0, 1)), y = C[1] + land(x) - (st ? 0 : Math.sin(q * Math.PI) ** 0.9 * 44) - (st && q > 0.86 ? (q - 0.86) * 40 : 0);
      const a = app(root, A), l1 = Math.hypot(J[0] - A[0], J[1] - A[1]), l2 = Math.hypot(C[0] - J[0], C[1] - J[1]); let dx = x - a[0], dy = y - a[1], d = Math.hypot(dx, dy); const m = Math.min(d, (l1 + l2) * 0.998); dx *= m / d; dy *= m / d; d = m;
      const side = Math.sign((C[0] - A[0]) * (J[1] - A[1]) - (C[1] - A[1]) * (J[0] - A[0])) || 1;
      const an = Math.atan2(dy, dx) + side * Math.acos(clamp((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d), -1, 1)), j = [a[0] + Math.cos(an) * l1, a[1] + Math.sin(an) * l1], c = [a[0] + dx, a[1] + dy];
      B[k + 1] = seg(A, J, a, j); B[k + 2] = seg(J, C, j, c);
      const lie = Math.atan2(land(x + 45) - land(x - 45), 90), lift = st ? 0 : Math.sin(q * Math.PI) * (q < 0.5 ? 0.55 : 0.25);
      B[k + 3] = turn(C, lie + lift, c[0] - C[0], c[1] - C[1]);
    }
    let m = root; for (let i = 0; i < 5; i++) { const p = TAIL[i]; m = mul(m, turn(p, (Math.sin(t * 0.8 - i * 0.7) * 0.05 + Math.sin(ph * 6.283 - i * 0.8) * 0.05) * (0.4 + i * 0.35) - (i === 0 ? tilt * 0.5 : 0))); B["t" + i] = m; }
    return B;
  }
  const bend = (g, B) => { for (let i = 0; i < g.P.length; i++) { const [x, y] = g.P[i]; let X = 0, Y = 0, s = 0; for (const [k, w] of g.W[i]) { const m = B[k]; X += (m[0] * x + m[2] * y + m[4]) * w; Y += (m[1] * x + m[3] * y + m[5]) * w; s += w; } g.now[i * 2] = X / s; g.now[i * 2 + 1] = Y / s; } };
  const draw = (n, m, show, dim = 1) => {
    const g = M[n]; gl.bindBuffer(gl.ARRAY_BUFFER, g.pb); if (g.W.length) gl.bufferSubData(gl.ARRAY_BUFFER, 0, g.now);
    const a = gl.getAttribLocation(A, "p"), b = gl.getAttribLocation(A, "uv"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
    gl.bindBuffer(gl.ARRAY_BUFFER, g.ub); gl.enableVertexAttribArray(b); gl.vertexAttribPointer(b, 2, gl.FLOAT, false, 0, 0); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, g.ib);
    gl.bindTexture(gl.TEXTURE_2D, T[n].t); gl.uniform4fv(u(A, "a", "m"), m); gl.uniform1f(u(A, "a", "show"), show); gl.uniform1f(u(A, "a", "dim"), dim); gl.drawElements(gl.TRIANGLES, g.n, gl.UNSIGNED_SHORT, 0);
  };
  return {
    size, T,
    /* o: { walk:{x,y,s,face,dist,land,look,show}, sit:{x,y,s,show}, face:{…}, fx:{…} } in canvas pixels */
    render(o, t) {
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.useProgram(A); gl.uniform2f(u(A, "a", "r"), W, H);
      const w = o.walk;
      if (w.show > 0) { const B = bones(w.dist, t, w.land, w.look), m = [w.s * w.face, w.s, w.x - MID * w.s * w.face, w.y - FOOT * w.s]; ORDER.forEach(n => { bend(M[n], B); draw(n, m, w.show, n === "farhind" || n === "farfront" ? 0.8 : 1); }); }
      for (const k of ["sit", "face"]) if (o[k] && o[k].show > 0) { const q = o[k]; draw(k, [q.s, q.s, q.x, q.y], q.show); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(B); gl.bindBuffer(gl.ARRAY_BUFFER, quad); const a = gl.getAttribLocation(B, "p"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      gl.bindTexture(gl.TEXTURE_2D, ft); gl.uniform2f(u(B, "b", "r"), W, H); const f = o.fx; for (const k of ["mul", "add", "rim", "lake"]) gl.uniform3fv(u(B, "b", k), f[k]); for (const k of ["sun", "film", "game"]) gl.uniform2fv(u(B, "b", k), f[k]); for (const k of ["done", "px"]) gl.uniform1f(u(B, "b", k), f[k]); gl.uniform1f(u(B, "b", "time"), t % 1000);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}
