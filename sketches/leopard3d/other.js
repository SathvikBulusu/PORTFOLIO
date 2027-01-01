/* The way back. Scroll up and the story is told over another world, where time runs the other way: mountains hang from
   the sky over black ice, snow rises from the ground, broken ice drifts up, and rings on the ice close in on each paw just
   before it lands. Musu is seen from the other side and still only walks forward. */
import * as THREE from "three";
const N3 = `float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return vn(p)*.5+vn(p*2.03+7.)*.27+vn(p*4.1+3.)*.15+vn(p*8.3)*.08;}`;
const END = "\n#include <colorspace_fragment>\n}";
const lerp = (a, b, k) => a + (b - a) * k, C = h => new THREE.Color(h), K = (r, g, b) => new THREE.Color(r, g, b);
/* Three lights on the way back: embers, then deep blue, then the pale gold of the morning the story started in */
export const LIGHTS = {
  ember: { a: C("#120C10"), b: C("#7E3A2A"), glow: K(0.62, 0.17, 0.05), fog: C("#472722"), key: K(1.44, 1.00, 0.76), sky: K(0.25, 0.23, 0.27), dir: [0.62, 0.42, 0.55] },
  deep: { a: C("#070E18"), b: C("#2C586F"), glow: K(0.12, 0.34, 0.48), fog: C("#1E3642"), key: K(1.04, 1.16, 1.28), sky: K(0.20, 0.25, 0.31), dir: [0.55, 0.50, 0.60] },
  pale: { a: C("#2E3A46"), b: C("#B8957A"), glow: K(0.56, 0.33, 0.15), fog: C("#756C67"), key: K(1.44, 1.14, 0.88), sky: K(0.28, 0.33, 0.39), dir: [0.66, 0.42, 0.52] },
};
/* by place in the story: which light, and where the camera stands (same columns as CAM in journey.js) */
export const LIT = [[0, "pale"], [5.0, "pale"], [8.5, "deep"], [18.5, "deep"], [23.5, "ember"], [99, "ember"]];
export const SHOTS = [[0, 46, 1.0, 6.1, 0.0, 0.91, 0.215, -0.1, 0], [4.2, 88, 0.9, 8.4, 0.0, 1.5, 0.13, -0.05, 0], [6.2, 50, 1.6, 5.88, 0.0, 0.85, 0.225, -0.16, 0], [11.2, 42, 0.7, 5.42, 0.05, 0.93, 0.225, -0.18, 0], [12.6, 92, 0.8, 8.8, 0.0, 1.65, 0.1, -0.04, 0], [14.6, 52, 1.2, 5.99, 0.0, 0.89, 0.225, -0.14, 0], [20.4, 44, 0.8, 5.65, 0.0, 0.93, 0.225, -0.18, 0], [22.2, 86, 0.8, 8.8, 0.0, 1.65, 0.1, -0.04, 0], [24.0, 40, 0.6, 5.31, 0.05, 0.95, 0.225, -0.2, 0], [27.6, 56, 1.0, 6.33, 0.0, 0.95, 0.225, -0.12, 0], [29.0, 90, 0.7, 9.2, 0.0, 1.75, 0.08, -0.04, 0], [30.6, 44, 0.8, 5.65, 0.0, 0.95, 0.225, -0.16, 0], [99, 44, 0.8, 5.65, 0.0, 0.95, 0.225, -0.16, 0]];

