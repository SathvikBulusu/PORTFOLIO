/* The last step of every frame: the scene, a little glow, the light the words are read by, and the dissolve between two shots.
   The scene is drawn into a texture first. */
import * as THREE from "three";
const V = "varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}", END = "\n#include <colorspace_fragment>\n}";
export function makeGlass(R) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2)), sc = new THREE.Scene(), cam = new THREE.Camera(); mesh.frustumCulled = false; sc.add(mesh);
  const o = { type: THREE.HalfFloatType, depthBuffer: false }, main = new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 }), lv = [2, 4, 8, 16].map(() => new THREE.WebGLRenderTarget(4, 4, o)), up = [8, 4].map(() => new THREE.WebGLRenderTarget(4, 4, o));
  const mk = f => new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: { t: { value: null }, h: { value: new THREE.Vector2() }, k: { value: 1 } }, vertexShader: V, fragmentShader: f });
  const down = mk("uniform sampler2D t;uniform vec2 h;uniform float k;varying vec2 u;vec4 s(vec2 p){return min(texture2D(t,clamp(p,vec2(0.),vec2(1.))*k),vec4(6.));}void main(){gl_FragColor=(s(u)*4.+s(u+h)+s(u-h)+s(u+vec2(h.x,-h.y))+s(u-vec2(h.x,-h.y)))/8.;}");
  /* the first step down counts Musu lightly, so the soft background never takes on a white halo from the coat */
  const first = mk("uniform sampler2D t;uniform vec2 h;uniform float k;varying vec2 u;vec4 s(vec2 p){vec4 c=texture2D(t,clamp(p,vec2(0.),vec2(1.))*k);float w=mix(.10,1.,clamp(c.a,0.,1.));return vec4(min(c.rgb,vec3(6.))*w,w);}void main(){gl_FragColor=(s(u)*4.+s(u+h)+s(u-h)+s(u+vec2(h.x,-h.y))+s(u-vec2(h.x,-h.y)))/8.;}");
  const lift = mk("uniform sampler2D t;uniform vec2 h;varying vec2 u;void main(){vec4 c=texture2D(t,u+vec2(-h.x*2.,0.))+texture2D(t,u+vec2(h.x*2.,0.))+texture2D(t,u+vec2(0.,h.y*2.))+texture2D(t,u-vec2(0.,h.y*2.));c+=(texture2D(t,u+h)+texture2D(t,u-h)+texture2D(t,u+vec2(h.x,-h.y))+texture2D(t,u-vec2(h.x,-h.y)))*2.;gl_FragColor=c/12.;}");
  const old = new THREE.WebGLRenderTarget(4, 4, o);
  const U = { t: { value: main.texture }, b: { value: up[1].texture }, k: { value: 1 }, res: { value: new THREE.Vector2() }, pane: { value: new THREE.Vector4(0, 0, 10, 10) }, o: { value: 0 }, bar: { value: new THREE.Vector2(80, 0) }, ink: { value: 0 }, low: { value: 0.115 }, high: { value: 0.34 }, lamp: { value: new THREE.Color() }, soft: { value: 0 }, tall: { value: 0 }, time: { value: 0 }, old: { value: old.texture }, fade: { value: 0 }, dof: { value: 0 }, warm: { value: 1 }, zoom: { value: 1 } };
  const last = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false, uniforms: U, vertexShader: V, fragmentShader: `uniform sampler2D t,b,old;uniform float k,o,soft,tall,time,ink,low,high,fade,zoom,dof,warm;uniform vec2 res,bar;uniform vec4 pane;uniform vec3 lamp;varying vec2 u;
float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ease(float x){x=clamp(x,0.,1.);return x*x*x*(x*(x*6.-15.)+10.);}
/* Light, not a box. Nothing behind the words is blurred: the whole scene stays sharp. Towards the words the light only
   holds back what is too bright for pale letters, or lifts what is too dark for black ones, the way a cinematographer
   flags a lamp. It falls off across the entire frame, so there is no shape to see. */
vec3 flag(vec3 c,vec2 u,float other){vec2 p=vec2(u.x,1.-u.y)*res;float side=1.-ease((p.x-(pane.x+pane.z)*.82)/(res.x*.34)),drop=1.-ease((p.y-(pane.y+pane.w)*.94)/(res.y*.20));
  float m=max(o*mix(side,drop,tall),soft*(1.-ease((mix(u.x,1.-u.y,tall)-.16)/.48)));m=1.-(1.-m)*(1.-bar.y*(1.-ease(p.y/(bar.x*2.1)-.18)));
  m*=mix(.12,1.,other);float L=dot(c,vec3(.2126,.7152,.0722));vec3 held=c*.90/sqrt(1.+L*L*.81/(low*low)),lift=c+lamp*(sqrt(L*L+high*high)-L);return mix(c,mix(lift,held,ink),m);}
/* The look: deep blacks, shadows that lean to teal, light that leans to amber */
vec3 grade(vec3 c){vec3 x=pow(clamp(c/(1.+max(c-.75,0.)*.55),0.,1.),vec3(.4545));x=mix(x,x*x*(3.-2.*x),.42);float l=dot(x,vec3(.3,.59,.11)),d=(1.-l)*(1.-l);x=mix(vec3(l),x,1.08);x+=vec3(-.020,.004,.016)*d*l*3.*warm;x*=mix(vec3(1.),vec3(1.045,1.,.925),smoothstep(.35,.95,l)*warm);return pow(max(x,0.),vec3(2.2));}
void main(){vec4 s=texture2D(t,clamp(u,vec2(.001),vec2(.999))*k);vec4 bb=texture2D(b,clamp(u,vec2(.002),vec2(.998)));vec3 c=s.rgb,bl=bb.rgb;/* a long lens in the wordless close-ups: the world behind goes soft, Musu stays sharp */c=mix(c,bl/max(bb.a,.05),dof*clamp(s.a,0.,1.));c+=max(bl-.70,0.)*.62*vec3(1.10,.96,.82);c=flag(c,u,clamp(s.a,0.,1.));
vec2 v=u-.5;c*=1.-dot(v,v)*.72;c=grade(c);if(fade>.001)c=mix(c,texture2D(old,(u-.5)*zoom+.5).rgb,fade);c+=(hs(gl_FragCoord.xy+fract(time)*7.)-.5)*(.016*c+.0010);gl_FragColor=vec4(max(c,0.),1.);${END}` });
  let w = 4, h = 4; const pass = (mat, src, sw, sh2, dst, k = 1) => { mesh.material = mat; mat.uniforms.t.value = src.texture; mat.uniforms.h.value.set(0.5 / sw, 0.5 / sh2).multiplyScalar(mat === lift ? 1 : 2); mat.uniforms.k.value = k; R.setRenderTarget(dst); R.render(sc, cam); };
  return {
    U, main, get w() { return Math.floor(w * U.k.value); }, get h() { return Math.floor(h * U.k.value); },
    size(pw, ph, cw, ch) { w = pw; h = ph; main.setSize(w, h); old.setSize(w, h); lv.forEach((r, i) => r.setSize(Math.ceil(w / 2 ** (i + 1)), Math.ceil(h / 2 ** (i + 1)))); up[0].setSize(lv[2].width, lv[2].height); up[1].setSize(lv[1].width, lv[1].height); U.res.value.set(cw, ch); this.scale(U.k.value); },
    /* Draw the scene smaller inside the same texture: no reload, no visible jump */
    scale(k) { U.k.value = k; main.viewport.set(0, 0, Math.floor(w * k), Math.floor(h * k)); main.scissor.copy(main.viewport); },
    /* Remember the finished picture, so the next shot can dissolve out of it */
    keep() { U.fade.value = 0; mesh.material = last; R.setRenderTarget(old); R.render(sc, cam); R.setRenderTarget(null); },
    draw() { pass(first, main, w * U.k.value, h * U.k.value, lv[0], U.k.value); for (let i = 1; i < 4; i++) pass(down, lv[i - 1], lv[i - 1].width, lv[i - 1].height, lv[i]); pass(lift, lv[3], lv[3].width, lv[3].height, up[0]); pass(lift, up[0], up[0].width, up[0].height, up[1]); mesh.material = last; R.setRenderTarget(null); R.render(sc, cam); },
  };
}
