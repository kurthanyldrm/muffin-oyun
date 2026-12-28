// Sky, clouds, quilt road, props. Every prop is one merged mesh with vertex colours.
import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from './rbox.js';
import {lit,frame,actor,G as U,HALF,WALL,EDGE,CEIL,GAP,FIRST,cut,OPT} from './light.js';
export {HALF,WALL,EDGE,CEIL,GAP,FIRST};
import {LANE,ROAD} from './sim.js';
export {LANE,ROAD};
import {THEMES,HOME_THEME,themeOf,canvasTex,BIG,floorJob,reliefJob,reliefTex,wallTex,artTex,grainTex,kilimTex} from './walls.js';
export {THEMES,HOME_THEME,themeOf,canvasTex};
const radial=()=>canvasTex(128,128,(g,W)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.18,'rgba(255,255,255,.55)');q.addColorStop(.5,'rgba(255,255,255,.14)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,W,W);});
const blobTex=()=>canvasTex(64,64,(g,W)=>{const q=g.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'rgba(0,0,0,.85)');q.addColorStop(.5,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,W,W);});

export const mats={};let tex;const rugs={},papers={},pool=[];
export function makeMats(){
  tex={art:artTex(),halo:radial()};U.uGrain.value=grainTex();
  for(const[k,o]of Object.entries(KIND))mats[k]=lit({vc:1,VLIT:1,amb:1.3,...o,...(k==='art'?{MAP:tex.art}:{})});mats.view=new T.MeshBasicMaterial({map:tex.art,color:'#c9c9c9'});mats.kilim=lit({MAP:kilimTex(),VLIT:1,vc:1});
  mats.glow=new T.MeshBasicMaterial({vertexColors:true});
  const soft={...frame()};soft.uAmb.value.set('#9a8c78');soft.uRim.value.set('#ffe2b4');mats.free=lit({vc:1,FREE:1,amb:1.5,rim:.12,frame:soft});mats.fluff=lit({FREE:1,amb:1.6,frame:soft});
  mats.halo=new T.PointsMaterial({map:tex.halo,size:3.4,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.3,color:'#ffdca4'});
  mats.blob=new T.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,opacity:.8});

  mats.bubble=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(vec3(.75,.85,.9)*f*.5,1.);}'});
  const im=new Image();im.onload=()=>document.fonts.load('400 62px S','İZMİR').catch(()=>{}).then(()=>{const t=artTex(im);tex.art.image=t.image;tex.art.needsUpdate=true;});im.src='PHOTO';
}
const KIND={prop:{DETAIL:1},fabric:{DETAIL:2},shiny:{gloss:.55,DETAIL:3},art:{}};
const paper=th=>papers[th.wall]??=wallTex(th.wall),drawFloor=th=>canvasTex(BIG(),BIG(),(g,W)=>{for(const _ of floorJob(th,g,W));}),reliefs={},relief=th=>reliefs[th.floor]??=reliefTex((g,W)=>{for(const _ of reliefJob(th,g,W));});
export function segMats(ti,th=THEMES[ti]){ // material set bound to one stretch of corridor
  let m=pool.pop();if(!m){const f=frame();m={f,floor:lit({frame:f,vc:1,SURF:1,VLIT:1,MIRROR:1,RELIEF:OPT.lite?0:1,MAP:tex.art,rim:0}),wall:lit({frame:f,vc:1,SURF:1,VLIT:1,MAP:tex.art,rim:0}),trim:lit({frame:f,vc:1,SURF:1,VLIT:1,rim:0})};for(const[k,o]of Object.entries(KIND))m[k]=lit({frame:f,vc:1,VLIT:k==='shiny'?0:1,...o,...(k==='art'?{MAP:tex.art}:{})});
    m.item={};for(const[k,o]of Object.entries(KIND))m.item[k]=lit({frame:f,vc:1,VLIT:k==='shiny'?0:1,...o,...(k==='art'?{MAP:tex.art}:{}),amb:1.35});} // a little more light on what is in the way
  m.wall.uniforms.uMap.value=paper(th);m.floor.uniforms.uMirror.value=1;m.floor.uniforms.uMap.value=rugs[th.floor]??=drawFloor(th);if(!OPT.lite)m.floor.uniforms.uRel.value=relief(th);light(m.f,th,1);return m;}
