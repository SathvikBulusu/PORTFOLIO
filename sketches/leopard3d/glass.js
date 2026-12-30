/* The last step of every frame: the scene, a little glow, and calm air behind the words.
   The scene is drawn into a texture first, so the air can soften and bend what is really behind it. */
import * as THREE from "three";
const V = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", END = "\n#include <colorspace_fragment>\n}";
export function makeGlass(R) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(), cam = new THREE.Camera(); mesh.frustumCulled = false; sc.add(mesh);
  const o = { type: THREE.HalfFloatType, depthBuffer: false }, main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), lv = [2, 4, 8, 16].map(() => new THREE.WebGLRenderTarget(4, 4, o)), up = [8, 4].map(() => new THREE.WebGLRenderTarget(4, 4, o));
  const mk = f => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, h: { value: new THREE.Vector2() }, k: { value: 1 } }, vertexShader: V, fragmentShader: f });
  const down = mk("uniform sampler2D t;uniform vec2 h;uniform float k;varying vec2 u;vec4 s(vec2 p){return min(texture2D(t,clamp(p,vec2(0.),vec2(1.))*k),vec4(6.));}void main(){gl_FragColor=(s(u)*4.+s(u+h)+s(u-h)+s(u+vec2(h.x,-h.y))+s(u-vec2(h.x,-h.y)))/8.;}");
  const lift = mk("uniform sampler2D t;uniform vec2 h;varying vec2 u;void main(){vec4 c=texture2D(t,u+vec2(-h.x*2.,0.))+texture2D(t,u+vec2(h.x*2.,0.))+texture2D(t,u+vec2(0.,h.y*2.))+texture2D(t,u-vec2(0.,h.y*2.));c+=(texture2D(t,u+h)+texture2D(t,u-h)+texture2D(t,u+vec2(h.x,-h.y))+texture2D(t,u-vec2(h.x,-h.y)))*2.;gl_FragColor=c/12.;}");
  const U = { t: { value: main.texture }, b: { value: up[1].texture }, k: { value: 1 }, res: { value: new THREE.Vector2() }, pane: { value: new THREE.Vector4(0, 0, 10, 10) }, o: { value: 0 }, bar: { value: new THREE.Vector2(80, 0) }, tint: { value: new THREE.Color() }, tk: { value: 0.6 }, soft: { value: 0 }, softC: { value: new THREE.Color() }, tall: { value: 0 }, mist: { value: 0 }, mistC: { value: new THREE.Color() }, time: { value: 0 }, rip: { value: 0 }, topK: { value: 0.5 }, feather: { value: new THREE.Vector2(90, 150) } };
  const last = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: V, fragmentShader: `uniform sampler2D t,b;uniform float k,o,tk,topK,soft,tall,mist,time,rip;uniform vec2 res,feather,bar;uniform vec4 pane;uniform vec3 tint,softC,mistC;varying vec2 u;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 S(vec2 p){return texture2D(t,clamp(p,vec2(.001),vec2(.999))*k).rgb;}vec3 B(vec2 p){return texture2D(b,clamp(p,vec2(.002),vec2(.998))).rgb;}
/* Calm air. Around the words the scene falls out of focus and settles a little lighter or darker. It has no edge:
   it fades out over a long way, and on the left it runs off the screen. The top of the screen gets a breath of it for
   the name and menu. While words arrive it ripples like water. */
vec3 calm(vec3 c,vec2 u){vec2 p=vec2(u.x,1.-u.y)*res,hf=pane.zw*.5,q=p-pane.xy-hf;q.x=tall>.5?0.:max(q.x,0.);
  vec2 e=max(abs(q)-hf+feather*vec2(.55,.25),0.)/feather;float m=o/pow(1.+dot(e,e)*.62,2.6),y=p.y/bar.x,top=exp(-y*y*y)*bar.y;m=1.-(1.-m)*(1.-top);if(m<.004)return c;
  vec2 of=vec2(sin(p.y*.040+time*1.5)+.5*sin(p.y*.091-time*2.1),cos(p.x*.034+time*1.2))*rip*m*9./res;
  vec3 g=S(u+of);g+=max(B(u)-.82,0.)*.55;return mix(g,mix(B(u+of),tint,max(tk,top*topK)),m);}
void main(){vec3 c=S(u),bl=B(u);c+=max(bl-.82,0.)*.55;
 c=calm(c,u);float m=soft*(1.-smoothstep(.22,.60,mix(u.x,1.-u.y,tall)));c=mix(c,mix(bl,softC,.50),m);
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
