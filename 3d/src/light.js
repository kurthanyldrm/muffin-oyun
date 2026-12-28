// One cheap lighting model for the whole house: wall lamps are found by arithmetic
// (one every 11 m, alternating sides), so any number of them costs the same.
import * as T from 'three';
// The colours of the film. After the usual film curve: shadows lean towards petrol, lights towards warm paper, black is never
// quite black and the middle gets a little more bite, as on an old print. It is part of every material, so it costs one line of arithmetic
T.ShaderChunk.tonemapping_pars_fragment=T.ShaderChunk.tonemapping_pars_fragment.replace(/vec3 CustomToneMapping\(\s*vec3 color\s*\)\s*\{[^}]*\}/,`vec3 CustomToneMapping(vec3 color){vec3 c=ACESFilmicToneMapping(color);float l=dot(c,vec3(.3,.59,.11));
c=mix(vec3(l),c,1.05);c*=mix(vec3(.88,1.0,1.05),vec3(1.05,1.0,.91),smoothstep(.0,.30,l));c+=vec3(.0012,.0026,.0032)*(1.-l);return c*mix(.90,1.06,smoothstep(.03,.4,l));}`);
// lite: for phones with a weak graphics chip. Set before the first material is made
export const OPT={lite:false};
// how finely round things are cut
export const cut=n=>OPT.lite?Math.max(5,Math.round(n*.66)):n;
export const HALF=3.3,WALL=4.4,EDGE=WALL-HALF,CEIL=5.8,GAP=11,FIRST=5.5;
export const G={uKey:{value:new T.Vector3()},uTime:{value:0},uWind:{value:0},uF:{value:1},uPuff:{value:1},uGrain:{value:null},uRes:{value:new T.Vector2(1,1)}};
export const frame=()=>({uSeg:{value:new T.Matrix4()},uLen:{value:40},uS0:{value:0},uLamp:{value:new T.Color('#ffd49a')},uAmb:{value:new T.Color('#6b5f55')},uRim:{value:new T.Color('#cbb89a')},uDark:{value:new T.Color('#120d09')}});
export const actor=frame();
// shared by both shaders: figures and fur use it per vertex, rooms per pixel
const LAMPS=`
#define F0 ${FIRST.toFixed(1)}
#define G0 ${GAP.toFixed(1)}
#define H0 ${HALF.toFixed(1)}
#define W0 ${(WALL-.62).toFixed(2)}
uniform vec3 uLamp,uAmb;uniform float uLen,uS0,uAmbK,uMirror;vec3 P,N,E,Rf;float gl;
#ifdef THIN
vec3 thru=vec3(0.);
#endif
#ifdef RELIEF
vec3 from=vec3(0.);
#endif
vec3 M=vec3(0.);vec3 lamp(vec3 lp,float k,float R){vec3 d=lp-P;float r=length(d);float a=max(0.,1.-r/R);if(a<=0.)return vec3(0.);d/=r;float nd=dot(N,d),s=0.;
#ifdef RELIEF
from+=d*(a*a*k/(1.+r*r*.11));
#endif
#ifdef THIN
{float t=max(0.,-dot(E,normalize(d+N*.35)));thru+=uLamp*(a*a*k/(1.+r*r*.11))*t*t*t;}
#endif
#ifndef VLIT
s=pow(max(dot(N,normalize(d+E)),0.),42.)*gl*2.2;if(uMirror>0.){vec3 q=cross(d,Rf)*r;q.y*=.55;M+=uLamp*exp(-dot(q,q)*2.6)*a*.16*step(0.,dot(d,Rf));}
#endif
return uLamp*(a*a*k/(1.+r*r*.11))*(max(0.,(nd+.28)/1.28)+s);}
vec3 light(vec3 key){vec3 l=uAmb*uAmbK*mix(vec3(.62,.5,.4),vec3(1.,1.,1.),N.y*.5+.5);
#ifndef FREE
float k0=floor((-P.z-F0)/G0+.5);
for(int i=-1;i<2;i++){float k=k0+float(i),s=F0+G0*k;if(s>uS0&&s<uLen-2.)l+=lamp(vec3(mod(k,2.)<.5?-W0:W0,3.55,-s),5.6,12.5);}
l+=lamp(vec3(0.,4.3,-(uLen+H0)),6.5,13.);if(uS0>=0.)l+=lamp(vec3(0.,4.3,H0),6.5,13.);
#endif
vec3 M0=M;l+=lamp(key,1.5,8.);M=M0;return l;}
`;
const VS=`
#include <common>
#include <skinning_pars_vertex>
uniform mat4 uSeg;uniform vec3 uKey;varying vec3 vP,vN,vV,vK,vC;varying vec2 vU;varying float vG;attribute float aGloss;
#ifdef DETAIL
varying vec2 vO;
#endif
#ifdef VLIT
varying vec3 vL;varying vec2 vF;uniform float uRimK;
#ifdef RELIEF
varying vec3 vD;
#endif
${LAMPS}
#endif
#ifdef FUR
attribute float furLen;uniform float uK,uTime,uWind,uPuff;
#ifdef REAL
attribute vec3 comb;varying vec3 vQ;
#endif
varying vec3 vBase;varying float vLen;
#ifdef THIN
float ear(vec3 p){return smoothstep(1.10,1.22,p.y+abs(p.x)*.25)*step(p.z,-.3)*step(.12,abs(p.x));}
#endif
#endif
void main(){
vec3 objectNormal=normal,transformed=position;vC=vec3(1.);
#ifdef USE_COLOR
vC=color;
#endif
#ifdef USE_INSTANCING_COLOR
vC*=instanceColor;
#endif
#ifdef DETAIL
vO=vec2(position.x+position.z*.73,position.y+position.z*.41)*.42;
#endif
#ifdef FUR
vBase=position;vLen=furLen;
#ifdef REAL
vQ=position*178.;vQ+=1.1*sin(vQ.yzx*.29+1.7);
{float L=.043*furLen*uK*(1.+(uPuff-1.)*1.6);transformed+=(normal*(1.-.32*uK*(2.-uPuff))+comb*uK*1.05*(2.-uPuff))*L;}
#else
float L=.062*furLen*uK*uPuff;transformed+=normal*L+vec3(0.,-.35*uK*L,(.55+uWind)*L+sin(uTime*9.+position.y*9.)*.12*L);
#endif
#endif
#ifdef USE_SKINNING
#include <skinbase_vertex>
#include <skinnormal_vertex>
#include <skinning_vertex>
#endif
vec4 w=vec4(transformed,1.);vec3 n=objectNormal;
#ifdef USE_INSTANCING
w=instanceMatrix*w;n=mat3(instanceMatrix)*n;
#endif
w=modelMatrix*w;n=mat3(modelMatrix)*n;mat3 S=mat3(uSeg);
vP=(uSeg*w).xyz;vN=S*n;vV=S*(cameraPosition-w.xyz);vK=(uSeg*vec4(uKey,1.)).xyz;vU=uv;vG=aGloss;
#ifdef VLIT
P=vP;N=normalize(vN);
#ifdef THIN
E=normalize(vV);
#endif
vL=light(vK);
#ifdef RELIEF
vD=from;
#endif
#ifdef THIN
vL+=thru*(ear(position)*vec3(2.6,.55,.34)+uK*uK*vec3(.62,.5,.38)); // lamps shine through the ears, pink, and light up the tips of the fur
#endif
#ifdef DETAIL
vL*=mix(.52,1.,smoothstep(-.1,1.2,P.y)); // darker towards the floor it stands on
#endif
{float D=length(vV);vec3 E2=vV/D;vF=vec2(exp(-pow(D*.0135,2.2)),pow(1.-max(dot(N,E2),0.),3.)*uRimK);
#ifdef SURF
float e=min(min(${WALL.toFixed(1)}-abs(vP.x)+step(.5,abs(N.x))*9.,abs(vP.y)+step(.5,abs(N.y))*9.),${CEIL.toFixed(1)}-vP.y+step(.5,abs(N.y))*9.);vL*=.42+.58*smoothstep(0.,1.1,e);
#endif
}
#endif
gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`
#include <common>
varying vec3 vP,vN,vV,vK,vC;varying vec2 vU;varying float vG;
uniform vec3 uCol,uEmit,uRim,uDark;uniform float uTime;
#ifdef DETAIL
varying vec2 vO;uniform sampler2D uGrain;
#endif
#ifdef EDGE_DARK
uniform vec2 uRes;
#endif
uniform float uGloss;
#ifndef VLIT
uniform float uRimK;
#endif
#ifdef VLIT
varying vec3 vL;varying vec2 vF;vec3 N,E;
#ifdef MIRROR
uniform vec3 uLamp;uniform float uLen,uS0;
#endif
#ifdef RELIEF
uniform sampler2D uRel;varying vec3 vD;
#endif
#ifdef REFL
uniform sampler2D uRoom;uniform mat4 uRoomM;uniform float uRoomK;
#endif
#else
${LAMPS}
#endif
#ifdef MAP
uniform sampler2D uMap;
#endif
#ifdef FUR
uniform float uK,uF;varying vec3 vBase;varying float vLen;
#ifdef REAL
varying vec3 vQ;
#endif