// draw the floors ahead of time while the player is in the living room, at most `ms` per call so no frame is late.
// A run that starts before this is done goes on with it, the next corridor first.
let job=null;const raw=th=>!OPT.lite&&!reliefs[th.floor];export const ready=ti=>!!rugs[THEMES[ti].floor]&&!raw(THEMES[ti])&&!!papers[THEMES[ti].wall];export function warm(R,ms=3,first=-1){
  const left=i=>!rugs[THEMES[i].floor]||raw(THEMES[i])||!papers[THEMES[i].wall];if(!job){const i=first>=0&&left(first)?first:THEMES.findIndex((_,k)=>left(k));if(i<0)return false;const th=THEMES[i];if(!papers[th.wall]){R.initTexture(paper(th));return true;}
    const c=document.createElement('canvas'),rel=!!rugs[th.floor],n=rel?1024:BIG();c.width=c.height=n;job={k:th.floor,c,rel,it:(rel?reliefJob:floorJob)(th,c.getContext('2d'),n)};}
  const t=performance.now();while(performance.now()-t<ms)if(job.it.next().done){const put=g=>g.drawImage(job.c,0,0);if(job.rel){if(!reliefs[job.k])R.initTexture(reliefs[job.k]=reliefTex(put));}else if(!rugs[job.k])R.initTexture(rugs[job.k]=canvasTex(BIG(),BIG(),put));job=null;break;}
  return true;}
// the living room in other paper, on another floor. The drawings are the ones the corridors use, plus some that only the room has
export function dressRoom(m,{wall,floor}){const w={wall:wall||HOME_THEME.wall},f={floor:floor||HOME_THEME.floor};m.wall.uniforms.uMap.value=paper(w);m.floor.uniforms.uMap.value=rugs[f.floor]??=drawFloor(f);if(!OPT.lite)m.floor.uniforms.uRel.value=relief(f);}
const rugTex={};export const rugOf=k=>rugTex[k]??=kilimTex(k);
export const freeMats=m=>pool.push(m);
export function light(f,th,k){for(const[u,c]of[['uLamp','lamp'],['uAmb','amb'],['uRim','rim'],['uDark','dark']])f[u].value.lerp(hue(th[c]),k);}
// colours are read from their text once and then kept
const HUES={};export const hue=c=>HUES[c]??=new T.Color(c);
class Quads{constructor(cut=1.1){this.cut=cut;this.p=[];this.n=[];this.u=[];this.c=[];this.g=[];this.i=[];this.k=new T.Color();}
  add(a,b,c,d,n,col,gl=0,uv=[0,0,1,0,1,1,0,1],mul=1){const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),nu=Math.max(1,Math.round(len(a,b)/this.cut)),nv=Math.max(1,Math.round(len(a,d)/this.cut)),o=this.p.length/3;this.k.set(col).multiplyScalar(mul);
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,t=j/nv,w=[(1-s)*(1-t),s*(1-t),s*t,(1-s)*t];for(let k=0;k<3;k++)this.p.push(a[k]*w[0]+b[k]*w[1]+c[k]*w[2]+d[k]*w[3]);for(let k=0;k<2;k++)this.u.push(uv[k]*w[0]+uv[2+k]*w[1]+uv[4+k]*w[2]+uv[6+k]*w[3]);this.n.push(...n);this.c.push(this.k.r,this.k.g,this.k.b);this.g.push(gl);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=o+j*(nu+1)+i,w=q+nu+1;this.i.push(q,q+1,w+1,q,w+1,w);}}
  mesh(mat){const g=new T.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3],['aGloss',this.g,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(this.i);const m=new T.Mesh(g,mat);m.matrixAutoUpdate=false;m.renderOrder=1;return m;}} // rooms are drawn last, so nothing behind things gets shaded