export function makeOther(scene, W, peaksGeo, small) {
  const U = { ...W, rise: { value: 0 }, px: { value: 1 }, rings: { value: Array.from({ length: 4 }, () => new THREE.Vector4(0, 0, 9, 0)) } }, group = new THREE.Group(); group.visible = false; scene.add(group);
  const add = (g, m, o = 0, M = THREE.Mesh) => { const x = new M(g, m); x.frustumCulled = false; x.renderOrder = o; group.add(x); return x; }, mat = (v, f, o = {}) => new THREE.ShaderMaterial({ uniforms: U, vertexShader: v, fragmentShader: f, ...o });
  const FOG = `uniform vec3 fogC,key,sky,keyDir;uniform vec2 fog;uniform float D,time,rise;`;
  /* each thing repeats along the walk, always around Musu */
  const WRAP = `float around(float x,float l){return D+mod(x-D+l*.5,l)-l*.5;}`;

  /* The same mountains, hanging */
  const hang = add(peaksGeo, mat(`varying vec3 n,w;varying float y;void main(){n=mat3(modelMatrix)*normal;y=position.y;vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`, `${FOG}varying vec3 n,w;varying float y;${N3}void main(){vec3 m=normalize(n);float st=1.-smoothstep(.45,.75,abs(m.y));vec2 q=vec2(w.x*.8+w.z*.6,w.y*1.25);float g=mix(fb((w.xz-vec2(D,0.))*1.5),fb(q*1.3),st)-.5;m=normalize(m+vec3(g,0.,-g)*mix(.7,1.4,st));float s=smoothstep(.36,.58,abs(m.y)+g*.6);vec3 c=mix(vec3(.15,.15,.17)*(.7+.9*fb(vec2(q.x*.25,w.y*2.6))),vec3(.80,.84,.88),s);float d=clamp(dot(m,normalize(keyDir*vec3(1.6,-.35,1.))),0.,1.);c*=sky*.60+key*d*.95;float f=smoothstep(8.,74.,length(w.xz-cameraPosition.xz))*.66+smoothstep(-.5,-6.,y)*.70;gl_FragColor=vec4(mix(c,fogC,clamp(f,0.,1.)),1.);${END}`, { side: THREE.DoubleSide }));

  /* Black ice: it mirrors everything, cracks run through it, and the rings run inwards */
  const ig = new THREE.PlaneGeometry(180, 180); ig.rotateX(-Math.PI / 2);
  const ice = add(ig, mat(`varying vec3 w;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;gl_Position=projectionMatrix*viewMatrix*q;}`, `${FOG}uniform sampler2D mirror,shadow;uniform vec2 res;uniform vec4 rings[4];varying vec3 w;${N3}
float crack(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 g=vec2(float(x),float(y)),o=vec2(hs(i+g),hs(i+g+17.));float d=length(g+o-f);if(d<a){b=a;a=d;}else b=min(b,d);}return b-a;}
void main(){float dist=length(cameraPosition-w);vec2 p=w.xz+vec2(vn(w.xz*1.7),vn(w.zx*1.7+4.))*.45;float ring=0.,lit=0.;vec2 push=vec2(0.);for(int i=0;i<4;i++){vec2 q=w.xz-rings[i].xy;float r=length(q);for(int k=0;k<3;k++){float R=rings[i].z*(1.+float(k)*.55),g=exp(-pow((r-R)*(22.-float(k)*5.),2.))*rings[i].w*(1.-float(k)*.28);ring+=g;push+=q/(r+.02)*g;}}
 float rough=fb(w.xz*3.);vec2 u=gl_FragCoord.xy/res+(vec2(vn(w.xz*vec2(4.,11.)),vn(w.xz*vec2(6.,15.)+3.))-.5)*.007*(.4+rough)+push*.006;vec3 c=texture2D(mirror,u).rgb;float fr=pow(1.-clamp(normalize(cameraPosition-w).y,0.,1.),2.);
 float near=1.-smoothstep(6.,26.,dist),e=crack(p*.42),e2=crack(p*1.35+3.),line=(1.-smoothstep(.0,.030,e))*.9+(1.-smoothstep(0.,.045,e2))*.35;vec3 deep=sky*vec3(.10,.14,.17)*(.6+.8*rough);c=mix(deep,c*.86,.34+.58*fr);float frost=smoothstep(.52,.80,fb(w.xz*.7+9.))*.30;c=mix(c,(sky*.9+key*.35)*(.7+.5*rough),frost*near);c+=(sky*.55+key*.18)*line*near*(.35+.65*rough);c+=(key*.34+sky*.5)*ring;
 vec2 su=vec2((w.x-D+3.)/5.,(w.z+2.)/4.);float sh=0.;for(int i=0;i<12;i++){float a=float(i)*2.4,r=sqrt(float(i)+.5)*.0062;sh+=texture2D(shadow,su+vec2(cos(a),sin(a))*r).r;}sh/=12.;if(su.x<0.||su.x>1.||su.y<0.||su.y>1.)sh=0.;c*=1.-.42*sh;gl_FragColor=vec4(mix(c,fogC,smoothstep(fog.x*1.2,fog.y,dist)*.92),1.);${END}`));

  /* Spires of ice, and pieces of them that have come loose and drift upwards */
  let seed = 31; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, sg = new THREE.InstancedBufferGeometry(), cone = new THREE.CylinderGeometry(0.16, 1, 1, 7, 5).toNonIndexed(), a = [], b = [], LEN = 46; sg.setAttribute("position", cone.attributes.position);
  const spire = (x, z, h, r, loose = 0) => { a.push(x, z, h, r); b.push(rnd() * 40, loose, (rnd() - 0.5) * 0.5, (rnd() - 0.5) * 0.35); };
  for (let i = 0; i < (small ? 34 : 64); i++) { const far = rnd() ** 0.8, z = -2.9 - far * 15, h = (0.45 + rnd() ** 2 * 3.6 * Math.min(1, 0.12 + far * 2.4)) * (0.7 + far * 0.9); const x = rnd() * LEN; for (let k = 0; k < 3; k++) spire(x + (rnd() - 0.5) * h * 0.45, z + (rnd() - 0.5) * 0.7, h * (k ? 0.25 + rnd() * 0.45 : 1), h * (0.085 + rnd() * 0.06) * (k ? 0.75 : 1)); }
  for (let i = 0; i < (small ? 60 : 150); i++) spire(rnd() * LEN, -1.9 - rnd() * 12, 0.06 + rnd() ** 2 * 0.34, 0.025 + rnd() * 0.07, 0.4 + rnd());
  sg.setAttribute("a", new THREE.InstancedBufferAttribute(new Float32Array(a), 4)); sg.setAttribute("b", new THREE.InstancedBufferAttribute(new Float32Array(b), 4)); sg.instanceCount = a.length / 4;
  const spires = add(sg, mat(`${FOG}${WRAP}${N3}attribute vec4 a,b;varying vec3 w,o;varying float h;void main(){vec3 p=position;h=p.y+.5;float j=vn(vec2(atan(p.x,p.z)*1.6+b.x,h*2.5+b.x));p.xz*=a.w*(.72+.6*j);p.y=h*a.z;p.x+=p.y*b.z;p.z+=p.y*b.w;if(b.y>0.){float t=rise*.16*b.y+b.x,r=t*1.3+time*.1;p.y-=a.z*.5;p.xy=mat2(cos(r),sin(r),-sin(r),cos(r))*p.xy;p.y+=mod(t,5.5)-.3;p*=1.;}p.x+=around(a.x,${LEN}.);p.z+=a.y;o=p;w=p;gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);}`,
    `${FOG}varying vec3 w,o;varying float h;${N3}void main(){vec3 m=normalize(cross(dFdx(w),dFdy(w))),v=normalize(cameraPosition-w);if(dot(m,v)<0.)m=-m;float g=fb(w.xy*3.1+w.z);m=normalize(m+(g-.5)*.35);float fr=pow(1.-max(dot(m,v),0.),2.2),d=max(dot(m,normalize(keyDir)),0.),back=pow(max(dot(-v,normalize(vec3(keyDir.x*.2,.15,-1.))),0.),6.);vec3 c=vec3(.09,.12,.145)*(.55+.9*g)*(sky*1.3+key*d*1.3)+(sky*.55+key*.30)*fr*.62+fogC*back*.35*smoothstep(0.,1.,h);c+=key*pow(max(dot(reflect(-v,m),normalize(keyDir)),0.),26.)*.38;float f=smoothstep(fog.x,fog.y*.62,length(cameraPosition-w));gl_FragColor=vec4(mix(c,fogC,f*.95),1.);${END}`, { side: THREE.DoubleSide }));

  /* A black sun, low between the two ranges. It keeps its place in the frame, as far things do */
  const sun = add(new THREE.PlaneGeometry(1, 1), mat(`varying vec2 u;void main(){u=uv*2.-1.;vec4 q=projectionMatrix*modelViewMatrix*vec4(position,1.);gl_Position=vec4(q.xy,min(q.z,q.w*.9998),q.w);}`, `${FOG}uniform vec3 glow,skyB;varying vec2 u;${N3}void main(){float r=length(u)*5.,a=atan(u.y,u.x);float ray=.55+.9*pow(vn(vec2(a*5.+3.,r*.5-rise*.05)),2.)+.5*vn(vec2(a*17.,r*.8+rise*.07));vec3 hot=key*.75+glow*.8;float d=max(r-1.,0.),cor=exp(-d*3.1)*ray+exp(-d*.95)*.26,ring=exp(-pow((r-1.02)*26.,2.))*1.7;float disc=1.-smoothstep(.985,1.005,r);float edge=smoothstep(5.,3.,r);gl_FragColor=vec4((hot*(cor+ring))*(1.-disc)*edge,disc);${END}`, { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor }), 1);
  const look = new THREE.Vector3(), place = (cam, wide) => { cam.getWorldDirection(look); const a = Math.atan2(look.x, look.z) + lerp(-0.075, 0.03, wide), R = 90; sun.position.set(cam.position.x + Math.sin(a) * R, 11, cam.position.z + Math.cos(a) * R); sun.scale.setScalar(5 * 2 * 3.5); sun.lookAt(cam.position); };

  /* Snow going home: it lifts off the ice and rises */
  const fg = new THREE.BufferGeometry(), n = small ? 700 : 1700, fp = new Float32Array(n * 3), fr = new Float32Array(n); for (let i = 0; i < n; i++) { fp[i * 3] = rnd() * 16; fp[i * 3 + 1] = rnd() * 6; fp[i * 3 + 2] = -9 + rnd() * 12; fr[i] = rnd(); } fg.setAttribute("position", new THREE.BufferAttribute(fp, 3)); fg.setAttribute("r", new THREE.BufferAttribute(fr, 1));
  const snow = add(fg, mat(`${FOG}${WRAP}uniform float px;attribute float r;varying float o;void main(){vec3 p=position;float y=mod(p.y+rise*(.35+.5*r),6.);p.x=around(p.x+sin(rise*.5+r*40.)*.25,16.);p.y=y;p.z+=sin(rise*.4+r*70.)*.2;vec4 q=viewMatrix*vec4(p,1.);o=smoothstep(0.,.25,y)*smoothstep(6.,4.,y)*smoothstep(.8,2.,-q.z)*(.35+.65*fract(r*17.));gl_PointSize=clamp(px*(.010+.020*fract(r*7.))/-q.z,1.,9.);gl_Position=projectionMatrix*q;}`, `uniform vec3 key,sky;varying float o;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4((key*.42+sky*.9)*o*smoothstep(.5,.12,d),1.);${END}`, { transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }), 6, THREE.Points);

  /* One ring for each paw in the air, closing as the paw comes down */
  const paws = Array.from({ length: 4 }, () => ({ up: 0, t: 0, was: 0.5 }));
  const step = (pos, d, moving) => pos.forEach((p, i) => { const q = paws[i], R = U.rings.value[i], air = p.y > q.low + 0.030; q.low = Math.min((q.low ?? p.y) + d * 0.02, p.y); if (air && !q.up) { q.up = 1; q.t = 0; } if (!air && q.up) { q.up = 0; q.was = Math.min(1.2, Math.max(0.15, q.t)); } if (q.up) q.t += d; const k = q.up ? Math.min(1, q.t / q.was) : 1; R.set(p.x, p.z, 0.06 + (1 - k) * 0.62, R.w + ((q.up ? Math.min(1, k * 2.2) : 0) * moving - R.w) * Math.min(1, d * 9)); });
  return { U, group, hang, ice, spires, snow, sun, place, step };
}
