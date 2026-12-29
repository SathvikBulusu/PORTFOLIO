/* The last step of every frame: the scene, a little glow, and one pane of clear ice that holds the words.
   The scene is drawn into a texture first, so the ice can bend and blur what is really behind it. */
import * as THREE from "three";
const V = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", END = "\n#include <colorspace_fragment>\n}";
export function makeGlass(R) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(), cam = new THREE.Camera(); mesh.frustumCulled = false; sc.add(mesh);
  const o = { type: THREE.HalfFloatType, depthBuffer: false }, main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), lv = [2, 4, 8, 16].map(() => new THREE.WebGLRenderTarget(4, 4, o)), up = [8, 4].map(() => new THREE.WebGLRenderTarget(4, 4, o));
  const mk = f => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, h: { value: new THREE.Vector2() }, k: { value: 1 } }, vertexShader: V, fragmentShader: f });
  const down = mk("uniform sampler2D t;uniform vec2 h;uniform float k;varying vec2 u;vec4 s(vec2 p){return min(texture2D(t,clamp(p,vec2(0.),vec2(1.))*k),vec4(6.));}void main(){gl_FragColor=(s(u)*4.+s(u+h)+s(u-h)+s(u+vec2(h.x,-h.y))+s(u-vec2(h.x,-h.y)))/8.;}");
  const lift = mk("uniform sampler2D t;uniform vec2 h;varying vec2 u;void main(){vec4 c=texture2D(t,u+vec2(-h.x*2.,0.))+texture2D(t,u+vec2(h.x*2.,0.))+texture2D(t,u+vec2(0.,h.y*2.))+texture2D(t,u-vec2(0.,h.y*2.));c+=(texture2D(t,u+h)+texture2D(t,u-h)+texture2D(t,u+vec2(h.x,-h.y))+texture2D(t,u-vec2(h.x,-h.y)))*2.;gl_FragColor=c/12.;}");
  const U = { t: { value: main.texture }, b: { value: up[1].texture }, k: { value: 1 }, res: { value: new THREE.Vector2() }, pane: { value: new THREE.Vector4(0, 0, 10, 10) }, o: { value: 0 }, bar: { value: new THREE.Vector4(0, 0, 10, 10) }, bo: { value: 0 }, tint: { value: new THREE.Color() }, tk: { value: 0.6 }, key: { value: new THREE.Color() }, lit: { value: new THREE.Vector2(0.6, -0.8) }, mir: { value: 0 }, ax: { value: 0.47 }, soft: { value: 0 }, softC: { value: new THREE.Color() }, tall: { value: 0 }, mist: { value: 0 }, mistC: { value: new THREE.Color() }, time: { value: 0 }, sheen: { value: 0 } };
  const last = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: V, fragmentShader: `uniform sampler2D t,b;uniform float k,o,tk,mir,ax,soft,tall,mist,time,sheen;uniform vec2 res,lit;uniform vec4 pane,bar;uniform float bo;uniform vec3 tint,key,softC,mistC;varying vec2 u;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 S(vec2 p){return texture2D(t,clamp(p,vec2(.001),vec2(.999))*k).rgb;}vec3 B(vec2 p){return texture2D(b,clamp(p,vec2(.002),vec2(.998))).rgb;}
vec3 ice(vec3 c,vec2 u,vec4 pane,float o,float mir,float sheen){if(o>.003){vec2 p=vec2(u.x,1.-u.y)*res,hf=pane.zw*.5,q=p-pane.xy-hf;float rad=min(26.,min(hf.x,hf.y));vec2 a=abs(q)-hf+rad;float d=length(max(a,0.))+min(max(a.x,a.y),0.)-rad;
  vec2 g2=abs(q-vec2(0.,16.))-hf+rad;float d2=length(max(g2,0.))+min(max(g2.x,g2.y),0.)-rad;c*=1.-o*.26*exp(-max(d2,0.)*.034)*smoothstep(-1.,1.,d);
  if(d<1.5){vec2 n=(a.x>0.&&a.y>0.)?normalize(a)*sign(q):(a.x>a.y?vec2(sign(q.x),0.):vec2(0.,sign(q.y)));float bev=1.-smoothstep(0.,24.,-d),be=bev*bev;vec2 of=-n*be*46./res;of.y=-of.y;
   vec3 cl=vec3(S(u+of*.86).r,S(u+of).g,S(u+of*1.16).b),g=mix(B(u+of*.5),cl,be*.80);
   if(mir>.001){vec2 r=vec2(ax*2.-u.x+sin(u.y*42.+time*1.1)*.0011*(1.+3.*(1.-u.y)),u.y);if(tall>.5)r=vec2(u.x+sin(u.y*60.+time*1.1)*.002,.97-u.y);g=mix(g,S(r+of)*vec3(.93,.98,1.)*.96,mir*(1.-be));}
   g=mix(g,tint,tk*(1.-.72*be)*(1.-.86*mir));
   float l=dot(n,lit),ed=1.-smoothstep(0.,1.5,abs(d+1.1));g+=key*(ed*(.13+.85*pow(max(l,0.),1.6)+.32*pow(max(-l,0.),2.))+be*.16*max(l,0.));
   float bd=(q.x+q.y*.55)/pane.z-sheen;g+=key*(exp(-bd*bd*46.)*.050+exp(-pow(bd-.17,2.)*900.)*.030);
   c=mix(c,g,smoothstep(.8,-.8,d)*o);}}return c;}
void main(){vec3 c=S(u),bl=B(u);c+=max(bl-.82,0.)*.55;
 float m=soft*(1.-smoothstep(.22,.60,mix(u.x,1.-u.y,tall)));c=mix(c,mix(bl,softC,.50),m);
 c=ice(c,u,pane,o,mir,sheen);c=ice(c,u,bar,bo,0.,sheen-.6);
c=mix(c,mistC,mist);vec2 v=u-.5;c*=1.-dot(v,v)*.22;c+=(hs(gl_FragCoord.xy+fract(time)*7.)-.5)*(.010*c+.0006);gl_FragColor=vec4(max(c,0.),1.);${END}` });
  let w = 4, h = 4; const pass = (mat, src, sw, sh2, dst, k = 1) => { mesh.material = mat; mat.uniforms.t.value = src.texture; mat.uniforms.h.value.set(0.5 / sw, 0.5 / sh2).multiplyScalar(mat === down ? 2 : 1); mat.uniforms.k.value = k; R.setRenderTarget(dst); R.render(sc, cam); };
  return {
    U, main, get w() { return Math.floor(w * U.k.value); }, get h() { return Math.floor(h * U.k.value); },
    size(pw, ph, cw, ch) { w = pw; h = ph; main.setSize(w, h); lv.forEach((r, i) => r.setSize(Math.ceil(w / 2 ** (i + 1)), Math.ceil(h / 2 ** (i + 1)))); up[0].setSize(lv[2].width, lv[2].height); up[1].setSize(lv[1].width, lv[1].height); U.res.value.set(cw, ch); this.scale(U.k.value); },
    /* Draw the scene smaller inside the same texture: no reload, no visible jump */
    scale(k) { U.k.value = k; main.viewport.set(0, 0, Math.floor(w * k), Math.floor(h * k)); main.scissor.copy(main.viewport); },
    draw() { pass(down, main, w * U.k.value, h * U.k.value, lv[0], U.k.value); for (let i = 1; i < 4; i++) pass(down, lv[i - 1], lv[i - 1].width, lv[i - 1].height, lv[i]); pass(lift, lv[3], lv[3].width, lv[3].height, up[0]); pass(lift, up[0], up[0].width, up[0].height, up[1]); mesh.material = last; R.setRenderTarget(null); R.render(sc, cam); },
  };
}