// floor, walls, ceiling and mouldings of one stretch; s runs forward along -z
// with cap=true: only the corner behind the start, needed when the camera looks back
export function shell(seg,m,th,cap=false){
  const {len,cells,holes,dirs}=seg.data,F=new Quads(1.1),W=new Quads(.95),R=new Quads(2),s0=seg.s0,end=len+ROAD+EDGE;
  const fl=(x0,x1,a,b,gl,col='#fff')=>F.add([x0,0,-a],[x1,0,-a],[x1,0,-b],[x0,0,-b],[0,1,0],col,gl,[(x0+WALL)/8.8,a/8.8,(x1+WALL)/8.8,a/8.8,(x1+WALL)/8.8,b/8.8,(x0+WALL)/8.8,b/8.8]);
  // downstairs: a tiled room under every hole, so there is always something to see and to land on
  if(!cap&&holes.size){const rows=[...holes].map(h=>Math.floor(h/3)),lo=Math.max(0,Math.min(...rows)-5),hi=Math.min(cells,Math.max(...rows)+9),near=i=>rows.some(q=>i>=q-5&&i<=q+8),Y=-3.9;
    for(let i=lo;i<hi;i++)if(near(i)){for(let j=-2;j<2;j++)R.add([j*LANE,Y,-i*LANE],[(j+1)*LANE,Y,-i*LANE],[(j+1)*LANE,Y,-(i+1)*LANE],[j*LANE,Y,-(i+1)*LANE],[0,1,0],(i+j)&1?(th.open?'#d8cbb0':'#e4d8bd'):th.open?'#7d5a44':'#7d3b2e',.4,undefined,1.5);
      const a=-i*LANE,b=a-LANE;R.add([-WALL,Y,a],[-WALL,Y,b],[-WALL,-.3,b],[-WALL,-.3,a],[1,0,0],'#b89a6a',0,undefined,1.1);R.add([WALL,Y,b],[WALL,Y,a],[WALL,-.3,a],[WALL,-.3,b],[-1,0,0],'#b89a6a',0,undefined,1.1);}}
  // a wall runs from a to b (points on the floor plan), room on its left-hand normal n
  const wall=(a,b,n)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=L/2.9,at=(p,y,o=0)=>[p[0]+n[0]*o,y,p[1]+n[2]*o];W.add(at(a,0),at(b,0),at(b,CEIL),at(a,CEIL),n,'#fff',0,[0,0,u,0,u,1,0,1]);
    R.add(at(a,0,.07),at(b,0,.07),at(b,.32,.07),at(a,.32,.07),n,th.wood);R.add(at(a,.32,.07),at(b,.32,.07),at(b,.32),at(a,.32),[0,1,0],th.wood,.2,undefined,1.3);
    for(const[y,o]of[[CEIL-.3,.07],[CEIL-.16,.2]]){R.add(at(a,y,o),at(b,y,o),at(b,CEIL,o),at(a,CEIL,o),n,'#ddd3bc');R.add(at(b,y,o),at(a,y,o),at(a,y),at(b,y),[0,-1,0],'#cfc4aa',0,undefined,.8);}};
  if(cap){const z=ROAD+EDGE;fl(-WALL,WALL,-z,0,.55);wall([-WALL,z],[-WALL,-EDGE],[1,0,0]);wall([WALL,-EDGE],[WALL,z],[-1,0,0]);wall([WALL,z],[-WALL,z],[0,0,-1]);R.add([-WALL,CEIL,0],[WALL,CEIL,0],[WALL,CEIL,z],[-WALL,CEIL,z],[0,-1,0],'#cbbfa6',0,undefined,.85);return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];}
  if(s0<0)fl(-HALF,HALF,s0,0,.55);
  for(let j=0;j<3;j++){let i=0;const x=(j-1.5)*LANE;while(i<cells){if(holes.has(i*3+j)){i++;continue;}let k=i;while(k<cells&&!holes.has(k*3+j))k++;fl(x,x+LANE,i*LANE,k*LANE,.55);i=k;}}
  const oL=dirs.includes('L'),oR=dirs.includes('R');
  for(const s of[-1,1])fl(s<0?-WALL:HALF,s<0?-HALF:WALL,Math.min(s0,0),(s<0?oL:oR)?len-EDGE:len,.55); // the side corridor owns its own mouth
  fl(oL?-HALF:-WALL,oR?HALF:WALL,len,end,.55);
  // torn, lit edges around holes
  const D=-.55,ed='#a8703c';for(const h of holes){const i=Math.floor(h/3),j=h%3,x=(j-1.5)*LANE,a=i*LANE,b=a+LANE;const near=!holes.has((i-1)*3+j),far=!holes.has((i+1)*3+j);
    if(far)R.add([x,D,-b],[x+LANE,D,-b],[x+LANE,0,-b],[x,0,-b],[0,0,1],ed,0,undefined,1.5);
    if(near){ // striped warning tape on the last stretch of floor, bright enough for the dark
      for(let q=0;q<6;q++){const w=LANE/6,u=x+q*w;R.add([u,.014,-a+1.05],[u+w,.014,-a+1.05],[u+w,.014,-a+.04],[u,.014,-a+.04],[0,1,0],q&1?'#e8dcc4':'#b3261e',0,undefined,q&1?1.8:2.2);}}
    // side edges of a narrow ledge get the same yellow
    if(j>0&&!holes.has(h-1))R.add([x-.16,.014,-a],[x-.02,.014,-a],[x-.02,.014,-b],[x-.16,.014,-b],[0,1,0],'#c23a28',0,undefined,2);if(j<2&&!holes.has(h+1))R.add([x+LANE+.02,.014,-a],[x+LANE+.16,.014,-a],[x+LANE+.16,.014,-b],[x+LANE+.02,.014,-b],[0,1,0],'#c23a28',0,undefined,2);
    if(j===0||!holes.has(h-1))R.add([x,D,-a],[x,D,-b],[x,0,-b],[x,0,-a],[1,0,0],ed,0,undefined,1.6);
    if(j===2||!holes.has(h+1))R.add([x+LANE,D,-b],[x+LANE,D,-a],[x+LANE,0,-a],[x+LANE,0,-b],[-1,0,0],ed,0,undefined,1.6);}
  if(th.open){ // out on the roof: a snowy parapet instead of walls, nothing overhead
    const low=(a,b,n)=>{const at=(p,y,o=0)=>[p[0]+n[0]*o,y,p[1]+n[2]*o],H=.95;R.add(at(a,0),at(b,0),at(b,H),at(a,H),n,'#cbbfa6',0,undefined,.9);R.add(at(a,H,.12),at(b,H,.12),at(b,H,-.5),at(a,H,-.5),[0,1,0],'#b9ae9c',0,undefined,1.1);R.add(at(a,H-.16,.12),at(b,H-.16,.12),at(b,H,.12),at(a,H,.12),n,'#a89c88',0,undefined,1);
      R.add(at(b,H,-.5),at(a,H,-.5),at(a,-7,-.5),at(b,-7,-.5),n.map(v=>-v),'#8f8474',0,undefined,.7);};
    low([-WALL,-EDGE],[-WALL,-(oL?len-EDGE:end)],[1,0,0]);low([WALL,-(oR?len-EDGE:end)],[WALL,-EDGE],[-1,0,0]);low([-WALL,-end],[WALL,-end],[0,0,1]);return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];}
  // seen from the roof, this house needs an outside: brick, lit windows and a snowy eave on the side the player comes from
  if(seg.data.face){const f=seg.data.face,x=f*(WALL+.35),n=[f,0,0],q=(a,b,y0,y1,c,k,o=0)=>{const X=x+f*o,A=f<0?[X,y0,-a]:[X,y0,-b],B=f<0?[X,y0,-b]:[X,y0,-a];R.add(B,A,[A[0],y1,A[2]],[B[0],y1,B[2]],n,c,0,undefined,k);};
    q(EDGE,len+ROAD,-7,CEIL+.6,'#8f8474',7);for(let s=5;s<len-3;s+=5.5){q(s,s+1.7,1.6,3.9,'#ffcf8a',34,.03);q(s-.15,s+1.85,1.35,1.6,'#cfc4ae',7,.12);}q(EDGE,len+ROAD,CEIL+.5,CEIL+1,'#a5573c',7,.3);}
  const st=s0<0?s0:EDGE;wall([-WALL,-st],[-WALL,-(oL?len-EDGE:end)],[1,0,0]);wall([WALL,-(oR?len-EDGE:end)],[WALL,-st],[-1,0,0]);wall([-WALL,-end],[WALL,-end],[0,0,1]);if(s0<0)wall([WALL,-s0],[-WALL,-s0],[0,0,-1]);
  {const top=(x0,x1,a,b)=>R.add([x0,CEIL,-b],[x1,CEIL,-b],[x1,CEIL,-a],[x0,CEIL,-a],[0,-1,0],'#cbbfa6',0,undefined,.85),m=len-EDGE;top(-WALL,WALL,Math.min(s0,0),m);top(oL?-HALF:-WALL,oR?HALF:WALL,m,end);}
  return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];
}
const E=new T.Euler(),Q=new T.Quaternion(),M=new T.Matrix4();
function part(g,color,p=[0,0,0],r=[0,0,0],s=1,gain=1){
  g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  const sc=Array.isArray(s)?s:[s,s,s];g.applyMatrix4(M.compose(new T.Vector3(...p),Q.setFromEuler(E.set(...r)),new T.Vector3(...sc)));
  const c=new T.Color(color),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r*gain;a[i*3+1]=c.g*gain;a[i*3+2]=c.b*gain;}g.setAttribute('color',new T.BufferAttribute(a,3));return g;}
