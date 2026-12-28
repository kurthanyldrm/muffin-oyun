// Shadows on the floor. A shadow is taken by looking from the lamp at whatever stands in its light: that gives a small picture
// of its outline, which also remembers how high above the floor the edge was. Near the floor the edge stays sharp, further up it
// goes soft, as with a real lamp. Muffin and whoever chases her get a new one in every frame; things that never move get
// theirs once, and from then on it is an ordinary picture that costs nothing extra.
import * as T from 'three';
export const LIVE=2,STILL=3; // which things throw a shadow: layers of the scene
const TOP=4; // heights are kept as a part of this, in metres
const VS=`#include <common>
#include <skinning_pars_vertex>
varying float h;uniform float uFloor,uFat;void main(){vec3 transformed=position,objectNormal=normal;
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#endif
transformed+=objectNormal*uFat;vec4 w=modelMatrix*vec4(transformed,1.);h=clamp((w.y-uFloor)/${TOP.toFixed(1)},0.,1.);gl_Position=projectionMatrix*w;}`;
const outline=()=>new T.ShaderMaterial({side:T.DoubleSide,blending:T.NoBlending,uniforms:{uFloor:{value:0},uFat:{value:0}},vertexShader:VS,fragmentShader:'varying float h;void main(){gl_FragColor=vec4(h,0.,0.,1.);}'});
// how much light is missing at a place: first ask roughly what is above it and how high, then look around as wide as that height asks for
const SOFT=`uniform sampler2D uT;uniform vec2 uSize;uniform float uPx;
float soft(vec2 u,float wide){vec2 b=textureLod(uT,u,3.2).ra+textureLod(uT,u,4.6).ra*.35;if(b.y<.004)return 0.;float h=b.x/b.y*${TOP.toFixed(1)},r=(.03+h*.14)*wide;vec2 k=r/uSize;float l=max(0.,log2(r*uPx*.9)),s=0.;
s+=textureLod(uT,u,l).a*1.5;s+=textureLod(uT,u+k*vec2(.92,.38),l).a;s+=textureLod(uT,u+k*vec2(-.38,.92),l).a;s+=textureLod(uT,u+k*vec2(-.92,-.38),l).a;s+=textureLod(uT,u+k*vec2(.38,-.92),l).a;
return s/5.5*mix(1.,.74,clamp(h*.7,0.,1.));}`;
const INK='vec3(.005,.003,.002)';
export function makeShade(R){
  const cam=new T.Camera(),S=new T.Scene(),far=new T.Vector3(),cast=[outline(),outline()],q=new T.Mesh(new T.PlaneGeometry(2,2)),flat=new T.Scene().add(q);q.frustumCulled=false;cam.matrixWorldAutoUpdate=false;S.matrixWorldAutoUpdate=false;
  const pic=(n,mip=true)=>new T.WebGLRenderTarget(n,n,{depthBuffer:mip,stencilBuffer:false,generateMipmaps:mip,minFilter:mip?T.LinearMipmapLinearFilter:T.LinearFilter,magFilter:T.LinearFilter});
  const clear=new T.Color();
  function aside(f){const rt=R.getRenderTarget(),a=R.getClearAlpha(),auto=R.autoClear;R.getClearColor(clear);R.setClearColor(0,0);R.autoClear=false;f();R.autoClear=auto;R.setClearColor(clear,a);R.setRenderTarget(rt);}
  // take the outline of `things` with the lamp at L on the floor at height y, for the rectangle around (x,z) that is 2a wide and 2b deep
  function take(rt,things,layer,L,y,x,z,a,b,fat=0){const H=L.y-y,m=cam.projectionMatrix;
    // a point p lands at L+(p-L)*H/(L.y-p.y); written with w=L.y-p.y that is a plain matrix. Depth grows with the height, so what is nearest to the floor counts
    const w0=H+.3,w1=H-Math.min(5,H*.9),B=1.98/(1/w1-1/w0),A=-.99-B/w0;
    m.set(H/a,-(L.x-x)/a,0,((L.x-x)*L.y-L.x*H)/a, 0,-(L.z-z)/b,H/b,((L.z-z)*L.y-L.z*H)/b, 0,-A,0,A*L.y+B, 0,-1,0,L.y);
    cam.projectionMatrixInverse.copy(m).invert();cam.layers.set(layer);R.setRenderTarget(rt);R.clear();
    for(const skin of[0,1]){S.children=things.filter(o=>!!o.userData.skin===!!skin);if(!S.children.length)continue;const c=cast[skin];c.uniforms.uFloor.value=y;c.uniforms.uFat.value=skin?fat:0;S.overrideMaterial=c;R.render(S,cam);}S.children=[];}
  // ---- in every frame
  const geo=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
  class Moving{ // one runner's shadow, w metres wide, h high, and long from f in front of its middle to l behind it
    constructor(thing,w,f,l,h,fat=0){this.o=thing;this.w=w;this.f=f;this.l=l;this.h=h;this.fat=fat;this.rt=pic(256);this.dir=new T.Vector3(0,1,0);this.on=false;
      this.m=new T.Mesh(geo,new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uT:{value:this.rt.texture},uSize:{value:new T.Vector2(1,1)},uPx:{value:64},uK:{value:.8},uAt:{value:new T.Vector4(0,0,1,0)},uCut:{value:new T.Vector4(-99,99,-99,99)}},
        vertexShader:'varying vec2 u,p;uniform vec4 uAt;void main(){u=vec2(uv.x,1.-uv.y);vec4 w=modelMatrix*vec4(position,1.);vec2 d=w.xz-uAt.xy;p=vec2(d.x*uAt.z+d.y*uAt.w,d.x*uAt.w-d.y*uAt.z);gl_Position=projectionMatrix*viewMatrix*w;}',
        fragmentShader:`varying vec2 u,p;uniform float uK;uniform vec4 uCut;${SOFT}
void main(){if(p.x<uCut.x||p.x>uCut.y||p.y<uCut.z||p.y>uCut.w)discard;float a=soft(u,1.);if(a<.004)discard;gl_FragColor=vec4(${INK},a*uK);
#include <colorspace_fragment>
}`}));this.m.renderOrder=1;this.m.frustumCulled=false;this.m.visible=false;}
    // y: height of the floor; lamps: [x,y,z,strength]; k: how dark; the outline is taken here, the floor shows it later
    draw(y,lamps,k,dt,turn){const o=this.o.position,d=far.set(0,.02,0);for(const[lx,ly,lz,s]of lamps){const x=lx-o.x,h=ly-y,z=lz-o.z,r=Math.hypot(x,h,z),a=Math.max(0,1-r/13),w=s*a*a/(1+r*r*.11)/r;d.x+=x*w;d.y+=h*w;d.z+=z*w;}
      const f=Math.hypot(d.x,d.z),most=d.y*.95;if(f>most){d.x*=most/f;d.z*=most/f;}d.normalize();if(!this.on||dt>.5)this.dir.copy(d);else this.dir.lerp(d,1-Math.exp(-7*dt)).normalize();this.on=true;
      // the box around the figure, thrown on the floor
      const D=this.dir,sx=-D.x/D.y,sz=-D.z/D.y,hy=Math.max(0,o.y-y),top=hy+this.h,C=Math.cos(turn),Z=Math.sin(turn),c=Math.abs(C),s=Math.abs(Z),L=this.f+this.l,ax=(c*this.w+s*L)/2,az=(s*this.w+c*L)/2,pad=.12+top*.09,mx=o.x+Z*(this.l-this.f)/2,mz=o.z+C*(this.l-this.f)/2,
        x0=Math.min(sx*hy,sx*top)-ax-pad,x1=Math.max(sx*hy,sx*top)+ax+pad,z0=Math.min(sz*hy,sz*top)-az-pad,z1=Math.max(sz*hy,sz*top)+az+pad,x=mx+(x0+x1)/2,z=mz+(z0+z1)/2,a=(x1-x0)/2,b=(z1-z0)/2;
      far.copy(D).multiplyScalar(30/D.y);far.x+=o.x;far.z+=o.z;far.y+=y;take(this.rt,[this.o],LIVE,far,y,x,z,a,b,this.fat);
      const m=this.m,u=m.material.uniforms;m.position.set(x,y+.024,z);m.scale.set(2*a,1,2*b);u.uSize.value.set(2*a,2*b);u.uPx.value=256/Math.max(2*a,2*b);u.uK.value=k;m.visible=true;}
    hide(){this.m.visible=this.on=false;}}
  // ---- once. Several lamps, each with the part of the light that it gives to every spot of the floor
  const once=new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneFactor,blendSrcAlpha:T.OneFactor,blendDstAlpha:T.OneFactor,uniforms:{uT:{value:null},uSize:{value:new T.Vector2()},uPx:{value:64},uL:{value:new T.Vector4()},uAll:{value:Array.from({length:4},()=>new T.Vector4())},uA:{value:new T.Vector4()},uW:{value:1}},
    vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader:`varying vec2 u;uniform vec4 uL,uA,uAll[4];uniform float uW;${SOFT}
float part(vec4 l,vec2 p){float r=length(vec3(p.x-l.x,l.y,p.y-l.z)),a=max(0.,1.-r/13.);return a*a*l.w/(1.+r*r*.11)*l.y/r;}
void main(){vec2 p=uA.xy+(u*2.-1.)*uA.zw;float k=1.;if(uL.w>0.){float all=.18;for(int i=0;i<4;i++)all+=part(uAll[i],p);k=part(uL,p)/all;}gl_FragColor=vec4(1.,1.,1.,uW*k*soft(u,1.3));}`});
  function still(rt,big,things,lamps,x,z,a,b,y=0){aside(()=>{R.setRenderTarget(rt);R.clear();for(const o of things){o.updateWorldMatrix(true,true);o.traverse(m=>{if(m.isMesh&&!m.material.transparent&&m.userData.k!=='glow'&&m.userData.k!=='kilim')m.layers.enable(STILL);else m.layers.disable(STILL);});}
    const u=once.uniforms;q.material=once;u.uAll.value.forEach((v,i)=>{const l=lamps[i];if(l)v.set(l[0],l[1],l[2],l[3]);else v.set(0,1,0,0);});for(const[lx,ly,lz,s,w]of lamps){take(big,things,STILL,far.set(lx,ly,lz),y,x,z,a,b);u.uT.value=big.texture;u.uSize.value.set(2*a,2*b);u.uPx.value=big.width/Math.max(2*a,2*b);u.uL.value.set(lx,ly,lz,s);u.uA.value.set(x,z,a,b);u.uW.value=w;cam.layers.set(0);R.setRenderTarget(rt);R.render(flat,cam);}});}
  let big=null;
  return{Moving,aside,get big(){return big;},
    // the shadow of one thing standing at the origin, lit from the side: a flat piece to lay under it
    under(o,tilt=.42){const B=new T.Box3().setFromObject(o),e=.28,H=Math.min(B.max.y,2.4),x0=B.min.x-e,x1=B.max.x+e+H*tilt*.6,z0=B.min.z-e,z1=B.max.z+e,a=(x1-x0)/2,b=(z1-z0)/2,x=(x0+x1)/2,z=(z0+z1)/2,rt=pic(128,false);big??=pic(512);
      still(rt,big,[o],[[x-tilt*9,9,z,0,.62],[x,14,z,0,.3]],x,z,a,b);const mat=new T.MeshBasicMaterial({map:rt.texture,color:new T.Color(.005,.003,.002),transparent:true,depthWrite:false,opacity:.95});
      return()=>{const m=new T.Mesh(geo,mat);m.scale.set(2*a,1,-2*b);m.position.set(x,.02,z);m.renderOrder=1;return m;};},
    // everything that stands in a room, on one sheet as big as its floor
    room(sheet,things,lamps,x,z,a,b){big??=pic(512);sheet??=pic(512,false);still(sheet,big,things,lamps,x,z,a,b);return sheet;},
    sheet(rt,x,z,a,b,y){const m=new T.Mesh(geo,new T.MeshBasicMaterial({map:rt.texture,color:new T.Color(.005,.003,.002),transparent:true,depthWrite:false}));m.scale.set(2*a,1,-2*b);m.position.set(x,y,z);m.renderOrder=1;return m;}};
}