float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
#endif
void main(){
#if !defined(VLIT) || defined(MIRROR)
N=normalize(vN);float dist=length(vV);E=vV/dist;
#endif
vec3 c=vC*uCol;
#ifdef MAP
c*=texture2D(uMap,vU).rgb;
#endif
#ifdef DETAIL
{vec3 z=texture2D(uGrain,vO).rgb;
#if DETAIL==1
c*=.72+.42*z.g+.14*z.r;
#elif DETAIL==2
c*=.78+.26*texture2D(uGrain,vO*5.).b+.2*z.r;
#else
c*=.94+.12*z.r;
#endif
}
#endif
#ifdef FUR
#ifdef REAL
{if(uK>0.&&vLen<.03)discard;vec3 q=vQ+.5*sin(vQ.zxy*.77),i=floor(q);float a=h31(i),b=h31(i+17.3),e=h31(i+41.9);vec3 f=fract(q)-.5-(vec3(a,b,e)-.5)*.5;
if(uK>0.&&(uK>.5+.52*e||length(f)>.60*(1.12-uK*.92)))discard; // tapering hairs of different length, none of them in line
float toe=vBase.y<.105?smoothstep(.0075,.002,abs(abs(abs(vBase.x)-(vBase.z<0.?.17:.2))-.026)-.0)*step(vBase.z<0.?-vBase.z:.72-vBase.z,vBase.z<0.?1.:.33)*step(vBase.z<0.?.395:.36,vBase.z<0.?-vBase.z:.72-vBase.z)*smoothstep(.01,.05,vBase.y):0.;
c*=mix(.40,1.16,pow(uK,.75))*(.80+.40*b)*(1.-.6*toe);c+=c*smoothstep(.62,1.,uK)*a*.5;} // dark at the root, silver at the tip
#else
if(uK>0.){vec3 q=vBase*vec3(95.,95.,72.)*uF,f=fract(q)-.5;float h=h31(floor(q));if(vLen<.12||h<uK*.92||length(f)>.64*(1.15-uK))discard;}
c*=(.5+.75*uK)*(.92+.16*h31(floor(vBase*17.)));
#endif
#endif
#ifdef VLIT
vec3 l=vL,M=vec3(0.);
#ifdef RELIEF
vec3 rl=texture2D(uRel,vU).rgb;vec2 ln=rl.rg*2.-.996;vec3 dn=vec3(ln.x,0.,-ln.y);l=max(l+uLamp*(dot(dn,vD)*.78),0.);float gls=rl.b;
#else
vec3 dn=vec3(0.);float gls=.45;
#endif
#ifdef MIRROR
{vec3 R=reflect(-E,normalize(vec3(0.,1.,0.)+dn*.5));float k0=floor((-vP.z-${FIRST.toFixed(1)})/${GAP.toFixed(1)}+.5);
#ifdef LITE
for(int i=0;i<1;i++)
#else
for(int i=0;i<2;i++)
#endif
{float k=k0+float(i),s=${FIRST.toFixed(1)}+${GAP.toFixed(1)}*k;if(s>uS0&&s<uLen-2.){vec3 q=cross(vec3(mod(k,2.)<.5?${-(WALL-.62)}:${WALL-.62},3.55,-s)-vP,R);q.y*=.55;M+=uLamp*exp(-dot(q,q)*2.6)*.22*gls*step(.3,vG);}}}
#endif
#else
P=vP;gl=uGloss+vG;Rf=reflect(-E,N);vec3 l=light(vK);
#endif
#if defined(SURF) && !defined(VLIT)
float e=min(min(${WALL.toFixed(1)}-abs(vP.x)+step(.5,abs(N.x))*9.,abs(vP.y)+step(.5,abs(N.y))*9.),${CEIL.toFixed(1)}-vP.y+step(.5,abs(N.y))*9.);l*=.42+.58*smoothstep(0.,1.1,e);
#endif
#ifdef VLIT
float rim=vF.y;
#else
float rim=pow(1.-max(dot(N,E),0.),3.)*uRimK;
#endif
c=c*l+M+uRim*rim+uEmit;
#ifdef VLIT
c=mix(uDark,c,vF.x);
#else
c=mix(uDark,c,exp(-pow(dist*.0135,2.2)));
#endif
#ifdef EDGE_DARK
{vec2 e=gl_FragCoord.xy/uRes-.5;c*=1.-smoothstep(.2,.72,dot(e,e)*1.6)*.5;}
#endif
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
#ifdef REFL
{vec4 q=uRoomM*vec4(vP,1.);vec2 u=q.xy/q.w+dn.xz*vec2(.05,.09);float f=(.10+.95*pow(1.-max(E.y,0.),3.))*(.4+.6*gls)*uRoomK*(1.-.8*smoothstep(-2.6,1.2,vP.z));gl_FragColor.rgb=mix(gl_FragColor.rgb,textureLod(uRoom,u,.8+1.6*(1.-gls)).rgb,min(f,.75));} // the room in the polish
#endif
gl_FragColor.rgb+=(fract(sin(dot(gl_FragCoord.xy+fract(uTime)*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.03; // film grain
}`;
export function lit(o={}){const d={};for(const k of['FUR','REAL','MAP','SURF','FREE','VLIT','MIRROR','RELIEF','REFL','DETAIL'])if(o[k])d[k]=o[k];if(o.FUR||o.FREE)d.VLIT=1;if(OPT.lite)d.LITE=1;else if(o.FUR)d.THIN=1;else if(o.SURF)d.EDGE_DARK=1;const f=o.frame||actor;
  return new T.ShaderMaterial({defines:d,vertexShader:VS,fragmentShader:FS,vertexColors:!!o.vc,uniforms:{...G,...f,uCol:{value:new T.Color(o.color||'#fff')},uEmit:{value:new T.Color(o.emit||'#000').multiplyScalar(o.emitK??1)},uGloss:{value:o.gloss||0},uRimK:{value:o.rim??.04},uAmbK:{value:o.amb??1},uMirror:{value:0},uK:{value:o.k||0},uMap:{value:o.MAP||null},...(o.RELIEF?{uRel:{value:null}}:{}),...(o.REFL?{uRoom:{value:null},uRoomM:{value:new T.Matrix4()},uRoomK:{value:0}}:{})}});}