function prop(groups){const o=new T.Group();for(const[m,parts]of Object.entries(groups)){const x=new T.Mesh(mergeGeometries(parts),mats[m]);x.userData.k=m;o.add(x);}return o;}
export {part,prop,Quads,yarn,mergeGeometries as merge};
// The living room: open towards the camera, half as wide as `w`, from z=0 back to z=-d
export function roomShell(m,th,w,d){const F=new Quads(1),W=new Quads(.9),R=new Quads(1.6),front=9;
  F.add([-w,0,front],[w,0,front],[w,0,-d],[-w,0,-d],[0,1,0],'#fff',.55,[(-w+4.4)/8.8,-front/8.8,(w+4.4)/8.8,-front/8.8,(w+4.4)/8.8,d/8.8,(-w+4.4)/8.8,d/8.8]);
  const wall=(a,b,n)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=L/2.9,at=(p,y,o=0)=>[p[0]+n[0]*o,y,p[1]+n[2]*o];W.add(at(a,0),at(b,0),at(b,CEIL),at(a,CEIL),n,'#fff',0,[0,0,u,0,u,1,0,1]);
    R.add(at(a,0,.07),at(b,0,.07),at(b,.32,.07),at(a,.32,.07),n,th.wood);R.add(at(a,.32,.07),at(b,.32,.07),at(b,.32),at(a,.32),[0,1,0],th.wood,.2,undefined,1.3);
    for(const[y,o]of[[CEIL-.3,.07],[CEIL-.16,.2]]){R.add(at(a,y,o),at(b,y,o),at(b,CEIL,o),at(a,CEIL,o),n,'#ddd3bc');R.add(at(b,y,o),at(a,y,o),at(a,y),at(b,y),[0,-1,0],'#cfc4aa',0,undefined,.8);}};
  wall([-w,front],[-w,-d],[1,0,0]);wall([w,-d],[w,front],[-1,0,0]);wall([-w,-d],[w,-d],[0,0,1]);
  R.add([-w,CEIL,-d],[w,CEIL,-d],[w,CEIL,front],[-w,CEIL,front],[0,-1,0],'#cbbfa6',0,undefined,.85);
  return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];}
export function pillowGeo(w,h,d,n=10){
  let g=new T.BoxGeometry(2,2,2,n,4,n);g.deleteAttribute('normal');const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=Math.sqrt(Math.max(0,(1-x**4)*(1-z**4))),pin=1-.13*(1-Math.abs(x*z));
    p.setXYZ(i,x*pin*w/2*(1-.05*Math.cos(z*3)),y*h/2*(.1+.9*e),z*pin*d/2);}
  g=mergeVertices(g,1e-3);g.computeVertexNormals();return g;}
export const cyl=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,cut(s)),sph=(r,a=r>.45?18:12,b=r>.45?12:8)=>new T.SphereGeometry(r,cut(a),cut(b)),box=(x,y,z,r=.08)=>r<.012?new T.BoxGeometry(x,y,z):new RoundedBoxGeometry(x,y,z,r>=.12?2:1,r),tor=(r,t,a=10,b=26)=>new T.TorusGeometry(r,t,cut(a),cut(b));
function yarn(r,c,p=[0,0,0]){const a=[part(sph(r*.96,24,16),c,p)];for(let i=0;i<11;i++)a.push(part(tor(r*.97,r*.055,6,28),c,p,[i*1.1,i*1.9,i*.7],1,i%3?1.12:.82));return a;}
// Things Muffin can wear, placed on the head bone
export function makeHats(){const y=.47,z=-.15,G='#ffd24a',H={};
  H.flower=prop({fabric:[0,1,2,3,4].map(i=>part(sph(.075,10,8),'#ff8fc0',[-.2+Math.cos(i*1.257)*.085,y+.03+Math.sin(i*1.257)*.085,z-.13],[0,0,0],[1,1,.5])).concat(part(sph(.05,8,6),G,[-.2,y+.03,z-.17]))});
  H.party=prop({fabric:[part(new T.ConeGeometry(.17,.46,22),'#7f6bff',[0,y+.18,z]),part(tor(.13,.022),'#ff7f9c',[0,y+.1,z],[1.57,0,0]),part(tor(.085,.022),G,[0,y+.22,z],[1.57,0,0]),part(sph(.075,10,8),'#fff',[0,y+.43,z])]});
  H.beret=prop({fabric:[part(sph(.29,20,12),'#d8344e',[.05,y+.04,z],[0,0,-.18],[1.1,.4,1.05]),part(cyl(.015,.015,.09,6),'#a01f38',[.07,y+.18,z])]});
  H.glasses=prop({shiny:[...[-1,1].map(s=>part(tor(.112,.017,8,24),'#1c1826',[s*.145,.135,-.525],[0,-s*.2,0])),part(box(.09,.022,.02,.005),'#1c1826',[0,.15,-.54])]});
  H.phones=prop({prop:[part(new T.TorusGeometry(.37,.035,8,24,Math.PI),'#f4f4ff',[0,.16,z]),...[-1,1].map(s=>part(cyl(.13,.13,.1,18),'#ff5f93',[s*.37,.17,z],[0,0,1.57]))]});
  H.chef=prop({fabric:[part(cyl(.2,.19,.18,20),'#fff',[0,y+.05,z]),...[0,1,2,3,4].map(i=>part(sph(.13,12,8),'#fffdf5',[Math.cos(i*1.257)*.12,y+.2,z+Math.sin(i*1.257)*.12])),part(sph(.15,12,8),'#fff',[0,y+.27,z])]});
  H.crown=prop({shiny:[part(new T.CylinderGeometry(.2,.18,.13,20,1,true),G,[0,y+.05,z]),...[0,1,2,3,4,5].map(i=>part(new T.ConeGeometry(.05,.15,6),G,[Math.cos(i*1.047)*.185,y+.17,z+Math.sin(i*1.047)*.185])),part(sph(.035,8,6),'#ff3f5f',[0,y+.06,z-.2])]});
  H.wizard=prop({fabric:[part(cyl(.36,.36,.03,26),'#3a2f8f',[0,y-.0,z]),part(new T.ConeGeometry(.22,.62,22),'#4b3dbb',[0,y+.3,z],[.12,0,0]),part(tor(.2,.03),G,[0,y+.05,z],[1.57,0,0])],glow:[part(sph(.03,6,5),G,[.08,y+.25,z-.14],[0,0,0],1,2),part(sph(.024,6,5),'#fff',[-.07,y+.38,z-.1],[0,0,0],1,2)]});
  H.halo=prop({glow:[part(tor(.2,.028,8,30),'#ffe9a0',[0,y+.24,z],[1.45,0,0],1,2)]});
  H.santa=prop({fabric:[part(tor(.2,.06),'#fff',[0,y+.02,z],[1.57,0,0]),part(new T.ConeGeometry(.2,.42,20),'#e02f3f',[0,y+.2,z],[.25,0,.18]),part(sph(.075,10,8),'#fff',[-.09,y+.4,z+.08])]});
  return H;}
// The sky over the bay: a few stars, the moon, hills on the far shore full of small lights, and their light in the water
export function makeSky(scene){const u={t:{value:0}},dome=new T.Mesh(new T.SphereGeometry(180,32,20),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
float ridge(float a){return .055+.03*sin(a*3.1+1.)+.016*sin(a*7.3)+.008*sin(a*17.);}
void main(){vec3 v=normalize(d);float y=v.y+.045,a=atan(v.x,v.z),R=ridge(a);vec3 c=mix(vec3(.105,.082,.066),vec3(.011,.019,.032),smoothstep(0.,.42,y));
vec2 q=vec2(a*34.,y*52.),i=floor(q),f=fract(q)-.5;float r=h(i);c+=step(.86,r)*smoothstep(.1,.0,length(f-(vec2(h(i+3.),h(i+7.))-.5)*.6))*.5*smoothstep(.12,.3,y);
vec3 m=normalize(vec3(-.34,.4,-1.));float s=dot(v,m);c+=vec3(.95,.88,.74)*(smoothstep(.9956,.9961,s)*(.8-.18*h(floor(v.xy*60.)))+pow(max(s,0.),160.)*.12);
if(y<R){c=vec3(.016,.02,.022);if(y>0.){vec2 g=vec2(a*190.,y*560.),k=floor(g);float n=h(k),e=smoothstep(R,R*.35,y);c+=step(.93-.2*e,n)*smoothstep(.5,.15,length(fract(g)-.5))*mix(vec3(1.,.66,.28),vec3(1.,.9,.7),h(k+5.))*(.45+.25*sin(t*1.5+n*80.));}
else{float k=floor(a*190.),n=h(vec2(k,3.));c=mix(vec3(.02,.03,.038),vec3(.008,.013,.02),smoothstep(0.,-.25,y));c+=step(.7,n)*vec3(1.,.66,.3)*.2*exp(y*(18.+30.*h(vec2(k,8.))))*(.6+.4*sin(y*420.+t*3.+n*40.));}}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));dome.renderOrder=4;dome.frustumCulled=false;dome.visible=false;scene.add(dome);
  return{update(cam,t,near){dome.visible=near;if(!near)return;u.t.value=t;dome.position.copy(cam);}};}
