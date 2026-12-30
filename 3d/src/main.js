import * as T from 'three';
import {makeCat,makeGhost} from './cat.js';
import {pack,unpack,replay,Ghost,cleanName,packVisit,unpackVisit,named} from './race.js';
import {Sim,COURSE,BIG,LOW,DT,LANE,ROAD,HALF,JUMP,HOLD,ZOOM_NEED,REVIVE,TOP,RAMP,holeAt,blockAt,topAt,strideAt,steep} from './sim.js';
import {THEMES,themeOf,startAt,WALL,EDGE,GAP,FIRST,mats,makeMats,makeHats,segMats,freeMats,warm,ready,light,shell,hue} from './world.js';
import {makeProps} from './props.js';
import {actor,G as U,lit,OPT} from './light.js';
import {Missions,RANKS,WEAR} from './meta.js';
import {S,musicOn,toggleMusic,music,purr,downbeat,wake,rest,soundOn,toggleSound} from './sound.js';
import {makeHome,GOODS,FRAIL,mending} from './home.js';
import {Quality} from './quality.js';
import {makeShade,LIVE} from './shade.js';
import {picture,ahead} from './bones.js';
import {makeMirror} from './moon.js';
import {makeFamily} from './people.js';
import {feast} from './days.js';
import {Diary,when,ago,AWAY} from './diary.js';
import {FINDS,NAMES,NOTES,makeFinds} from './finds.js';
import {TRICKS,LEARNT} from './habits.js';
import {Pet,FOODS,WANT,ICON,NEEDS,xpFor,VET} from './pet.js';
import {makeFood,foodPics} from './food.js';
import {packSave,unpackSave} from './save.js';
import {reminders} from './remind.js';
import {Pace} from './pace.js';
import {standing,rows} from './ranks.js';
import {Lesson,lessonSeg} from './lesson.js';
import {Lens} from './lens.js';
import {MADE_WITH,TEXTS} from './licences.js';

const APP=window.MUFFIN_APP; // the shell of the app around the page, see app/native.js; nothing in a browser

// what goes wrong is written down here, on the phone; stats() shows it, nobody else sees it
const fault=m=>{try{const l=JSON.parse(localStorage.getItem('muffin3d_err')||'[]');if(l[0]?.m===m)return;l.unshift({t:Date.now(),m:String(m).slice(0,300)});localStorage.setItem('muffin3d_err',JSON.stringify(l.slice(0,5)));}catch{}};
addEventListener('error',e=>e.message&&fault(`${e.message} ${(e.error?.stack||'').split('\n').slice(1,3).join(' ').trim()}`));addEventListener('unhandledrejection',e=>fault(e.reason?.message||e.reason));
const seen={};
const $=id=>document.getElementById(id),rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,damp=(k,dt)=>1-Math.exp(-k*dt);
let R;try{ // the drawing library always asks for a see-through canvas, which the browser then has to blend with the page in every frame; so the context is made here
  const o={alpha:false,antialias:true,depth:true,stencil:false,powerPreference:'default'},gl=$('c').getContext('webgl2',o);R=new T.WebGLRenderer({canvas:$('c'),...o,...(gl?{context:gl}:{})});}catch(e){$('load').remove();$('err').style.display='grid';throw e;}
// A weak graphics chip, by its name or because it turned out so last time: fewer pixels to begin with, shorter shaders, thinner fur.
let CHIP='';
const WEAK=(()=>{if(/[?&]lite/.test(location.search))return true;let n='';try{const g=R.getContext(),e=g.getExtension('WEBGL_debug_renderer_info');n=String(g.getParameter(e?e.UNMASKED_RENDERER_WEBGL:g.RENDERER));}catch{}CHIP=n;let was=false;try{was=!!JSON.parse(localStorage.getItem('muffin3d_v1'))?.sharp?.lite;}catch{}
  return was||/Mali-(4|T\d|G31|G51|G52|G57 MC[12]\b|G57$)|PowerVR|Adreno \(TM\) ([3-5]\d\d|6[01]\d)\b/i.test(n)||/Android/i.test(navigator.userAgent)&&((navigator.deviceMemory||8)<4||(navigator.hardwareConcurrency||8)<=4);})();OPT.lite=WEAK;
if(!window.TESTING&&location.hash!=='#test')R.debug.checkShaderErrors=false; // asking for errors makes the phone wait for the compiler
const PHONE=matchMedia('(pointer:coarse)').matches;
R.toneMapping=T.CustomToneMapping;R.toneMappingExposure=1.25;R.setClearColor('#17130f');
const scene=new T.Scene(),cam=new T.PerspectiveCamera(62,1,.2,400);
makeMats();const props=makeProps();
const dress=(o,set)=>{o.traverse(m=>{const k=m.userData.k;if(k&&set[k])m.material=set[k];});return o;};
const cat=makeCat(14);cat.group.scale.setScalar(1.25);const holder=new T.Group();holder.add(cat.group);scene.add(holder);
const lady=makeFamily(),her=lady.root;her.scale.setScalar(1);scene.add(her);props.slipper=new T.Group().add(lady.throwable);lady.throwable.scale.setScalar(3.1);scene.add(lady.pin,lady.broom);lady.pin.visible=lady.broom.visible=false;
const bubble=new T.Mesh(new T.SphereGeometry(1.2,28,20),mats.bubble);scene.add(bubble);
const BLOB=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),blob=(w,d)=>{const b=new T.Mesh(BLOB,mats.blob);b.scale.set(w,1,d);b.position.y=.02;b.renderOrder=1;return b;};
const board=dress(props.robot.clone(),mats);board.visible=false;scene.add(board);

// the glow round the edge when things get hot or somebody is close behind. Part of the picture, not of the page: a see-through
// layer over the whole screen is put together again by the browser for every frame, at three times the sharpness
const RIM=[];for(let i=0;i<12;i++){const p=(k,r)=>{const a=k*Math.PI/6;return[Math.cos(a)*r,Math.sin(a)*r,0];},a=p(i,.86),b=p(i+1,.86),c=p(i,1.6),d=p(i+1,1.6);RIM.push(...a,...c,...d,...a,...d,...b);} // only the edge of the picture, the middle has nothing to show
const HEAT='#c9701c',DANGER='#a3170f',veil=(()=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(RIM,3));const m=new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthTest:false,depthWrite:false,uniforms:{a:{value:0},c:{value:new T.Color()}},vertexShader:'varying vec2 u;void main(){u=position.xy;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:'varying vec2 u;uniform float a;uniform vec3 c;void main(){gl_FragColor=vec4(c,a*smoothstep(.75,1.75,dot(u,u)));\n#include <colorspace_fragment>\n}'}));m.frustumCulled=false;m.renderOrder=99;m.visible=false;scene.add(m);return m;})();
const catShade=blob(1.6,2.6),herShade=blob(1.7,1.7);scene.add(catShade,herShade);
let dpr=1,lite=false;
// real shadows for the two of them, unless the phone has enough to do already
const SH=WEAK?null:makeShade(R),catCast=SH&&new SH.Moving(holder,1.15,1.5,2.0,1.95,.025),herCast=SH&&new SH.Moving(her,1,1,1,2.7);if(SH){holder.userData.skin=1;cat.meshes[0].layers.enable(LIVE);scene.add(catCast.m,herCast.m);}
const glass=WEAK?null:makeMirror(R);const LL=[];let fancy=false;
// the lamps of a corridor that reach her, the same ones the walls and the fur are lit by
function lampsNear(v,s){LL.length=0;const put=(a,x,y,k)=>{const p=v.world(a,x,y);LL.push([p.x,p.y,p.z,k]);},k0=Math.round((s-FIRST)/GAP);for(let k=k0-1;k<=k0+1;k++){const a=FIRST+GAP*k;if(a>v.s0&&a<v.len-2)put(a,(((k%2)+2)%2?1:-1)*(WALL-.62),3.55,5.6);}put(v.len+HALF,0,4.3,6.5);if(v.start>0)put(-HALF,0,4.3,6.5);return LL;}
// what lies in the way throws one shadow, taken once for each kind of thing. Things that get turned at random are lit from above
const TURNED={plant:1,basket:1,water:1,books:1,cushions:1,towels:1,tray:1},under={},shadeOf=k=>under[k]??=SH.under(props[k],TURNED[k]?0:.42);
// where the floor under her ends: a hole, the edge of a sofa, the wall. right and forward, in metres from her
function floorEnds(c,d,s,x,top){const b=top>0?blockAt(P.seg,s,x):null;if(b){c.set(b.lane*LANE-.97-x,b.lane*LANE+.97-x,b.a-s,b.b-s);return;}
  const w=Math.abs(s-(P.seg.len+HALF))<7||s<5?99:WALL;c.set(-w-x,w-x,-99,99);if(!d.holes.size)return;const j=Math.round(x/LANE);if(holeAt(d,s,x-LANE))c.x=Math.max(c.x,(j-.5)*LANE-x);if(holeAt(d,s,x+LANE))c.y=Math.min(c.y,(j+.5)*LANE-x);
  for(let e=.3;e<4;e+=.4){if(c.w>90&&holeAt(d,s+e,x))c.w=Math.floor((s+e)/LANE)*LANE-s;if(c.z<-90&&holeAt(d,s-e,x))c.z=(Math.floor((s-e)/LANE)+1)*LANE-s;}}

const BUDGET=WEAK?[4.6e5,5e5]:PHONE?[1.34e6,1.34e6]:[2e6,2.6e6]; // pixels per frame to begin with, and at most, whatever the size of the screen
let sharp=null;
// A screen that beats 120 times: the run follows it, if the phone can do that with a little less sharpness. If not, it stays at 60, for a day
let swift=null,quick=false;function hurry(on){on=!!on&&!WEAK&&!sharp.lite&&!sharp.half&&pace.fast;if(on){const k=rec.swift||{},new1=Date.now()-(k.t||0)>864e5;swift??=new Quality({beat:1/120,min:1.2,max:sharp.max,start:Math.min(new1?1.5:k.px,sharp.max),lite:true,half:!new1&&!!k.half});if(swift.half)on=false;}if(on===quick)return;if(!on&&swift){swift.rest();rec.swift={px:swift.px,half:swift.half,t:Date.now()};saveRec();}quick=on;size();}
function size(){const w=innerWidth,h=innerHeight,most=i=>Math.min(devicePixelRatio||1,Math.sqrt(BUDGET[i]/(w*h)));if(!sharp){const k=rec.sharp?.v===3?rec.sharp:null;sharp=new Quality({extra:!WEAK,lite:WEAK,min:WEAK?.75:1.5,half:!!k?.half&&Date.now()-k.t<864e5,start:Math.min(most(0),k?.px||9),max:most(1),ceil:k&&Date.now()-k.t<2592e5?k.top:99});}
  dpr=Math.min(quick?swift.px:sharp.px,most(1));lite=sharp.lite;if(pane.ok&&!!pane.off!==lite){pane.off=lite;pane.told=0;pane.ask=true;pane.day=0;pane.want=false;pane.tone();document.body.classList.remove('day');flat(lite);} /* lite can be a trial: the glass comes back with it */R.setPixelRatio(dpr);U.uRes.value.set(w*dpr,h*dpr);R.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();}
addEventListener('resize',()=>{size();lifted();});
// phones may throw the picture away while the page is in the background; if it does not come back, start afresh
$('c').addEventListener('webglcontextlost',()=>{if(performance.now()<3e4&&!document.hidden){let n=0;try{n=+sessionStorage.muffin3d_lost||0;sessionStorage.muffin3d_lost=n+1;}catch{n=9;}
  if(n<3){if(n)put('muffin3d_plain',{t:Date.now()});setTimeout(()=>location.reload(),350);return;}} /* lost right at the start, when half of it is not built yet: begin again, the second time without the drawn glass */
const again=()=>{if(document.hidden)return;document.removeEventListener('visibilitychange',again);setTimeout(()=>{if(R.getContext().isContextLost())location.reload();},2500);};document.addEventListener('visibilitychange',again);again();});

// ---- save. The purse still has the name it had in the first, flat game, so nobody lost a pillow.
const get=k=>{try{return JSON.parse(localStorage.getItem(k))||{};}catch{return{};}},put=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true;}catch{return false;}};
const rec=Object.assign({best:0,score:0,runs:0,seen:{}},get('muffin3d_v1'));
const purse=()=>{const v=get('muffinSave_v4');return typeof v.coins==='number'?v.coins:v.total||0;};
const earn=n=>{const v=get('muffinSave_v4');v.coins=Math.max(0,(typeof v.coins==='number'?v.coins:v.total||0)+n);put('muffinSave_v4',v);};

// ---- road
const fwd=h=>new T.Vector3(-Math.sin(h*Math.PI/2),0,-Math.cos(h*Math.PI/2)),right=h=>new T.Vector3(Math.cos(h*Math.PI/2),0,-Math.sin(h*Math.PI/2));
const M=new T.Matrix4(),Q=new T.Quaternion(),V=new T.Vector3(),C=new T.Color(),ONE=new T.Vector3(1,1,1);
class View{ // the visible side of one stretch of corridor; the data comes from sim.js
  constructor(data,o){this.data=data;const {h,start,len}=data;this.o=o;this.h=h;this.f=fwd(h);this.r=right(h);this.len=len;this.dirs=data.dirs;this.start=start;
    this.g=new T.Group();this.g.position.copy(o);this.g.rotation.y=h*Math.PI/2;this.g.updateMatrixWorld(true);scene.add(this.g);this.s0=start>0?0:-38;this.ti=themeOf(data);this.m=segMats(this.ti);this.m.f.uSeg.value.copy(this.g.matrixWorld).invert();this.m.f.uLen.value=len;this.m.f.uS0.value=start>0?0:this.s0;
    this.items=new Map();this.inst=[];this.shell=[];this.cap=[];
    // built bit by bit, one step a frame, so that no frame has to do it all; all() does the rest at once if it is needed now
    this.todo=[()=>this.tiles(),()=>{for(const it of data.items)this.add(it);},...data.blocks.map(b=>()=>this.furnish(b)),()=>this.heap(),()=>this.dressing(),()=>this.scenery(-1),()=>this.scenery(1),()=>this.batch()];}
  more(){this.todo.shift()?.();cause|=1;return this.todo.length;}
  all(){while(this.todo.length)this.more();return this;}
  world(s,x,y=0,out=new T.Vector3()){return out.copy(this.o).addScaledVector(this.f,s).addScaledVector(this.r,x).setY(y);}
  tiles(){this.shell=shell(this,this.m,THEMES[this.ti]);this.g.add(...this.shell);
    // the wall at the end has something hanging on it, like any other; which way to go is painted on the floor
    {const p=dress(props.wall[pick(['photo','art','window','window'])].clone(),this.m);p.position.set(0,0,-(this.len+ROAD+EDGE-.02));this.g.add(p);}
    for(const d of this.dirs){const s=d==='L'?-1:1;
      for(let i=0;i<3;i++){const a=new T.Mesh(ARROW,ARROWF);a.position.set(s*(-.6+i*1.5),.03,-(this.len+HALF-.4));a.scale.set(1.25,1.5,.1);a.rotation.set(-Math.PI/2,0,s<0?Math.PI:0);a.renderOrder=2;this.g.add(a);}
      const l=new T.Mesh(SPILL,SPILLM);l.position.set(s*3.4,.025,-(this.len+HALF));l.scale.set(13,1,ROAD*1.5);l.renderOrder=1;this.g.add(l);(this.spill??=[]).push(l);}
  }
  add(it){const {kind,lane,s}=it,m=dress(props[kind].clone(),this.m.item);m.position.set(lane*LANE,it.power?1.1:0,-s);if(!it.power&&!it.fly)m.add(SH?shadeOf(kind)():it.wide?blob(8,1.7):blob(2.3,2.3));if(kind==='plant'||kind==='basket'||kind==='water')m.rotation.y=rnd(0,6);else if(TURNED[kind])m.rotation.y=rnd(-.16,.16);this.g.add(m);this.items.set(it,m);
    if(it.fly){const t=new T.Mesh(TARGET,TARGETM);t.position.set(lane*LANE,.03,-s);t.renderOrder=2;this.g.add(t);it.mark=t;}return m;}
  furnish(b){const n=(b.b-b.a)/2,x=b.lane*LANE,k='sofa'+b.style;for(const c of props[k].children){const m=new T.InstancedMesh(c.geometry,this.m.item[c.userData.k],n);for(let i=0;i<n;i++)m.setMatrixAt(i,M.makeTranslation(x,0,-(b.a+1+i*2)));m.computeBoundingSphere();this.g.add(m);this.inst.push(m);}
    const f=dress(props[b.ramp?'ramp':k+'end'].clone(),this.m.item);f.position.set(x,0,-b.a+(b.ramp?0:.12));this.g.add(f);const s=blob(3,(b.b-b.a)*1.12+1.2);s.position.set(x,.018,-(b.a+b.b)/2);this.g.add(s);}
  // a heap of big pillows waits under each hole
  heap(){const H=this.data.holes,done=new Set();for(const h of H){if(done.has(h))continue;const j=h%3;let a=Math.floor(h/3),b=a;while(H.has((a-1)*3+j))a--;while(H.has((b+1)*3+j))b++;for(let i=a;i<=b;i++)done.add(i*3+j);
      for(let i=a;i<=b;i+=2)for(const[dx,dy,dz,q]of[[-.35,-3.6,.4,2.5],[.4,-3.55,-.5,2.3],[0,-3.15,0,2.4]]){const m=new T.Mesh(props.pillow,this.m.fabric);m.position.set((j-1)*LANE+dx,dy,-((i+(b>a?1:.5))*LANE)+dz);m.rotation.set(rnd(-.15,.15),rnd(0,6),rnd(-.15,.15));m.scale.setScalar(q);this.g.add(m);}}}
  // things that move by themselves, relative to where Muffin is
  live(s,time){for(const[it,m]of this.items){if(it.dead){m.visible=false;if(it.mark)it.mark.visible=false;continue;}const ds=it.s-s;
    if(it.fly!==undefined){const u=1-Math.max(0,it.fly);if(u<1){m.position.set(lerp(it.x0+(it.lane>0?-1.4:1.4),it.lane*LANE,u),lerp(5.1,.12,u*u),-lerp(it.sf+5,it.s,u));m.rotation.set(u*Math.PI*4,u*5,0);}else{m.position.set(it.lane*LANE,.12,-it.s);m.rotation.set(0,.5,0);}it.mark.visible=u<1;it.mark.scale.setScalar(1.7-u*.7);}
    if(it.move)m.position.z=-it.s;if(it.power)m.rotation.y=time*2.4;
    if(it.slide)m.position.y=ds<-.7?(-.7-ds)*1.9:0;                 // passed laundry flies up, out of the camera's way
    else if(ds<-2)m.scale.setScalar(Math.max(.01,1+(ds+2)/2.6));}}  // the rest shrinks before it fills the camera
  dressing(){const pts=[],sets=this.sets=new Map(),hang=this.hang=(o,side,s)=>{o.position.set(side*(WALL-.02),0,-s);o.rotation.y=side<0?Math.PI/2:-Math.PI/2;o.updateMatrix();const zone=Math.floor(s/30);for(const c of o.children)if(c.visible){const k=c.geometry.id+'/'+zone;(sets.get(k)||sets.set(k,{c,m:[]}).get(k)).m.push(o.matrix.clone());}};
    for(let k=Math.ceil((this.s0-FIRST+1)/GAP),s;(s=FIRST+GAP*k)<this.len-2;k++){const side=((k%2)+2)%2?1:-1;hang(props.sconce.clone(),side,s);pts.push(side*(WALL-.6),3.55,-s);}
    const p=dress(props.pendant.clone(),this.m);p.position.z=-(this.len+HALF);this.g.add(p);this.lampOut=p;pts.push(0,4.6,-(this.len+HALF));
    const h=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(pts,3)),mats.halo);h.renderOrder=3;this.g.add(h);this.halo=h;}
  scenery(side){const hang=this.hang;
    // between two lamps of one wall there is room for a few things
    const kinds=['door','window','photo','art','cabinet','shelf','table','coat','radiator','door','window'];let last='';
    for(let s=this.s0+3.4;s<this.len-3.2;s+=rnd(3.5,4.3)){const k=Math.round((s-FIRST)/GAP),ls=FIRST+GAP*k,lit=(((k%2)+2)%2?1:-1)===side;if(lit&&Math.abs(s-ls)<1.9){s=ls+1.95-3.5+rnd(0,.4)+1.6;if(Math.abs(s-ls)<1.9)s=ls+2;if(s>this.len-3.2)break;}
      let t;do t=pick(kinds);while(t===last);last=t;const o=props.wall[t].clone();hang(o,side,s);}}
  batch(){const sets=this.sets;
    for(const{c,m}of sets.values()){const im=new T.InstancedMesh(c.geometry,this.m[c.userData.k]||c.material,m.length);m.forEach((q,i)=>im.setMatrixAt(i,q));im.renderOrder=c.renderOrder;im.computeBoundingSphere();this.g.add(im);this.inst.push(im);}
    this.sets=this.hang=null;}
  // closes the corner behind; only built if she catches Muffin and the camera turns round
  close(){if(this.start>0&&!this.cap.length){this.cap=shell(this,this.m,THEMES[this.ti],true);this.g.add(...this.cap);}}
  open(){for(const m of this.cap){this.g.remove(m);m.geometry.dispose();}this.cap=[];} // and taken away again if the run goes on
  drop(){this.inst.forEach(m=>m.dispose());this.cap.forEach(m=>m.geometry.dispose());scene.remove(this.g);this.todo=[];this.shell.forEach(m=>m.geometry.dispose());this.halo?.geometry.dispose();freeMats(this.m);}
}
const ARROW=(()=>{const s=new T.Shape();s.moveTo(-.4,.7);s.lineTo(.05,.7);s.lineTo(.6,0);s.lineTo(.05,-.7);s.lineTo(-.4,-.7);s.lineTo(.15,0);return new T.ShapeGeometry(s);})();
const ARROWF=new T.MeshBasicMaterial({side:T.DoubleSide,color:'#efe4cb',transparent:true,opacity:.55,depthWrite:false}),SPILLM=new T.MeshBasicMaterial({color:'#ffd49a',transparent:true,opacity:.22,depthWrite:false,blending:T.AdditiveBlending,map:mats.halo.map});
const SPILL=new T.PlaneGeometry(1,1).rotateX(-Math.PI/2);
const views=new Map(),viewOf=(g,par,later)=>{let v=views.get(g);if(!v){const o=par?par.o.clone().addScaledVector(par.f,par.len+HALF).addScaledVector(fwd(g.h),HALF):new T.Vector3();v=new View(g,o);views.set(g,v);}return later?v:v.all();};
// keep views for the corridors around Muffin; new ones are built one per frame, away from the turn
function syncViews(){const g=P.seg,cur=viewOf(g,views.get(P.old)),keep=new Set([g,P.old]);for(const d of g.dirs)keep.add(g.next[d]);for(const[k,v]of views)if(!keep.has(k)){v.drop();views.delete(k);}
  if(P.s>8||P.d<8)for(const d of g.dirs)if(!views.has(g.next[d])){if(ready(themeOf(g.next[d]))||g.len-P.s<42)viewOf(g.next[d],cur,true);break;}else if(views.get(g.next[d]).todo.length){views.get(g.next[d]).more();break;}return cur;}
const missing=()=>{for(const d of P.seg.dirs)if(!views.has(P.seg.next[d]))return themeOf(P.seg.next[d]);return-1;};
const TARGET=new T.RingGeometry(.62,.86,28).rotateX(-Math.PI/2),TARGETM=new T.MeshBasicMaterial({color:'#c2392c',transparent:true,opacity:.85,depthWrite:false});

// pooled things
const coinIM=new T.InstancedMesh(props.pillow,mats.free,220);coinIM.frustumCulled=false;for(let i=0;i<220;i++)coinIM.setColorAt(i,C.set('#fff'));scene.add(coinIM);const tint=new Uint8Array(220),GOLD=new T.Color('#e8a92c'),CREAM=new T.Color('#f6f1e6'),EU=new T.Euler();
const PN=150,fluff=new T.InstancedMesh(new T.IcosahedronGeometry(.13,OPT.lite?0:1),mats.fluff,PN),fl=Array.from({length:PN},()=>({l:0,p:new T.Vector3(),v:new T.Vector3(),s:1}));let fi=0;fluff.frustumCulled=false;for(let i=0;i<PN;i++)fluff.setColorAt(i,C.set('#fff'));scene.add(fluff);
const hearts=(()=>{const s=new T.Shape();s.moveTo(0,-.5);s.bezierCurveTo(-.9,.1,-.55,.75,0,.32);s.bezierCurveTo(.55,.75,.9,.1,0,-.5);const g=new T.ShapeGeometry(s),m=['#c2392c','#d9654f'].map(c=>new T.MeshBasicMaterial({color:c,side:T.DoubleSide}));return Array.from({length:12},(_,i)=>{const q=new T.Mesh(g,m[i%2]);q.visible=false;q.l=0;scene.add(q);return q;});})();
const DIR=new T.Vector3();
function puff(p,n,cols,pow=4){if(mode==='menu')DIR.set(0,0,0);for(let i=0;i<n;i++){const f=fl[fi];f.p.copy(p);f.v.set(rnd(-1,1),rnd(.2,1.4),rnd(-1,1)).multiplyScalar(pow).addScaledVector(DIR,P.speed*.7);f.l=1;f.s=rnd(.6,1.7)*(mode==='menu'?.42:1);fluff.setColorAt(fi,C.set(pick(cols)));fi=(fi+1)%PN;}fluff.instanceColor.needsUpdate=true;}
let airy=1;function fluffs(dt){let on=0;fl.forEach((f,i)=>{if(f.l<=0&&!airy)return;f.l-=dt*1.5;if(f.l>0){f.v.y-=5*dt;f.v.multiplyScalar(1-1.6*dt);f.p.addScaledVector(f.v,dt);}if(f.l>0)on=1;M.makeScale(...Array(3).fill(Math.max(0,f.l)*f.s));M.setPosition(f.p);fluff.setMatrixAt(i,M);});if(on||airy)fluff.instanceMatrix.needsUpdate=true;fluff.visible=!!on;airy=on;} // nothing in the air: nothing to draw
// rainbow behind the cat
const RN=44,rb=new T.BufferGeometry(),rp=new Float32Array(RN*12*3),rc=new Float32Array(RN*12*3),ri=[];const RC=['#8f2f24','#c9922e','#e2d3ae','#2f5358','#c9922e','#8f2f24'].map(c=>new T.Color(c));
for(let i=0;i<RN;i++)for(let b=0;b<6;b++){for(let e=0;e<2;e++)RC[b].clone().multiplyScalar(.62).toArray(rc,(i*12+b*2+e)*3);if(i<RN-1){const a=i*12+b*2;ri.push(a,a+1,a+12,a+1,a+13,a+12);}}
rb.setAttribute('position',new T.BufferAttribute(rp,3).setUsage(T.DynamicDrawUsage));rb.setAttribute('color',new T.BufferAttribute(rc,3));rb.setIndex(ri);const rain=new T.Mesh(rb,new T.MeshBasicMaterial({vertexColors:true,side:T.DoubleSide,transparent:true,opacity:.95}));rain.frustumCulled=false;scene.add(rain);

// strip on the floor that says what to do: orange = jump, blue = duck
const strip=new T.Mesh(new T.PlaneGeometry(6.4,.8).rotateX(-Math.PI/2),new T.MeshBasicMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending}));strip.renderOrder=2;strip.visible=false;scene.add(strip);
// ---- run: the rules live in sim.js, this side only shows what happened
const contact=v=>Math.max(.15,.625/strideAt(v)); // a paw stays down for this part of a stride: 62 cm, more when she flies along
const clean=()=>({n:0,t:0,worst:0,late:0,own:0,js:0,sum:0,hn:0,hl:0,all:[0,0,0,0,0],bad:[0,0,0,0,0],px:[]});let P=null,mode='menu',time=0,yaw=0,shake=0,theme=null,kick=0,paid=0,W={},cur=null,prev=null,perf=clean();const calm={n:0,t:0,worst:0,late:0};
// ---- the rival: a see-through Muffin that repeats the moves carried by a challenge link
let race=null,ghost=null,gA=null,gB=null,rival=null,beaten=false;
const ghostMat=new T.MeshBasicMaterial({color:'#58d4ff',transparent:true,opacity:.4});
const gsnap=()=>{const s=ghost.sim;let v=null;for(const q of views.values())if(q.data.i===s.seg.i)v=q;return v&&{p:v.world(s.s,s.x,s.y),h:v.h,ph:s.ph};};
function rivalTick(){if(!ghost)return;const was=ghost.sim.mode;ghost.tick();gA=gB;gB=gsnap();if(was==='run'&&ghost.sim.mode!=='run'&&P.mode==='run')say(`${race.name} elendi!`);
  if(!beaten&&P.mode==='run'&&P.score>race.score){beaten=true;say(`${race.name} geçildi!`,1);S.power();puff(cur.pos,40,['#f2b83a','#6fdcff','#b5362a','#8fa7a0'],6);}}
function drawRival(alpha,dt){const on=ghost&&gB&&(ghost.sim.mode==='run'||ghost.sim.t<1)&&mode!=='menu';if(rival)rival.group.visible=!!on;if(!on)return;
  const s=ghost.sim,g=rival.group;if(gA)g.position.lerpVectors(gA.p,gB.p,alpha);else g.position.copy(gB.p);g.rotation.y=gB.h*Math.PI/2;ghostMat.opacity=.2+.38*clamp(g.position.distanceTo(pos)/3,0,1);
  rival.pose(s.air?'air':s.slide>0||s.mode!=='run'?'splat':'run',gB.ph,time,{dt,speed:s.speed/12,duty:contact(s.speed),vy:clamp(s.vy/JUMP,-1,1),land:s.land,turn:0});}
const trail=[],said=new Set();
// what the phone will say while nobody plays is worked out again whenever something has changed
let moved=false; // another Muffin has moved in and the page is about to start again: the one before him is not saved any more
let foresee=0;const foretell=()=>{if(APP&&!foresee)foresee=setTimeout(tellNow,1500);},tellNow=()=>{clearTimeout(foresee);foresee=0;if(moved)return;APP.reminders(rec.tell?reminders(rec.pet):[]);for(const k of KEPT)APP.keep(k,localStorage.getItem(k));},KEPT=['muffin3d_v1','muffinSave_v4','muffin3d_album'];
const lastSeen=rec.at||0,diary=new Diary(rec),saveRec=()=>{if(moved)return;rec.at=Date.now();put('muffin3d_v1',rec);foretell();},mis=new Missions(rec,saveRec,t=>{say('Görev tamam: '+t);S.power();});
// wardrobe: hats hang on the head bone; what was bought in the first game still counts
const hats=makeHats();for(const h of Object.values(hats)){h.visible=false;cat.bones.head.add(h);}
rec.own??=[];const has=id=>{const w=WEAR.find(x=>x[0]===id);return rec.own.includes(id)||(w[3]?rec.mis.r>=w[3]:false)||!rec.noOld&&(get('muffinSave_v4').unlockedSkins||[]).includes(id);};
const wear=id=>{for(const k in hats)hats[k].visible=k===id;};wear(rec.wear);
const snap=()=>{const v=views.get(P.seg)||viewOf(P.seg,views.get(P.old));cur={pos:v.world(P.s,P.x,P.y),ph:P.ph};DIR.copy(v.f);};
const roll=()=>(Math.random()*2**31)|0;
let pet=null; // looked after below; her weight counts in a run
let learn=false,lesson=null; // the first run, which teaches the swipes
function reset(seed=roll()){theme=null;{const d=room?.clock?new Date(room.clock):new Date();startAt(d.getHours()+d.getMinutes()/60);}for(const v of views.values())v.drop();views.clear();P=new Sim(seed,{first:learn?lessonSeg(seed):null,on:react,fat:pet?pet.heavy:0});cat.fat=pet?pet.p.fat:0;W={roll:0,bank:0,face:0,side:1.9,thr:0,puff:1,flyX:3,gone:0};paid=0;said.clear();perf=clean();trail.length=0;for(const f of fl)f.l=0;board.visible=false;const v=syncViews();for(const d of P.seg.dirs)viewOf(P.seg.next[d],v);snap();prev=cur;seen.m=0;$('mult').className='';}
const retrigger=(e,c='on')=>{e.classList.remove(c);void e.offsetWidth;e.classList.add(c);};
let hold=-9;function say(t,keep){if(!keep&&time<hold&&time>hold-3)return;if(keep)hold=time+1.5;$('msg').className=t.length>24?'long':''; // the big moments are not talked over
  const m=$('msg');m.textContent=t;cause|=4;retrigger(m);}
let fli=0;const floats=$('fl').children;function float(t){for(const x of floats)x.classList.remove('on');const e=floats[fli++%3];e.textContent=t;cause|=4;retrigger(e);}
// what she shouts; nothing is repeated within a run
const LAF={start:['Parkeyi yeni sildim!','O yastıklar misafir içindi!','Terliğim nerede?!'],throw:['Al sana terlik!','Bu da senin için!','Dur şurada!','Bir tane daha var!','Nişanım iyidir benim!'],
  pin:['Hamur gibi açacağım seni!','Oklavam seni bulur!','Yuvarlan bakalım!'],broom:['Süpürgeyle geldim!','Tozunu alacağım senin!','Eğ kafanı!'],near:['Yakaladım seni!','Gel buraya!','Ensendeyim!'],tired:['Dur, bir soluklanayım...','Ah dizlerim...','Belim tuttu, bekle!'],
  plant:['Çiçeğimi yeni sulamıştım!'],basket:['Onları yeni topladım!'],rolls:['Tuvalet kâğıtlarım!'],water:['Damacana devrilecek!'],cases:['O bavullar kapıda dursun demiştim!'],books:['Gazetemi bitirmemiştim!'],cushions:['Kırlentlerimi dağıtma!'],tray:['Çaylar döküldü!'],towels:['Havluları yeni katladım!'],log:['Halıyı yeni silkeledim!'],line:['Daha kurumamıştı!'],mini:['Robotumu bırak!'],caught:['Yakaladım seni!','Gel bakayım buraya!','Kime diyorum ben!'],robot:['Robotumu geri ver!','İn aşağı ondan!']};
let lafAt=-9;function shout(k,force){if(!force&&time-lafAt<2.2)return;const l=(LAF[k]||[]).filter(x=>!said.has(x));if(!l.length)return;const t=pick(l);said.add(t);lafAt=time;$('laf').textContent=t;cause|=4;retrigger($('laf'));}
const teach=(k,t)=>{const n=rec.seen[k]||0;if(n<3){rec.seen[k]=n+1;say(t);}}; // each hint is shown three times, ever
const buzz=n=>{try{APP?APP.buzz(n):navigator.vibrate?.(n);}catch{}};
function react(t,o){const v=views.get(P?.seg);
  switch(t){
    case'paw':S.paw();break;case'pant':say(P.fat>10?'Muffin nefes nefese kaldı!':'Muffin yoruldu',1);break;case'land':W.sq=1+P.fat*.07;if(P.fat>7){S.bump();shake=Math.max(shake,.1);}if(P.y>.5)S.paw();break;case'ride':mis.count('ride');v.world(P.s,P.x,P.y+.1,V);puff(V,5,['#fff','#d9c08a'],1.6);break;case'lane':S.turn();break;case'jump':S.jump();break;case'slide':S.slide();mis.count('slide');break;
    case'turn':{mis.count('turn');const n=viewOf(P.seg,views.get(o.from));S.turn();S.skid();DIR.copy(n.f);if(!P.air)puff(n.world(P.s,P.x,.15,V),6,['#d8cbb8','#efe6d6'],1.6);break;}
    case'smash':v.world(o.it.s,o.it.wide?P.x:o.it.lane*LANE,1,V);puff(V,16,['#fff','#d9c08a','#ff9fc3','#8fa7a0'],5);S.smash();if(o.by==='cat')shout(o.it.kind);break;
    case'saved':S.power();say('Baloncuk korudu');break;
    case'bump':W.stop=.07;mis.cleanFrom=P.d;shake=.5;buzz(60);S.bump();S.brrt();if(o.had>1){S.lost(o.had);$('mult').className='lost';}if(P.near<=0){S.alarm();shout('near',1);}break;
    case'die':W.stop=.13;if(P.speed===0){S.bump();shake=.6;shout(P.why,1);}if(o.how==='fall')S.fall();else v.close();S.meow();buzz(80);break;
    case'wall':v.world(P.s+.9,P.x,1.1,V);puff(V,18,['#fff','#efe6d6','#d8cbb8'],4);say('Duvara tosladın!');break;case'downstairs':S.smash();v.world(P.s,P.x,-2.9,V);puff(V,22,['#fff','#e6d8b4','#ffe9bd'],3.5);break;
    case'grab':say('Kenara tutundun!');v.world(P.s,P.x,.2,V);puff(V,12,['#ffc21a','#fff','#d8cbb8'],3.5);break;
    case'gap':teach('gap','Çukur var, zıpla!');break;
    case'side':v.world(P.s,o.dir*3.4,1,V);puff(V,9,['#fff','#efe6d6','#d8cbb8'],3);W.bank=o.dir*.6;S.bump();teach('side','Duvara çarptın!');break;
    case'graze':v.world(P.s+.4,o.it.lane*LANE+o.dir*.6,1,V);puff(V,8,['#fff','#ffe08a'],3);W.bank=-o.dir*.7;teach('graze','Sıyırdın! 4 saniye dikkat et');break;
    case'near':mis.count('near');float('Cesur!');S.near();break;case'evade':mis.count('evade');float('Kaçtın');S.near();break;case'line':mis.count('line');float('Tam dizi');break;
    case'up':mis.reach('mult',o.m);S.up(o.m);buzz(20);break;case'down':S.down();break;
    case'throw':v.add(o.it);W.thr=1;lady.hide=1.6;S.whoosh();shout('throw');teach('throw','Terlik geliyor, kaç!');break;
    case'drop':S.bump();puff(v.world(o.it.s,o.it.lane*LANE,.3,V),7,['#fff','#ffc3d8'],2);break;
    case'warn':o.kind==='pin'?S.roll():S.whoosh();shout(o.kind,1);teach(o.kind,o.kind==='pin'?'Oklava geliyor, zıpla!':'Süpürge geliyor, eğil!');break;
    case'tired':S.huff();shout('tired',1);break;
    case'off':W.off={t:0,p:cur.pos.clone(),v:v.r.clone().multiplyScalar(P.x>0?-3:3)};if(o.crash){S.crash();W.stop=.06;shake=.4;v.world(P.s,P.x,.6,V);puff(V,20,['#f3f1f7','#4aeaa0','#cfcbe0'],5);say('Robot gitti!');}else S.jump();break;
    case'power':S.power();if(o.it.kind==='robot'){mis.count('robot');shout('robot',1);W.sq=1;}say({magnet:'Mıknatıs',shield:'Baloncuk',double:'Puanlar çift!',paws:'Süper patiler!',robot:'Robota bindin, önüne geleni yut!'}[o.it.kind]);break;
    case'pick':mis.count('pick',o.n);if(o.c.gold)mis.count('gold');o.c.gold?S.gold():S.pick(P.streak);v.world(o.c.s+.6,o.c.x,o.c.y,V);puff(V,o.c.gold?9:3,o.c.gold?['#f2b83a','#fff2b0']:['#fff','#e6d8b4'],2.4);break;
    case'zoom':mis.count('zoom');say('Zoomies!');S.power();S.meow();buzz(30);break;
  }}
// ---- the corridor of the day: the same one for everybody, three tries that count
function start(seed){const fresh=!rec.seen.lesson&&rec.runs<3&&(!window.G||!!window.INTRO);due=null;if(race&&fresh){due=race;race=null;}wake();pet.rouse();ran=lives=won=0;downbeat();if(pet.heavy>3)setTimeout(()=>{if(mode==='run'&&P.time<4)say(pet.size==='obez'?'Muffin çok ağır: geç kaçıyor, az zıplıyor':'Muffin biraz ağır, kaçışları yavaşladı');},1300);atHome(false);wear(rec.wear);if(race){seed=race.seed;ghost=new Ghost(race);gA=gB=null;beaten=false;if(!rival){rival=makeGhost(ghostMat);rival.group.scale.setScalar(RUN);scene.add(rival.group);}rival.fat=race.fat/15;}else ghost=null;learn=!race&&(again||fresh);again=false;reset(seed);lesson=learn?new Lesson(P):null;slow=0;if(learn)P.taught=1;learn=false;mis.begin();hurry(true);mode='run';show('hud');S.meow();S.alarm();shout('start',1);W.in=1;lurk(rushes++?1.1:1.7);}

const input=k=>{if(mode!=='run')return;if(wait>0)dash();if(!lesson)return P.input(k);const r=lesson.input(k);if(r==='no'){retrigger($('teach'),'no');S.down();}else if(r==='did')bravo();};
// ---- the first run. Time waits in front of everything new until the right swipe comes (lesson.js)
let due=null,dueT=0; // somebody who comes by a friend's challenge and has never played: first the lesson, then the race
const toRace=dt=>{if(due&&!lesson&&mode==='run'&&(dueT-=dt)<=0){race=due;blink();launch();}};
let again=false,taughtAt='',slow=0; // slow: right after the lesson the clock takes a few seconds to get back to its usual pace
// ---- ready: the run does not begin the moment the corridor is there. He lies in wait and wags, the way ahead can be read; then he is off,
// and the clock needs a moment to reach its pace. A swipe starts him at once. After a pause the same, without the wagging
let wait=0,rushes=0;const lurk=t=>{wait=t;say('Hazır…',1);},dash=()=>{wait=0;say('Koş!',1);S.near();buzz(15);slow=Math.max(slow,1.5);};
const tempo=dt=>{if(wait>0){time+=dt;if((wait-=dt)<=0)dash();return 0;}return beat(dt);},beat=dt=>lesson?lesson.pace:slow>0?1-.45*Math.min(1,(slow-=dt)/2):1;const GOOD=['Güzel!','İşte bu!','Tam kedi gibi!'],WAYS={side:['LR','Yana kaydır','Engelin yanından kaç','Sol ya da sağ ok tuşu'],up:['U','Yukarı kaydır','Halının üstünden zıpla','Yukarı ok tuşu'],down:['D','Aşağı kaydır','Çamaşır ipinin altından geç','Aşağı ok tuşu'],L:['L','Sola kaydır','Köşeyi dön','Sol ok tuşu'],R:['R','Sağa kaydır','Köşeyi dön','Sağ ok tuşu']};
const bravo=()=>{$('teach').hidden=true;taughtAt='';buzz(20);S.near();float(GOOD[lesson.k]||'Öğrendin!');};
function lessonStep(){lesson.tick();if(!lesson.over)return;lesson=null;slow=4;$('teach').hidden=true;taughtAt='';if(!rec.seen.lesson){rec.seen.lesson=1;saveRec();}dueT=1.8;say(due?'Öğrendin. Şimdi yarış!':'Öğrendin. Şimdi kaç!',1);S.power();}
function lessonShow(){const g=lesson?.gate,on=mode==='run'&&!!g&&lesson.asks&&!lesson.early,k=on?g.what==='corner'?g.ways[0]:g.what:'';if(k===taughtAt)return;taughtAt=k;const e=$('teach');e.hidden=!on;if(!on)return;const[c,a,b,q]=WAYS[k];e.className=c;e.children[1].textContent=PHONE?a:q;e.children[2].textContent=b;S.pat();}
// ---- the way round a corner. The rules turn on a spot; what is drawn runs along a curve. A place is u, metres along the middle
// of the corridor measured from the corner, and x, metres to the right of it. The two corridors meet in a smooth bend, and
// whatever the rules jump at the moment of the turn is kept as an offset (eu, ex) that melts away.
const Bend={};
function bend(s0){const g=views.get(P.seg),o=P.old&&P.s<14?views.get(P.old):null,B=Bend;
  if(o){B.a=o.f;B.b=g.f;B.u=s0+HALF;g.world(-HALF,0,0,B.c??=new T.Vector3());}
  else{const d=P.want,n=d&&P.seg.next[d];B.a=g.f;B.b=n?fwd(n.h):g.f;B.u=s0-(g.len+HALF);g.world(g.len+HALF,0,0,B.c??=new T.Vector3());}
  B.u+=W.eu||0;return B;}
// the point at u with the bend r metres long on either side, x to the right of the way there; dir: the way there
const BD=new T.Vector3();function onBend(B,u,r,x,out,dir=BD){const a=B.a,b=B.b;if(u<=-r){dir.copy(a);out.copy(B.c).addScaledVector(a,u);}else if(u>=r){dir.copy(b);out.copy(B.c).addScaledVector(b,u);}
  else{const t=(u+r)/(2*r);dir.copy(a).multiplyScalar(1-t).addScaledVector(b,t).normalize();out.copy(B.c).addScaledVector(a,-r*(1-t)*(1-t)).addScaledVector(b,r*t*t);}
  out.x+=-dir.z*x;out.z+=dir.x*x;return out;}
function step(){ // one tick of the rules
  const segWas=P.seg,uWas=P.s-(P.seg.len+HALF)+(W.eu||0),v0=P.speed*DT;W.x0=W.x1??P.x;
  if(lesson)lessonStep();time+=DT;prev=cur;P.tick();if(P.seg!==segWas){W.eu=uWas+v0-(P.s+HALF);W.ex=(W.x1??0)-P.x;}else{const k=1-damp(4.6,DT);W.eu=(W.eu||0)*k;W.ex=(W.ex||0)*k;}W.x1=P.x+(W.ex||0);{const q=Math.floor(steep(P.d)*4);if(q>(W.tier||0)&&P.mode==='run'){W.tier=q;say('Tempo artıyor!',1);}}snap();rivalTick();if(P.n%20===0&&P.mode==='run'){mis.reach('dist',Math.floor(P.d));mis.reach('score',Math.floor(P.score));mis.reach('clean',Math.floor(P.d-mis.cleanFrom));}W.thr=Math.max(0,W.thr-DT*4);lady.hide-=DT;
  if(P.mode==='run'){trail.unshift({d:P.d,p:W.at?W.at.clone().setY(cur.pos.y):cur.pos,y:W.face});while(trail.length>2&&trail[trail.length-1].d<P.d-24)trail.pop();}
  else if(P.t>(P.dead==='lady'?HUG+3:1.9))finish();}
const HUG=1.4; // seconds after the catch at which the squeeze begins
const nf=n=>Math.floor(n).toLocaleString('tr-TR'),km=d=>nf(d/10),WHY={hole:'Muffin alt kata düştü',corner:'Köşede yakalandın',side:'Duvara çarpıp yakalandın',pin:'Oklava yakaladı',broom:'Süpürge yakaladı',plant:'Saksıya tosladın',basket:'Çamaşır sepetine tosladın',rolls:'Tuvalet kâğıtlarına tosladın',water:'Damacanaya tosladın',cases:'Bavullara tosladın',sofa:'Kanepeye tosladın'};
let heir=''; // who sits in the chair next time; built while the score is on the screen, when nobody notices
let ran=0,lives=0; // lives bought in this run: the first costs 250 pillows, each one after that twice as much, and there are three
function finish(){mode='over';if(P.dead==='lady')diary.note('hug');purr(0);if(!heir)setTimeout(()=>{if(mode!=='over')return;heir=lady.other();lady.prepare(heir,R);},700);news='';const m=Math.floor(P.d),sc=Math.floor(P.score),nb=sc>rec.score;rec.score=Math.max(rec.score,sc);rec.best=Math.max(rec.best,m);if(!P.revived)rec.runs++;const gone=Math.floor(P.score);mis.reach('dist',m);mis.reach('score',gone);const got=P.pillows-paid,extra=race?0:Math.round(got*pet.bonus);pet.tick();pet.run(P.d-ran);ran=P.d;{const c=rec.crumb+got+extra;won+=Math.floor(c/100);rec.mama+=Math.floor(c/100);rec.crumb=c%100;}saveRec();earn(got+extra);paid=P.pillows;ranked(sc);
  log({t:Math.round(P.time),d:m,s:sc,x:P.maxMult,k:P.nears,e:P.evades,y:P.pillows,w:P.dead==='fall'?P.why:'yakalandı/'+P.why,fps:Math.round(perf.n/Math.max(.1,perf.t)),low:Math.round(perf.worst*1000),px:Math.round(dpr*100)/100,lt:Math.round(perf.late/Math.max(1,perf.n)*1000)/10,ow:perf.own,hl:Math.round(perf.hl/Math.max(1,perf.hn)*1000)/10,wy:perf.bad.map((b,i)=>b+'/'+perf.all[i]).join(' '),fx:fancy?1:0,pc:perf.px.join(', '),js:Math.round(perf.sum/Math.max(1,perf.n)*1e4)/10,kg:Math.round(pet.kg*10)/10,v:COURSE});
  const up=mis.end(),gift=up&&WEAR.find(w=>w[3]===up);if(up)earn(150*up);
  if(m>=1500&&!P.revived)diary.add(`${km(m)} metre koştum. Arkamda terlikli biri vardı, ${nf(P.pillows)} yastık kaptım.`);$('why').textContent=up?`Rütbe atladın: ${RANKS[up]}`:nb&&rec.runs>1?'Yeni rekor!':WHY[P.why]||'Terliğe yakalandın';$('od').textContent=nf(sc);lesson=null;$('teach').hidden=true;if(due){race=due;due=null;}
  const next=[...WEAR.filter(w=>w[2]&&!has(w[0])),...GOODS.filter(w=>!owns(w[0]))].sort((a,b)=>a[2]-b[2])[0],left=next?next[2]-purse():0;
  $('os').textContent=(gift?`${gift[1]} dolabına geldi. `:'')+`${km(m)} m, ${nf(P.pillows)} yastık${won?`, ${won} mama parası`:''}. `+(next?left>0?`${next[1]} için ${nf(left)} yastık kaldı.`:`${next[1]} alacak kadar yastığın var!`:'')+(rec.score>sc?` Rekora ${nf(rec.score-sc)} puan kaldı.`:'');$('mo').innerHTML=mis.shown;
  if(P.taught)shot=null;else if(!P.revived)shot={seed:P.seed,fat:P.fat,log:P.log.slice(),score:sc,race};
  if(race){const d=sc-race.score;$('why').textContent=d>0?`${race.name} geçildi!`:d===0?'Berabere!':`${race.name} kazandı`;$('os').textContent=(d>0?`${nf(d)} puan farkla. Şimdi rövanş için ona gönder.`:`${nf(-d)} puan daha lazımdı. Aynı parkuru bir daha dene.`);}
  if(extra)$('os').textContent+=` Muffin mutlu: ${extra} yastık daha.`;if(news)$('os').textContent=news+$('os').textContent;
  $('again').textContent='Tekrar koş';$('dare').textContent=race?'Rövanş gönder':'Arkadaşına meydan oku';$('dare').style.display=shot&&sc>=100?'':'none';
  const cost=REVIVE*2**lives,can=!race&&lives<3&&purse()>=cost;$('rev').textContent=`${nf(cost)} yastığa devam et`;$('rev').style.display=can?'':'none';$('rev').onclick=()=>{earn(-cost);revive();};show('over');}
// ---- the app (see app/): the same game in a shell that can do what a page cannot. In a browser APP is not there
const base=()=>APP?'https://kurthanyldrm.github.io/muffin-oyun/3d/':location.href.split('#')[0];
// the share sheet of the phone; false where there is none
async function handOut(o){if(APP){await APP.share(o);return true;}if(!navigator.share||o.files&&!navigator.canShare?.(o))return false;await navigator.share(o);return true;}
// ---- sending a challenge
let shot=null;
async function send(){if(!shot)return;if(!rec.name)return ask(()=>{show('over');send();},()=>show('over'));
  const url=base()+'#c='+pack({seed:shot.seed,fat:shot.fat,log:shot.log,name:rec.name}),text=(shot.race?`Rövanş! ${nf(shot.score)} puan yaptım, sıra sende: `:`Muffin'le ${nf(shot.score)} puan yaptım. Hayaletimi geçebilir misin? `)+url;
  try{if(await handOut({text}))return;}catch(e){if(e.name==='AbortError')return;}
  try{await navigator.clipboard.writeText(text);$('dare').textContent='Link kopyalandı';}catch{prompt('Linki kopyala:',url);}}
// asks for a name once; what was to be done with it goes on afterwards
let asked=null;const ask=(ok,no)=>{asked={ok,no};show('ask');$('nm').value='';setTimeout(()=>$('nm').focus(),60);};
$('dare').onclick=send;$('nok').onclick=()=>{const n=cleanName($('nm').value);if(!n){$('nm').focus();return;}rec.name=n;saveRec();asked?.ok();};$('nno').onclick=()=>asked?.no();$('nm').onkeydown=e=>{e.stopPropagation();if(e.key==='Enter')$('nok').click();};
// ---- receiving one
function receive(){if(pet.p.gone)return false;const m=/^#c=([\w-]+)$/.exec(location.hash);if(!m)return false;intoApp($('dap'),location.hash);if(room.film)room.skip(()=>{});const r=unpack(m[1]);history.replaceState(null,'',location.pathname+location.search);
  $('dgo').style.display='';$('ds').textContent='';if(!r||!r.same){$('dn').textContent=r?`${r.name} sana meydan okudu`:'Bu link bozuk';$('dt').textContent=r?'Ama link oyunun eski sürümünden. Yeni bir tane göndermesini iste.':'Eksik kopyalanmış olabilir. Yeniden göndermesini iste.';$('dgo').style.display='none';show('duel');return true;}
  const q=replay(r);r.score=q.score;race=r;$('dn').textContent=`${r.name} sana meydan okuyor`;$('ds').textContent=nf(q.score);$('dt').textContent=`${km(q.metres)} metre koştu. Hayaleti yanında, aynı parkurda koşacak.`;show('duel');return true;}
// a link opened in the browser can go on into the app, if it is there
const intoApp=(b,hash)=>{const m=/^#([cvb])=([\w-]+)$/.exec(hash);b.hidden=!APPLE||!m;if(m)b.onclick=()=>{location.href=`muffin://${m[1]}/${m[2]}`;};};
addEventListener('hashchange',()=>{if(mode==='run'||mode==='pause'){say('Koşu bitince açılacak',1);return;}if(mode==='menu'||mode==='over'){if(mode==='over')home();receiveVisit()||receive();}});
// How big everybody is. A person stands as tall as the furniture asks for, and Muffin is a cat beside them: a third of their height,
// a little more than life, so that she can be read from behind
const BESIDE=1.02,CLOSER=.72; // she is drawn this far to the side, and nearer than the rules have her
const RUN=.92,LAP=.85,HUGE=1.24; // the cat in a run and in somebody's arms; the person there
// where the two of them have room: no sofa, no hole, no wall. As close as possible to where it happened
function hugSpot(g){const turned=P.why==='corner'?2.5:0,d=g.data,b0=clamp(P.s-P.gap,.6,g.len+HALF),x0=clamp(P.x,-2.4,2.4);let best=null,bs=1e9;
  const bad=(s,x,r)=>{let q=Math.max(0,Math.abs(x)+r-3.35);for(const b of d.blocks){const ds=Math.max(b.a-(b.ramp?RAMP:0)-.2-s,s-b.b-.2,0),dx=Math.max(Math.abs(x-b.lane*LANE)-1.1,0);q+=Math.max(0,r-Math.hypot(ds,dx));}for(const[u,v]of[[r,0],[-r,0],[0,r*.8],[0,-r*.8]])if(holeAt(d,s+u,x+v))q+=.5;return q;};
  for(let s=b0;s>Math.max(.5,b0-16);s-=.4)for(let x=-2.6;x<=2.61;x+=.4)for(const side of[1,-1]){const c=Math.cos(turned),n=Math.sin(turned),at=(f,q,r)=>bad(s+f*c+q*n,x+q*c-f*n,r);
    const v=(bad(s,x,.55)+at(1.02,0,.8)+at(.55,side*.1,.7))*30+Math.abs(s-b0)+Math.abs(x-x0)*.7;if(v<bs){bs=v;best={s,x,side};}}
  return best;}
function revive(){lives++;W.spot=null;W.eu=W.ex=0;W.key=undefined;W.x1=undefined;W.px=undefined;for(const m of W.hid||[])m.visible=true;W.hid=null;W.told=W.hugged=0;purr(0);for(const v of views.values())v.open();P.revive();trail.length=0;syncViews();snap();prev=cur;first=true;mode='run';show('hud');S.power();say('Kaldığın yerden');}
// last 20 runs, for tuning the difficulty (hold the title for a second, or open with #stats)
function log(e){const l=get('muffin3d_log').l||[];l.unshift(e);put('muffin3d_log',{l:l.slice(0,20)});}
function stats(){const l=get('muffin3d_log').l||[];$('st').textContent=`${navigator.userAgent.match(/\(([^)]*)\)/)?.[1]||''} ${innerWidth}x${innerHeight}@${devicePixelRatio}\nOda: ${Math.round(calm.n/Math.max(.1,calm.t))} fps, ${Math.round(calm.t)} saniyede ${calm.late} geciken kare, en uzunu ${Math.round(calm.worst*1000)} ms, çözünürlük ${dpr.toFixed(2)}${calm.by?'\n  geciken/toplam: '+Object.entries(calm.by).map(([k,q])=>`${DID[k]||'boş'} ${q[0]}/${q[1]}`).join(', '):''}\n${CHIP}${OPT.lite||lite?', hafif mod':''}${sharp?.half?', sabit 30':''}, ekran ${pace?.fast?"120 Hz":"60 Hz"}${swift?.half?' ama telefon 120 tutamadı':''}\n\n`+(l.length?l.map(e=>`${nf(e.s)} puan  ${km(e.d)} m  ${e.t} sn  x${e.x}\n  kıl payı ${e.k}, kaçış ${e.e}, yastık ${e.y}, son: ${e.w}${e.kg?`, ${e.kg} kg, sürüm ${e.v}`:''}\n  ${e.fps} fps, en uzun kare ${e.low} ms, çözünürlük ${e.px}${e.js===undefined?'':`, geciken %${e.lt} (${e.ow} kod), kod ${e.js} ms${e.wy?`\n  hızlıyken %${e.hl}, sebep ${e.wy}${e.fx?', gölgeli':''}${e.pc?`, netlik ${e.pc}`:''}`:''}`}`).join('\n'):'Henüz koşu yok.');{const f=get('muffin3d_err');if(Array.isArray(f)&&f.length)$('st').textContent+='\n\nHatalar\n'+f.map(q=>`${when(q.t)}  ${q.m}`).join('\n');$('st').textContent=(APP?.version?`Uygulama ${APP.version}\n`:'')+$('st').textContent;}$('stats').hidden=false;}
function menuInfo(){line();$('mp').textContent=nf(purse());{$('gor').textContent=rec.score?`Rekorun ${nf(rec.score)}`:'';const n=rec.mis.done.filter(Boolean).length;$('tkn').textContent=n?`${n}/3`:'';const c=purse();$('gs').className=GOODS.some(w=>!owns(w[0])&&c>=w[2])?'new':'';$('cl').className=WEAR.some(w=>w[2]&&!has(w[0])&&c>=w[2])?'new':'';}$('mm').innerHTML=mis.html();}
// the pieces of glass at the foot of the room (lens.js draws them into the picture, the page only says where they are). A weak phone gets
// plain panes from the style sheet instead
const pane=new Lens(R),SMOKE=[.06,.05,.045,.44],MILK=[1,.99,.965,.24],CHERRY=[.74,.10,.07,.66],HONEY=[.97,.74,.22,.78],SHEET=[.055,.045,.038,.66],flat=on=>{document.body.classList.toggle('flat',on);document.body.classList.toggle('weak',WEAK);};pane.onfail=()=>{console.info('glass: plain panes from here on, '+pane.why);document.body.classList.remove('day');flat(true);};pane.onday=on=>document.body.classList.toggle('day',on&&pane.ok);if(WEAK||Date.now()-(get('muffin3d_plain').t||0)<6048e5)pane.ok=false;flat(!pane.ok);
function panes(){const l=mode!=='menu'?[]:[...document.querySelectorAll('.lay:not([hidden]) .bot,.lay:not([hidden]) .bot2')];if(l.length)return pane.set(l.slice(0,1).map(e=>{const r=e.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,r:30,frost:3,tint:SHEET};}));
  pane.set($('menu').hidden?null:[...document.querySelectorAll('#menu .glass')].filter(e=>getComputedStyle(e).visibility!=='hidden').map(e=>{const r=e.getBoundingClientRect(),own=e.id==='go'?CHERRY:e.parentNode.id==='best'?HONEY:null;return{x:r.x,y:r.y,w:r.width,h:r.height,r:99,tint:own||SMOKE,day:own||MILK};}));}
addEventListener('pointerdown',e=>{if(e.target.closest?.('.glass'))pane.press(e.clientX,e.clientY,true);},true);for(const k of['pointerup','pointercancel'])addEventListener(k,()=>pane.press(0,0,false),true);
if(window.ResizeObserver){const o=new ResizeObserver(()=>panes());for(const e of document.querySelectorAll('.bot,.bot2,#menu .low'))o.observe(e);} // a longer sentence, one row more: the glass goes along
let lift=0,liftTo=0;const lifted=()=>{panes();const e=mode==='menu'&&[...document.querySelectorAll('.lay:not([hidden])')].map(q=>q.querySelector('.low,.bot,.bot2')).find(Boolean),h=e?e.offsetHeight:0;liftTo=h&&h<innerHeight*.6&&innerWidth<innerHeight&&$('menu').hidden?h*.46:0;if(!$('menu').hidden){const tall=innerWidth<innerHeight,t=tall?Math.max($('joy').getBoundingClientRect().bottom,$('lvl').getBoundingClientRect().bottom)+7:innerHeight*.05,b=$('needs').getBoundingClientRect().top-44;if(b>t+80)room.area=[t/innerHeight,b/innerHeight];}};
function show(id){did+='s';queueMicrotask(lifted);if(id==='over'||id==='menu'){if(quick)hurry(false);else if(sharp?.rest()){size();keepSharp();}}if(id!=='hud'){$('msg').classList.remove('on');$('laf').classList.remove('on');if(id!=='pz'){$('mult').className='';}}if(id==='menu'&&pet.p.gone){id='gone';farewell();}for(const k of['gone','menu','hud','pz','over','closet','duel','ask','goods','tasks','film','foto','feed','comb','laser','sand','train','diary','find','seek','door','haul','crate','vet','about','board'])$(k).hidden=!(k===id||(id==='pz'&&k==='hud'));if(id==='menu')menuInfo();}

// ---- drawing
const look=new T.Vector3(),cp=new T.Vector3(),pos=new T.Vector3(),D0=new T.Vector3(),D1=new T.Vector3();let first=true;
const WHITE=new T.Color('#e6ecff');
function applyTheme(dt){const sv=views.get(P.seg),a=THEMES[sv.ti],f=actor;light(f,a,first?1:damp(3,dt));f.uLamp.value.copy(C.copy(hue(a.lamp)).lerp(WHITE,.62));f.uSeg.value.copy(sv.m.f.uSeg.value);f.uLen.value=sv.len;f.uS0.value=sv.m.f.uS0.value;for(const m of[mats.free])m.uniforms.uSeg.value=f.uSeg.value;mats.halo.color.copy(hue(a.lamp));
  if(theme!==a)R.setClearColor(a.top);if(theme&&theme!==a&&mode==='run')say(a.name);theme=a;}
// ---- at home: Muffin's room instead of a menu
const room=makeHome({R,makeCat,makeHats,scene,cat,holder,lady,her,catShade,herShade,puff,wall:{...props.wall,sconce:props.sconce}});rec.goods??=[];if(!Number.isFinite(rec.mama))rec.mama=6;rec.crumb=rec.crumb||0;if(!rec.broken||typeof rec.broken!=='object')rec.broken={};const owns=k=>rec.goods.includes(k),cracked=k=>owns(k)&&!!rec.broken[k],whole=k=>owns(k)&&!rec.broken[k];room.stock(whole,cracked);
function atHome(on){zoom.mine=false;room.show(on);if(on)R.setClearColor('#17130f');for(const v of views.values())v.g.visible=!on;coinIM.visible=strip.visible=!on;cat.group.position.set(0,0,0);cat.group.rotation.set(0,0,0);if(on){for(const q of hearts)q.l=0,q.visible=false;board.visible=rain.visible=bubble.visible=lady.pin.visible=lady.broom.visible=false;if(rival)rival.group.visible=false;present();}first=true;}
// The picture of the room can be drawn closer without moving the camera: with two fingers. Stroking Muffin does not bring it
// closer. k: how close; x, y: the middle of what is shown, from the middle of the picture
const zoom={k:1,x:0,y:0,mine:false};
const limit=z=>{const w=innerWidth/2*(1-1/z.k),h=innerHeight/2*(1-1/z.k);z.x=clamp(z.x,-w,w);z.y=clamp(z.y,-h,h);};
function frameRoom(dt){const W=innerWidth,H=innerHeight,o=lift/zoom.k+room.shift*H,wide=!view()&&!room.film,plain=wide&&!$('menu').hidden;
  // as close as the room fits (room.snug) until somebody moves the picture
  if(!plain)zoom.mine=false;if(!zoom.mine){const n=room.snug,a=first?1:damp(5,dt);zoom.k=lerp(zoom.k,wide?n.k:1,a);zoom.x=lerp(zoom.x,wide?n.x*W:0,a);zoom.y=lerp(zoom.y,wide?n.y*H:0,a);}limit(zoom);
  if(zoom.k<1.001&&Math.abs(o)<.5){if(cam.view)cam.clearViewOffset();}else cam.setViewOffset(W,H,W/2+zoom.x-W/2/zoom.k,H/2+zoom.y-H/2/zoom.k+o,W/zoom.k,H/zoom.k);}
// How often the glass has to look again at what lies behind it: at every picture while the view moves, at every second one with Muffin
// behind it, now and then while something is going on in the room, and hardly ever otherwise. A new light or another floor: is it bright there?
const foot=new T.Vector3();let litBy='';function stirs(){const l=pane.list;if(!l)return 99;const key=[Math.round(room.hour*3),room.weather,lookNow('floor'),lookNow('rug'),time>1.2].join();if(key!==litBy){litBy=key;pane.ask=true;return 1;}
  foot.copy(holder.position).project(cam);let top=1e9;for(const q of l)top=Math.min(top,q.y);return(1-foot.y)/2*innerHeight>top-46?2:room.lively?4:90;}
const skip={};let camWas=0;function drawHome(dt){{const near=cam.position.distanceTo(holder.position)*Math.tan(cam.fov*Math.PI/360)/zoom.k<1.75;cat.look(!skip.fur,lite?near?5:4:near?PHONE?9:0:PHONE?6:9);}room.keep?.();room.keepCrate();room.draw(dt,time,cam,view());lift=lerp(lift,room.film?0:liftTo,first?1:damp(8,dt));frameRoom(dt);cat.tone(actor);careTick(dt);guide(dt);fluffs(dt);talking();
  if(SH){fancy=!lite&&!sharp.plain&&!skip.shade;scene.updateMatrixWorld();ahead(R);R.initTexture(room.tvPic);if(fancy)SH.aside(()=>{room.shadows(SH,catCast,herCast,dt);});else{catCast.hide();herCast.hide();}room.plain(!fancy);scene.matrixWorldAutoUpdate=!fancy;room.reflect(glass,scene,cam,fancy&&!skip.mirror?innerWidth*.6:0,innerHeight*.6);}
  R.render(scene,cam);scene.matrixWorldAutoUpdate=true;{const e=cam.projectionMatrix.elements,k=e[8]+e[9]*3+e[5]*7+cam.position.x*11+cam.position.z*13+cam.quaternion.x*17;const moves=Math.abs(k-camWas)>2e-4;camWas=k;pane.draw(dt,moves?1:stirs());}if(time>.8&&!cat.ready(3)&&!(performance.now()-touched<2500&&time<20))prepare(3);
  if(pane.copies!==marks.c){marks.c=pane.copies;did+='c';}if(room.tv!==marks.t){marks.t=room.tv;did+='t';}}
// what the last picture of the room had to do besides moving things, for the line about it on the page with the numbers
const marks={},DID={c:'cam',t:'televizyon',h:'hazırlık',s:'ekran değişimi',j:'uzun kod'};let did='';
function prepare(ms){if(warm(R,ms)){did+='h';return true;}if(primed&&!primed.m)return false;did+='h';prime();return!!primed.m;}
// A phone gets ready to draw a thing only when it is first drawn, and that costs it a late frame. So everything that can turn up
// in a run is drawn once beforehand, a few things at a time, into a single dot in the corner while Muffin plays in the room
let primed=null;const PS=new T.Scene();PS.matrixWorldAutoUpdate=false;
function prime(){if(!primed){primed={m:segMats(0),l:[],s:SH?[...BIG,...LOW,'log','line','mini']:[]};const m=primed.m;for(const o of[...Object.values(props),...Object.values(props.wall)])if(o.isObject3D)o.traverse(c=>{if(!c.isMesh)return;const k=c.userData.k;primed.l.push([c.geometry,m.item[k]||c.material,0],[c.geometry,m[k]||c.material,1]);});for(const id of['mother','father','daughter'])lady.prepare(id).root.traverse(c=>{if(c.isMesh)primed.l.push([c.geometry,c.material,0]);});}
  if(primed.s.length){shadeOf(primed.s.pop());return;}
  if(!primed.l.length){if(primed.m){freeMats(primed.m);primed.m=null;}return;}
  for(let i=0;i<5&&primed.l.length;i++){const[g,m,n]=primed.l.pop(),q=n?new T.InstancedMesh(g,m,1):new T.Mesh(g,m);if(n)q.setMatrixAt(0,q.matrix);q.frustumCulled=false;PS.add(q);}
  R.autoClear=false;R.setScissorTest(true);R.setScissor(0,0,1,1);R.render(PS,cam);R.setScissorTest(false);R.autoClear=true;for(const q of PS.children)q.dispose?.();PS.clear();}
// ---- looking after Muffin. The rules are in pet.js; here are the four buttons, the three screens and the light
let wand=true;const view=()=>!$('goods').hidden&&tab!=='buy'?(tab==='move'?'move':'paint'):!$('closet').hidden?'cat':!$('feed').hidden?'feed':!$('comb').hidden?'comb':!$('laser').hidden?(wand?'wand':'laser'):!$('sand').hidden?'sand':!$('train').hidden?'train':!$('seek').hidden?'seek':!$('crate').hidden?'crate':!$('vet').hidden?'vet':'';
let won=0;let news='';pet=new Pet(rec,saveRec,(lv,gift,food)=>{earn(gift);if(mode==='over'){news=`Muffin seviye ${lv} oldu: ${gift} yastık. `;S.buy();return;}say(`Seviye ${lv}! ${gift} yastık`+(food.length?`, yeni mama: ${food[0][1]}`:''),1);S.buy();puff(holder.position.clone().setY(holder.position.y+1.4),46,['#f2b83a','#b5362a','#8fa7a0','#fff'],6);});
const WORD={food:'Tokluk',nap:'Uyku',clean:'Tüy',fun:'Neşe',sand:'Kum'},NAME={food:'Mama ver',nap:'Uyku',clean:'Tara',fun:'Oyna',sand:'Kum kabını temizle'},GAUGE=[...NEEDS,'sand'],level=k=>k==='sand'?pet.sand:pet.p[k];$('needs').innerHTML=GAUGE.map(k=>`<button data-n="${k}" aria-label="${WORD[k]}: ${NAME[k]}"><svg class="rg" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16"/><circle cx="18" cy="18" r="16" pathLength="100"/></svg>${ICON[k]}</button>`).join('');const rings=Object.fromEntries([...$('needs').children].map(b=>[b.dataset.n,b]));
let careT=9,careSave=0;function careTick(dt){if((careT+=dt)<.5)return;careT=0;if(!$('menu').hidden&&!room.film&&!pet.p.asleep&&!room.petting&&!room.holding&&!room.gem){played+=.5;if(later&&time>later){later=0;bringOne();}else if(played>240){played=0;if(Math.random()<.5)bringOne();}}$('dgn').className=unread?'on':'';pet.busy=mode!=='menu'||$('menu').hidden||room.film||room.petting||room.holding||!!room.gem||!!room.plot||room.guest.here;pet.tick();if(pet.dozed){pet.dozed=false;if(!pet.p.gone&&pet.p.asleep)say('Muffin uyuyakaldı',1);}if(room.petting&&!pet.cross)pet.stroke(.5);if(pet.rested){pet.rested=false;if(!pet.p.asleep){S.meow();say('Muffin uykusunu aldı, kendi kalktı',1);}}care();if(pet.fell){pet.fell=false;fellIll();}room.cone=pet.cone;if((careSave+=1)>40){careSave=0;saveRec();}if(careSave%6===3)feastDay();}
let careKey='';function care(){const p=pet.p;
  {const k=[...GAUGE.map(n=>Math.round(level(n))),p.lv,Math.round(p.xp),p.asleep,p.fat.toFixed(3),pet.due,pet.want,pet.cross,pet.bonus,pet.risky,pet.cone,Math.round(p.hap),pet.why,mode,pet.stage,pet.stage?pet.left:0,rec.seen.leave,$('menu').hidden,room.gift.visible,!!room.gem?.lie,room.doing,room.plot,room.guilty,purse(),rec.score].join();if(k===careKey)return;careKey=k;} // touching the page costs time even when nothing changes
room.tray.set(p.box);for(const k of GAUGE){const v=Math.round(level(k)),b=rings[k];if(b.v!==v){b.v=v;b.firstChild.lastChild.setAttribute('stroke-dasharray',`${v?Math.max(v,2):0} 200`);const bad=v<35&&k!=='nap';bad?b.style.setProperty('--c','var(--bad)'):v<65&&k!=='nap'?b.style.setProperty('--c','var(--low)'):b.style.removeProperty('--c');b.className=bad?'low1':'';}}
  $('lvl').firstChild.textContent=`Seviye ${p.lv}`;$('lvl').lastChild.style.setProperty('--x',Math.round(p.xp/xpFor(p.lv)*100)+'%');$('fb').style.width=p.food+'%';$('kg').textContent=`${pet.kg.toLocaleString('tr-TR',{minimumFractionDigits:1,maximumFractionDigits:1})} kg${pet.size&&innerWidth>=420?`, ${pet.size}`:''}`;$('kg').className=pet.size;{const e=$('joy'),v=Math.round(p.hap),b=Math.round(pet.bonus*100);e.style.setProperty('--v',v+'%');e.style.setProperty('--c',v<30?'#ff7a66':v<50?'#e08a3c':'#f2b83a');e.setAttribute('aria-valuenow',v);e.lastChild.textContent=b?`${b>0?'+':'−'}%${Math.abs(b)}`:'';}$('cb').style.width=p.clean+'%';$('lb').style.width=p.fun+'%';
  room.packed=pet.stage===2;$('best').className='sh'+(pet.stage||!rec.seen.leave?' warn':'');if(pet.p.gone&&mode==='menu'&&$('gone').hidden)show('menu');if(p.gone)$('gonew').textContent=pet.hungryFor>=72?'“3 gündür mama yok. Kendime daha ilgili birini arıyorum.”':p.smacks>0?'“Bu evde terlik çok, sevgi az. Valizimi aldım, hoşça kalın.”':'“Kimse benimle oynamıyor, kimse beni sevmiyor. Hoşça kalın.”';
  room.care={ill:!!p.ill,cone:pet.cone,asleep:p.asleep,clean:p.clean,fat:p.fat,want:pet.want,cross:pet.cross,sad:pet.sad,tired:p.nap<22,due:pet.due};rings.nap.setAttribute('aria-label',p.asleep?'Uyku: Uyandır':WORD.nap);
  if(!$('menu').hidden)line();}
// the line at the foot of the picture: what is going on, and if something is to be done, a button that does it
const TODO={food:['Mama ver',()=>rings.food.click()],clean:['Tara',()=>rings.clean.click()],fun:['Oyna',()=>rings.fun.click()],sand:['Temizle',()=>rings.sand.click()],sad:['Gönlünü al',()=>rings.fun.click()],shoe:['Terlik',()=>smack()],mend:['Tamir et',()=>repair()],gift:['Aç',()=>unwrap()],gem:['Al',()=>pickUp()],guest:['Uğurla',()=>farewellGuest()],wake:['Uyandır',()=>rouse()],vet:['Veterinere götür',()=>toVet()]};
let todo='';function line(){const t=status(),k=room.plot||room.guilty?'shoe':pet.p.ill&&!(pet.stage&&pet.why==='food')?'vet':pet.stage?(pet.p.asleep?'wake':pet.why):pet.p.asleep?'wake':pet.want==='food'?'food':pet.risky?'sand':room.gem?.lie?'gem':room.gift.visible?'gift':pet.want||(room.guest.here&&!room.guest.going&&room.guest.for>40?'guest':mended()?'mend':''),b=$('best'),key=t+'|'+k;if(todo===key)return;todo=key;b.textContent=t;if(k&&TODO[k]){const q=document.createElement('button');q.className='glass';q.textContent=TODO[k][0];q.onclick=()=>{wake();TODO[k][1]();};b.append(q);}panes();}
const mended=()=>Object.keys(rec.broken).find(k=>cracked(k)&&purse()>=mending(k));function repair(k=mended()||''){if(!k)return;rings.food.blur();rouse();want=k;tab='buy';show('goods');room.try(k);goods();$('gshelf').querySelector('.sel')?.scrollIntoView({inline:'center'});}
const illLine=()=>pet.p.asleep?'Muffin hasta, inleyerek uyuyor':DOES[room.doing]&&['ache','strain'].includes(room.doing)?DOES[room.doing]:WANT.vet;
function status(){if(room.plot)return`Muffin ${PREY[room.plot][0]} kıracak!`;if(room.guilty&&Object.keys(rec.broken).length)return'Kırdı, hiçbir şey olmamış gibi yapıyor';if(pet.risky&&!pet.stage&&!pet.p.asleep&&pet.want!=='food')return'Kum kabı çok kirli. Temizlenmezse Muffin hastalanacak';if(room.gem?.lie&&!pet.stage&&!pet.p.asleep&&pet.want!=='food')return gemFrom&&host?'Misafir hediye getirdi':'Muffin sana bir şey getirdi';const h=pet.left,s=pet.stage;if(s===2)return pet.why==='sad'?`Valizini topladı! ${h} saatte gönlünü al, yoksa her şey gider`:`Muffin valizini topladı! ${h} saat içinde mama vermezsen evden kaçacak`;if(s===1)return pet.why==='sad'?WANT.sad:`Muffin küstü, 1 gündür mama yok. ${h} saat sonra evden kaçar`;if(pet.p.ill)return illLine();if(!rec.seen.leave)return'Dikkat: aç kalırsa ya da çok mutsuz olursa Muffin evden kaçar';return pet.p.asleep?'Muffin uyuyor':room.gift.visible&&pet.want!=='food'?'Bir hediye var':pet.want?WANT[pet.want]:pet.size==='obez'?'Muffin obez oldu, zor kaçıyor. Koşup zayıflasın':pet.size?'Muffin kilo aldı, biraz koşsun':mended()&&!room.guest.here?`Kırık ${GOODS.find(q=>q[0]===mended())[1].toLocaleLowerCase('tr-TR')} tamir bekliyor`:room.guest.here&&host?`${named(host.name,'gen')} Muffin'i misafir${DOES[room.guest.duet]?'. '+DOES[room.guest.duet]:''}`:!rec.runs?'Kaydır: zıpla, eğil, kaç, dön':!rec.seen.shoe&&rec.runs>1&&Math.floor(time/9)%3===0?'Terliğe dokun, Muffin şamarı yesin':!rec.seen.look&&rec.runs>1&&room.snug.k>1.05&&Math.floor(time/9)%3===1?'Odanın kenarlarına bakmak için parmağını kaydır':DOES[room.doing]||'';}
const DOES={cone:'Huniyle yalanmaya çalışıyor',ache:'Muffin hasta, karnını tutup yatıyor',strain:'Muffin hasta, tuvaletini yapamıyor',moth:'Muffin güvenin peşinde',paper:'Muffin kâğıt topu avlıyor',yarn:'Yün yumağının kaçışı yok',tail:'Kuyruğunu yakalamak üzere',zoom:'Sebepsiz yere koşuyor',ambush:'Masanın altında pusu kurdu',groom:'Baştan aşağı yıkanıyor',groom2:'Baştan aşağı yıkanıyor',stretch:'Şöyle bir geriniyor',knead:'Hamur yoğuruyor',loaf:'Somun ekmek oldu',rub:'Kokusunu bırakıyor',lap:'Kucakta kestiriyor',news:'Gazetenin tam üstüne yattı',nose:'Burun buruna selamlaşıyorlar',bout:'Boks maçı var',chase:'Kovalamaca oynuyorlar',nap2:'Yan yana uyuyorlar',sofa:'Koltuğun en güzel yeri onun',tv:'Televizyonun önünden çekilmiyor',petme:'Kendini sevdiriyor',vase:'Vazoya göz dikti. Dokun, vazgeçsin',fetch:'Sana bir şey getiriyor',tray:'Kum kabında. Bakma, utanıyor',trick:'Numarasını gösteriyor',greet:'Seni gördü!',bring:'Ağzında bir şey var',nap:'Biraz kestiriyor',bed:'Biraz kestiriyor',look:'Körfezi seyrediyor',sit:'Seni izliyor',eat:'Bir lokma atıştırıyor',slap:'Şamarı yedi, gururu kırıldı',mope:'Kimseyle konuşmuyor',post:'Tırnaklarını biliyor',nip:'Kedi otunun başında',tree:'Süslere pati atıyor',tower:'Seni tepeden izliyor',tank:'Balıkları sayıyor',fire:'Sobanın dibinde ısınıyor',robot:'Süpürgeye binip geziyor'};
// ---- she has moved out. What was earned goes with her: pillows, furniture, clothes, level and rank. Records and the
// progress of the first game stay. The old state is kept aside in case somebody's clock was simply wrong.
function farewell(){if(room.film)room.skip(()=>{});room.away=true;room.quiet();if(rec.lost)return;put('muffin3d_lost',{at:Date.now(),coins:purse(),rec:{...rec,lost:undefined}});rec.lost=1;mine.at={};mine.own=[];for(const k in LOOKS)delete mine[k];room.settle({});painted();earn(-purse());rec.mama=rec.crumb=0;
  rec.goods=[];rec.broken={};rec.own=[];rec.wear=null;rec.noOld=1;rec.gift={};rec.mis={r:0,p:[0,0,0],done:[0,0,0]};wear(null);room.stock(whole);room.gift.visible=false;saveRec();}
$('gb').onclick=()=>{wake();const p=pet.p;Object.assign(p,{t:Date.now(),fed:Date.now(),gone:false,food:46,nap:72,clean:52,fun:58,xp:0,lv:1,fat:.15,joy:0,hap:60,low:0,cud:12,smacks:0,asleep:false,ate:[],ill:0,foul:0,cone:0,box:1,load:0});rec.lost=0;rec.mama=Math.max(rec.mama,4);careKey='';saveRec();room.away=false;present();show('menu');care();say('Muffin eve döndü!',1);puff(V.set(0,1,-1.5),40,['#f2b83a','#b5362a','#8fa7a0','#fff'],6);S.power();};
// he goes to sleep by himself; he can only be woken up
const rouse=()=>{if(!pet.p.asleep)return;const early=pet.rouse();S.meow();care();say(early?'Muffin esneyerek kalktı, biraz mahmur':'Muffin uyandı',1);};
$('needs').onclick=e=>{const b=e.target.closest('[data-n]');if(!b)return;wake();const k=b.dataset.n;if(k==='nap'){if(pet.p.asleep)rouse();else say(pet.p.nap<45?'Birazdan kendi yatar':'Uykusu gelince kendi yatar',1);return;}
  rouse();if(k==='food'){show('feed');meals();$('ft').textContent=rec.seen.leave?'Mamayı ağzına sürükle, ya da dokun':'Her gün mama ver. 3 gün aç kalırsa evden kaçar';if(!rec.seen.leave){rec.seen.leave=1;saveRec();}}else if(k==='clean'){show('comb');$('ct').textContent=pet.p.clean>97?'Tüyleri pırıl pırıl':'Tarağı üstünde gezdir';}else if(k==='sand')sandbox();else{show('laser');toyOf(wand);}care();};
function toyOf(w){wand=w;$('lt').textContent=w?'Oltayı parmağınla gezdir, bazen dur':'Parmağını yerde gezdir';for(const b of $('lw').children)b.className=b.dataset.t===(w?'wand':'laser')?'on':'';}
$('lw').onclick=e=>{const t=e.target.dataset.t;if(!t)return;S.pick(3);if(t==='train')school();else if(t==='seek')hideAndSeek();else toyOf(t==='wand');};
// ---- the tray: drag the scoop through the sand, every lump that comes under it goes into the bag
function sandbox(){show('sand');$('sdt').textContent=pet.p.box?'Küreği kumda gezdir, topakları al':'Kum tertemiz';}
room.onScoop=()=>{pet.scoop();S.scoop();buzz(15);setTimeout(()=>S.drop(),420);const n=pet.p.box;$('sdt').textContent=n?`${n} tane kaldı`:pick(['Tertemiz! Muffin onayladı','Mis gibi oldu','Kum dümdüz, içi rahat']);if(!n){diary.note('clean');S.power();puff(room.tray.g.position.clone().setY(.6),18,['#f2b83a','#e6d8b4','#8fa7a0'],3);}care();};
room.onTray=w=>{if(w==='done'){pet.went();care();}else if(w==='no')say('Kum kabı dolu. Muffin buna girmem diyor',1);};
room.onWash=()=>{pet.p.clean=Math.min(100,pet.p.clean+4);care();};room.onSmash=()=>{diary.note('vase');unread=true;say(pick(['Vazom!','Yine mi vazo!','Anneannemin vazosuydu o!']),1);};room.onSay=t=>say(t,1);
// what somebody of the family says, over their head
let talkTill=0;const talkAt=new T.Vector3();room.onTalk=t=>{if(mode!=='menu'||room.film)return;$('talk').textContent=t;$('talk').hidden=false;talkTill=Math.max(time,hold)+2.2+t.length*.045;};
function talking(){const e=$('talk');if(e.hidden)return;if(time>talkTill||mode!=='menu'||room.film||$('menu').hidden&&$('goods').hidden&&$('seek').hidden&&$('crate').hidden){e.hidden=true;return;}e.style.visibility=time<hold?'hidden':'';room.headOf(talkAt).project(cam);const w=e.offsetWidth,h=e.offsetHeight,x=(talkAt.x+1)/2*innerWidth,y=(1-talkAt.y)/2*innerHeight-innerHeight*.055,l=Math.max(10,Math.min(innerWidth-w-10,x-w*.6));let top=y-h;for(const[a,b,c]of room.folk.tops()){talkAt.set(a,b,c).project(cam);const u=(talkAt.x+1)/2*innerWidth,v=(1-talkAt.y)/2*innerHeight;if(u>l-10&&u<l+w+10&&v<top+h+4&&v>top-60)top=Math.min(top,v-h-6);}const y1=Math.max(room.area[0]*innerHeight-4,top);e.style.transform=`translate(${l.toFixed(1)}px,${y1.toFixed(1)}px)`;e.style.setProperty('--x',Math.max(12,Math.min(w-26,x-l-8)).toFixed(0)+'px');}
// ---- teaching her. She tries things out; the click has to come while she does the right one. Every fifth bite comes out of the food money
rec.tricks??={};const known=()=>TRICKS.map(q=>q[0]).filter(id=>(rec.tricks[id]||0)>=LEARNT),TN=Object.fromEntries(TRICKS);room.learnt=known;room.school.skill=id=>rec.tricks[id]||0;let aim='sit';
function lessons(){$('tl').innerHTML=TRICKS.map(([id,n])=>{const v=rec.tricks[id]||0;return`<button data-k="${id}" class="${id===aim&&v<LEARNT?'sel':''}${v>=LEARNT?' ok':''}" style="--p:${Math.min(1,v/LEARNT)}">${n}</button>`;}).join('');}
function school(){if(!known().includes(aim)||known().length===TRICKS.length);else aim=TRICKS.map(q=>q[0]).find(id=>!known().includes(id));room.school.goal=aim;show('train');lessons();$('tt').textContent=known().length===TRICKS.length?'Hepsini biliyor. Adına dokun, yapsın':`“${TN[aim]}” yaptığı anda Aferin de`;}
$('tl').onclick=e=>{const id=e.target.closest('[data-k]')?.dataset.k;if(!id)return;S.pick(3);if((rec.tricks[id]||0)>=LEARNT){room.school.ask(id);$('tt').textContent=`${TN[id]}!`;return;}aim=id;room.school.goal=id;lessons();$('tt').textContent=`“${TN[id]}” yaptığı anda Aferin de`;};
$('tc').onclick=()=>{if((rec.tricks[aim]||0)>=LEARNT)return;if(rec.mama<1){$('tt').textContent='Ödül maması bitti. Koşuda her 100 yastık 1 mama parası';S.bump();return;}const did=room.school.offer,r=room.school.click(),b=$('tc');S.click();b.classList.remove('y','n');void b.offsetWidth;b.classList.add(r?'y':'n');setTimeout(()=>b.classList.remove('y','n'),500);
  const v=rec.tricks[aim]||0;if(r){buzz(15);rec.tricks[aim]=Math.min(LEARNT,v+(v<40?14:v<75?11:9));if((rec.bites=(rec.bites||0)+1)>=5){rec.bites=0;rec.mama--;}pet.play(2);pet.gain(2);
    if(rec.tricks[aim]>=LEARNT){$('tt').textContent=`Muffin “${TN[aim]}” öğrendi! 250 yastık`;earn(250);pet.gain(25);S.power();diary.add(`Yeni numara: ${TN[aim].toLocaleLowerCase('tr-TR')}. Karşılığı mama. Anlaşma güzel.`);puff(holder.position.clone().setY(1.2),40,['#f2b83a','#b5362a','#8fa7a0','#fff'],5);}else $('tt').textContent=pick(['Aferin!','Tam zamanında','Anlamaya başladı','Bir daha']);}
  else{rec.tricks[aim]=Math.max(0,v-4);$('tt').textContent=did?`O “${TN[did]}” idi, kafası karıştı`:'Bir şey yapmadı ki. Yaptığı anı bekle';}
  saveRec();lessons();care();};
room.onTrick=()=>{pet.play(2);care();};room.onShow=id=>say(`Muffin kendiliğinden yaptı: ${TN[id]}`,1);
$('joy').onclick=()=>say(`Mutluluk yüzde ${Math.round(pet.p.hap)}. ${pet.bonus>0?`Koşuda %${Math.round(pet.bonus*100)} fazla yastık getiriyor`:pet.bonus<0?'Koşuda %25 az yastık getiriyor':'Sevdikçe, oynadıkça artar'}`,1);
// ---- the slipper. It costs a good deal of happiness; the family does not approve either
const SHOE={mother:['Bırak o terliği!','Kediye el kalkmaz!','Terliğim o işe yaramaz!'],father:['Ayıp ayıp.','Hayvana vurulur mu hiç?','Yazık değil mi oğluma?'],daughter:["Muffin'e vurma!",'Gel Muffin, ben seni korurum.','Aşk olsun!']},FAIR={mother:['Hak etti, vazomdu o!','Bir daha yapma!'],father:['Bu sefer haklısın.','Vazoyla uğraşma demiştim.'],daughter:['Muffin, yine mi vazo!','Tamam, bunu hak ettin.']},OWED={mother:['Hak etti, dünya para o!'],father:['Bu sefer haklısın.'],daughter:['Tamam, bunu hak ettin Muffin.']};
// what he breaks. Not often, and an unhappy cat much more often: something that was bought, with a warning before. Mending it costs pillows
const PREY={bed:['yatağı','yatağa'],post:['tırmalama direğini','direğe'],nip:['saksıyı','saksıya'],tree:['ağacı','ağaca'],tower:['kuleyi','kuleye'],tank:['akvaryumu','akvaryuma']};
const calmFor=h=>{(rec.wreck??={}).next=Date.now()+h*36e5*(pet.sad?.4:pet.p.hap>=75?1.5:1);saveRec();},preys=()=>FRAIL.filter(whole);
room.prey=()=>{const w=rec.wreck??={next:Date.now()+9e4};if(w.next-Date.now()>12*36e5)w.next=Date.now();return Date.now()<w.next||$('menu').hidden||pet.stage>1||!preys().length?'':pick(preys());};
room.onPlot=k=>{careKey='';if(k){S.near();buzz(30);say(`Muffin ${PREY[k][1]} göz dikti!`,1);}care();};
function ruin(k){rec.broken[k]=Date.now();room.stock(whole);calmFor(4);diary.note('wreck');careKey='';}
room.onBreak=k=>{ruin(k);buzz(90);say(`Muffin ${PREY[k][0]} kırdı!`,1);room.folk.cry({mother:['Dünyanın parasıydı o!','Süpürgeyi getirin.'],father:['Ben onu yeni kurmuştum!','Bu kedi beni batıracak.'],daughter:['Muffin! Ne yaptın sen?','O kaza oldu bence.']});care();};
function smack(){if(pet.p.asleep){say('Şşş, Muffin uyuyor',1);return;}if(pet.p.gone||!room.slap())return;if(!rec.seen.shoe){rec.seen.shoe=1;saveRec();}}
room.onSlap=why=>{buzz(60);S.meow();const was=pet.p.low,d=Math.round(-pet.smack(!!why));pet.add('fun',0);if(pet.p.gone){diary.add('Bardağı taşıran son terlikti. Gidiyorum.');careKey='';say('Muffin evi terk etti!',1);saveRec();setTimeout(()=>{careKey='';care();},window.TESTING?0:1500);return;}
  if(why==='wreck')calmFor(5);say(why==='wreck'?'Suçüstü! Eşya kurtuldu':why==='late'?'Kırdı ama şamarı da yedi':why?'Suçüstü! Bu şamar haklı':!was&&pet.p.low?'Valizini topluyor! Bir terlik daha yerse gider':pick(['Şap! Muffin alındı','Şap! Gururu kırıldı','Şap! Bunu unutmaz']),1);diary.note(why?'fair':'slap');room.folk.cry(why==='vase'?FAIR:why?OWED:SHOE);careKey='';care();};
// ---- ill, into the box and to the vet. The game with the box is in carrier.js, the visit in clinic.js; here is what is said and paid
function fellIll(){diary.add('Karnım ağrıyor. Kum kabı yüzünden. Kimseyi suçlamıyorum ama hepsini suçluyorum.');careKey='';saveRec();if(mode!=='menu'||$('menu').hidden||room.film)return;S.meow();say('Muffin hastalandı!',1);room.folk.cry({mother:['Bu çocuğun rengi soldu, veterinere götürelim.'],father:['Oğlumun neyi var? Kutuyu getirin.'],daughter:['Muffin iyi değil! Hemen veterinere!']});}
let cr=null;const CRATE={seen:'Kutuyu gördü ve ne demek olduğunu anladı',run:'Kaçıyor',watch:'Sana bakıyor, kıpırdama',now:'Bakmıyor. Şimdi, ona dokun!',treat:'Ödüle dayanamadı. Yerken dokun!',ate:'Ödülü yedi, yine kaçtı',got:'Yakaladın!',hiss:'Tıslıyor! Elini çek',calm:'Şimdi, patilere dokun',claw:'Tırmaladı! Tıslarken dokunma',again:'Son anda yine tutundu! Bir daha, daha çabuk',rim:'Dört patiyle tutundu! Patilere dokun, dördü birden kopsun',loose:'Fırladı gitti!',in:'İçeride! Başı içerideyken kapağı kapat',head:'Olmaz, başı dışarıda',latch:'Kapandı! Çabuk, iki mandala da dokun',burst:'Kapağı kafasıyla açtı',out:'Yine çıktı, kenara tutundu!',done:'Muffin kutuda. Veterinere!'};
function toVet(){if(pet.p.gone||!pet.p.ill||room.film)return;if(room.guest.here)return farewellGuest();rouse();cr={n:0,t:0,at:time,tries:0};room.carrier.level=rec.vets||0;show('crate');$('crt').textContent='Muffin kutuya girecek';crateButton('');care();}
function crateButton(k){const b=$('crb'),t=room.carrier.s.treats;b.dataset.k=k;b.hidden=!k;$('crz').hidden=!(k===''&&['rim','latch'].includes(room.carrier.s.phase));if(k==='treat'){b.textContent=t?`Ödül göster (${t})`:'Ödül bitti';b.disabled=!t;}else{b.disabled=false;b.textContent='Kapağı kapat';}queueMicrotask(lifted);}
room.onCrate=(k,v)=>{if(!cr)return;const e=$('crt');if(k==='paw'){buzz(12);e.textContent=v>3?'Dördü de koptu!':`${v} pati koptu, ${4-v} kaldı`;return;}if(k==='back'){if(time-cr.t>.7)e.textContent='Yine tutundu. Daha çabuk!';cr.t=time;return;}if(k==='click'){buzz(12);e.textContent=v>1?'Kilitlendi!':'Biri tamam, öbürü!';return;}
  if(k==='miss'){buzz(25);cr.tries++;e.textContent=pick(['Kaçtı! Sana bakarken tutulmaz','Gözünden kaçmadı, elinden kaçtı','Fark etti seni']);cr.t=time;return;}if(k==='run'&&time-cr.t<1.2)return;e.textContent=CRATE[k]||'';
  if(k==='claw')buzz(60);if(k==='got'){buzz(40);S.near();}if(k==='loose'||k==='out')cr.tries++;crateButton(['seen','run','watch','now','treat','ate','loose'].includes(k)?'treat':['in','head','burst'].includes(k)?'lid':'');
  if(k==='done'){buzz(60);S.power();const w=time;cr.done=w;setTimeout(()=>{if(cr?.done===w&&!$('crate').hidden)visit();},window.TESTING?0:1300);}};
$('crb').onclick=()=>{const k=$('crb').dataset.k;if(k==='treat'){if(room.carrier.treat())crateButton('treat');}else room.carrier.lid();};
$('crq').onclick=()=>{cr=null;saveRec();show('menu');care();};
{const v=new T.Vector3(),far=e=>(x,y,z)=>{v.set(x,y,z).project(cam);return v.z<1?Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY):1e9;};
  addEventListener('pointerdown',e=>{if(mode!=='menu'||$('crate').hidden||e.target.closest('button,a,.bot2'))return;wake();room.carrier.tap(far(e));});}
room.keepCrate=()=>{if(!$('crate').hidden)$('cri').style.width=Math.round(room.carrier.s.left*100)+'%';};
// the visit. It costs pillows; who has not got that many pays what there is
let bill=null;function visit(){cr=null;bill=null;$('cut').classList.remove('on');void $('cut').offsetWidth;$('cut').classList.add('on');$('vtb').hidden=true;$('vtt').textContent='';show('vet');}
room.onVet=(k,t)=>{if(k==='ouch'){buzz(50);return;}if(k==='on')return;if(k!=='bill'){$('vtt').textContent=t;return;}const pay=Math.min(VET,purse());bill={pay};$('vtt').textContent=pay>=VET?`Muayene ${nf(VET)} yastık. Kum kabını her gün temizle, bir daha hastalanmaz`:`Muayene ${nf(VET)} yastık. ${pay?`Sende ${nf(pay)} vardı, gerisini evdekiler tamamladı`:'Yastığın yoktu, evdekiler ödedi'}. Kum kabını her gün temizle`;$('vtb').textContent='Eve dön';$('vtb').hidden=false;queueMicrotask(lifted);};
addEventListener('pointerdown',e=>{if(!$('vet').hidden&&!bill&&!e.target.closest('button'))room.clinic.skip();});
$('vtb').onclick=()=>{if(!bill)return;earn(-bill.pay);bill=null;pet.cure();rec.vets=(rec.vets||0)+1;room.cone=true;diary.add(pick(['Veterinere götürüldüm. Kutuyla. Detayları avukatımla paylaşacağım.','Karnım geçti. Başımda bir huni var. Kimse gülmesin.','İğne oldum. Bağırmadım. Bağırdıysam da haklıydım.']));careKey='';saveRec();show('menu');care();S.power();say('Muffin iyileşti!',1);};
// ---- hide and seek. Eyes shut, she hides, and then the room has to be searched: drag to look about, tap where she might be
const KNEW={tv:'Televizyonun arkası sıcacıktı.',curtain:'Perde beni saklardı, kuyruğum saklanmadı.',sill:'Tülün arkasında görünmezim sanıyordum.',lump:'Battaniye oldum. Nefes alan bir battaniye.',under:'Gözlerimi kapatsam bulamazdı.',tree:'Ağaç oldum. Kuyruklu bir ağaç.',tower:'Kulede ışık yakmayacaktım.'};
let sk=null;function hideAndSeek(){show('seek');sk={s:'ask',lv:0};$('skt').textContent='Sen gözünü kapa, Muffin saklansın';$('skb').textContent='Kapattım';}
$('skb').onclick=()=>{if(!sk)return;if(sk.s==='look'){if(time-sk.hint<2)return;sk.hint=time;sk.helped++;S.meow();$('skt').textContent=room.seek.hint();return;}if(sk.s==='count')return;
  sk.s='count';let n=5;const b=$('dark').firstChild;$('dark').hidden=false;b.textContent=n;S.pat();const go=()=>{if(!sk||$('seek').hidden){$('dark').hidden=true;return;}n--;if(n>0){b.textContent=n;if(n<4)S.paw();else S.pat();if(n===2)room.hide(sk.lv);setTimeout(go,window.TESTING?60:760);return;}$('dark').hidden=true;if(!room.seek.spot)room.hide(sk.lv);Object.assign(sk,{s:'look',t:time,miss:0,helped:0,hint:-9});S.near();$('skt').textContent='Önüm arkam sağım solum sobe! Etrafa bak, saklandığı yere dokun';$('skb').textContent='İpucu';};setTimeout(go,window.TESTING?60:760);};
function sobe(){const s=time-sk.t,k=room.seek.spot,d=today(),q=rec.seek=rec.seek?.d===d?rec.seek:{d,n:0,best:rec.seek?.best||0},pay=q.n<5?30:0;room.find();sk.s='ask';sk.lv++;q.n++;if(!sk.helped&&(!q.best||s<q.best))q.best=Math.round(s*10)/10;if(pay)earn(pay);pet.play(7);pet.gain(3);buzz(30);S.power();
  $('skt').textContent=`Sobe! ${s.toLocaleString('tr-TR',{maximumFractionDigits:1})} saniye`+(pay?`, ${pay} yastık`:'')+(q.best&&!sk.helped&&q.best>=Math.round(s*10)/10?'. En hızlısı bu':'');$('skb').textContent='Bir daha';if(q.n===1)diary.add(`Saklambaç oynadık. ${Math.max(1,Math.round(s))} saniye dayandım. ${KNEW[k]}`);saveRec();care();}
$('skq').onclick=()=>{sk=null;$('dark').hidden=true;saveRec();show('menu');care();};
{let d=null;const v=new T.Vector3(),near=(x,y,z,e,r)=>{v.set(x,y,z).project(cam);return v.z<1&&Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY)<r;};
  addEventListener('pointerdown',e=>{if(mode!=='menu'||$('seek').hidden||e.target.closest('button,a'))return;wake();d={x:e.clientX,y:e.clientY,far:0};});
  addEventListener('pointermove',e=>{if(!d)return;const x=e.clientX-d.x;d.far+=Math.abs(x)+Math.abs(e.clientY-d.y);d.x=e.clientX;d.y=e.clientY;room.pan(-x/innerWidth*6);});addEventListener('pointercancel',()=>d=null);
  addEventListener('pointerup',e=>{const q=d;d=null;if(!q||q.far>14||!sk||sk.s!=='look')return;if(room.seek.touched((x,y,z)=>near(x,y,z,e,34)))return sobe();
    {if(room.folk.tap((x,y,z)=>near(x,y,z,e,42))){sk.helped++;S.pick(2);room.onTalk(room.seek.hint());return;}} // the family has seen where she went
    sk.miss++;S.bump();$('skt').textContent=pick(['Orada yok','Orada da yok','Soğuk, soğuk','Muffin kıkırdıyor','Bir daha bak']);});}
// ---- visits. My Muffin goes to a friend by link, theirs comes to me; whoever has had a visitor sends him home with something
rec.visits=Array.isArray(rec.visits)?rec.visits.slice(0,40):[];rec.got=Array.isArray(rec.got)?rec.got.slice(0,80):[];let host=null,gemFrom='';
const HOMES=['Koltukları bizimkinden yumuşak.','Mama kabı daha derindi.','Halılarını tırmalamadım. Bir kere.','Pencereden aynı vapuru gördüm.','Orada da vazo var. Not aldım.','Beni çok sevdiler, normal.'],rid=()=>Math.random().toString(36).slice(2,8);
const ticket=id=>({id:id||rid(),name:rec.name,hat:WEAR.findIndex(w=>w[0]===rec.wear)+1,fat:pet.p.fat,lv:pet.p.lv,gift:Math.random()*FINDS.length|0});
async function pass(text,url,b){try{if(await handOut({text:text+url}))return true;}catch(e){if(e.name==='AbortError')return false;}try{await navigator.clipboard.writeText(text+url);b.textContent='Link kopyalandı';return true;}catch{prompt('Linki kopyala:',url);return true;}}
async function sendVisit(b){if(!rec.name)return ask(()=>{show('diary');leaf='v';pages();sendVisit($('dl').querySelector('.big'));},()=>{show('diary');pages();});
  if(await pass(`${named(rec.name,'gen')} Muffin'i sana misafirliğe geliyor, kapıyı aç: `,base()+'#v='+packVisit(ticket()),b)){rec.visits.unshift({t:Date.now(),k:'out'});diary.add('Valizimi topladım, misafirliğe davetliyim. Uzun kalmam, yatağım burada.');saveRec();}}
const door=(h,t,b,f,x,g)=>{$('drn').textContent=h;$('drt').textContent=t;$('drb').textContent=b;$('drb').onclick=f;$('drx').textContent=x;$('drx').onclick=g;show('door');};
const fresh=id=>{if(rec.got.includes(id))return false;const d=today(),q=rec.vday?.d===d?rec.vday:rec.vday={d,n:0};if(q.n>=5)return false;q.n++;rec.got.unshift(id);return true;};
function receiveVisit(){if(pet.p.gone)return false;const m=/^#([vb])=([\w-]+)$/.exec(location.hash);if(!m)return false;const v=unpackVisit(m[2]),from=location.hash;setTimeout(()=>intoApp($('drap'),from),0);history.replaceState(null,'',location.pathname+location.search);if(room.film)room.skip(()=>{});if(!v)return false;
  if(m[1]==='b'){const fr=fresh('b'+v.id);door('Muffin döndü!',fr?`${named(v.name,'abl')} geliyor. Ağzında bir şey var, bir de 60 yastık getirmiş.`:`${named(v.name,'abl')} geliyor. Bu yolculuğun hediyesini zaten almıştın.`,'Kapıyı aç',()=>{wake();rouse();show('menu');S.bell();if(fr){earn(60);gemFrom=v.name;room.offer(FINDS[v.gift%FINDS.length]);diary.add(`${named(v.name,'gen')} evine gittim. ${pick(HOMES)}`);rec.visits.unshift({t:Date.now(),k:'back',n:v.name});unread=true;saveRec();}},'Sonra',()=>show('menu'));return true;}
  door(`${named(v.name,'gen')} Muffin'i kapıda`,'Misafirliğe gelmiş, ağzında bir şey tutuyor. İçeri alalım mı?','İçeri al',()=>{wake();rouse();show('menu');S.bell();host={...v,fresh:fresh('v'+v.id)};room.visit({hat:WEAR[v.hat-1]?.[0],fat:v.fat});say(`Hoş geldin, ${named(v.name,'gen')} Muffin'i!`,1);diary.add(`${named(v.name,'gen')} Muffin'i geldi. Adı da benimki gibi. Şüpheli.`);rec.visits.unshift({t:Date.now(),k:'in',n:v.name});saveRec();},'Şimdi değil',()=>show('menu'));return true;}
room.onGuestGift=(x,z)=>{if(!host?.fresh||room.gem)return;host.fresh=false;gemFrom=host.name;room.gemAt(FINDS[host.gift%FINDS.length],x,z);say(`${named(host.name,'gen')} Muffin'i hediye getirdi`,1);buzz(20);};
function farewellGuest(){const h=host;if(!h)return;room.guest.leave(()=>{host=null;careKey='';care();if(mode!=='menu'||$('menu').hidden)return;const go=()=>pass(`Muffin döndü! ${named(rec.name,'gen')} evinden eli boş yollamadık: `,base()+'#b='+packVisit(ticket()),$('drb')).then(ok=>{if(ok&&$('drb').textContent!=='Link kopyalandı')show('menu');});
  door('Güle güle Muffin!',`Eli boş yollamak olmaz. Linki ${named(h.name,'abl')} gelen sohbete at, açınca Muffin hediyeyle eve dönsün.`,'Hediyeyle yolla',()=>rec.name?go():ask(()=>{show('door');go();},()=>show('door')),'Böyle kalsın',()=>show('menu'));});}
// ---- her diary and what she found
let leaf='d',fpics=null,unread=false;const findPics=()=>fpics??=foodPics(R,makeFinds());
function pages(){for(const b of $('dseg').children)b.className=b.dataset.p===leaf?'on':'';const n=FINDS.filter(id=>rec.finds[id]).length;$('dseg').children[1].textContent=`Bulduklarım ${n}/${FINDS.length}`;
  if(leaf==='v'){$('dl').innerHTML='<p>Muffin bir linkle arkadaşının evine gider: orada oynar, küçük bir hediye bırakır. Arkadaşın onu hediyeyle geri yollar.</p><button class="big">Muffin\'i misafirliğe yolla</button>'+rec.visits.map(q=>`<p><small>${when(q.t)}</small></p>`).join('');[...$('dl').querySelectorAll('p')].slice(1).forEach((q,i)=>{const e=rec.visits[i];q.append(e.k==='out'?'Muffin misafirliğe gitti':e.k==='back'?`${named(e.n,'abl')} hediyeyle döndü`:`${named(e.n,'gen')} Muffin'i geldi`);});$('dl').querySelector('.big').onclick=e=>{wake();sendVisit(e.target);};return;}
  if(leaf==='a')return album();
  if(leaf==='d')$('dl').innerHTML=rec.diary.length?rec.diary.map(e=>`<p><small>${when(e.t)}</small></p>`).join(''):'<p>Henüz bir şey yazmadım. Sen gidince yazarım.</p>';else{const p=findPics();$('dl').innerHTML='<div class="g">'+FINDS.map(id=>rec.finds[id]?`<button data-i="${id}"><img src="${p[id]}" alt="">${NAMES[id]}</button>`:'<button class="no" disabled><i></i>Aranıyor</button>').join('')+'</div>';}
  if(leaf==='d')[...$('dl').children].forEach((q,i)=>rec.diary[i]&&q.append(rec.diary[i].x));$('dl').scrollTop=0;}
$('dg').onclick=()=>{wake();S.pick(2);unread=false;leaf='d';show('diary');pages();};$('dseg').onclick=e=>{const p=e.target.dataset.p;if(p){leaf=p;S.pick(3);pages();}};$('dx').onclick=()=>{show('menu');care();};
let from='';const card=(id,b)=>{$('fni').src=findPics()[id];$('fnn').textContent=NAMES[id];$('fnt').textContent=NOTES[id];$('fnx').textContent=b;show('find');};
$('dl').onclick=e=>{const id=e.target.closest('[data-i]')?.dataset.i;if(id){from='diary';card(id,'Kapat');}};$('fnx').onclick=()=>{if(from==='diary'){show('diary');pages();}else{show('menu');care();}from='';};
function pickUp(){const id=room.taken();if(!id)return;const had=rec.finds[id];if(gemFrom){rec.finds[id]=had||Date.now();if(had){earn(60);say(`${NAMES[id]} zaten vardı, yerine 60 yastık`,1);}}else{diary.keep(id,today());diary.add(`Bir ${NAMES[id].toLocaleLowerCase('tr-TR')} buldum. Verdim. Karşılığını bekliyorum.`);}gemFrom='';saveRec();pet.gain(8);S.gold();from='';card(id,'Rafa koy');}
room.onBring=()=>{say('Muffin sana bir şey getirdi, dokun al',1);buzz(20);};
let later=0,played=0;const bringOne=()=>{const id=diary.find(today(),FINDS,pet.p.lv);if(id){room.offer(id);return true;}};
// ---- feasts: once a day the card with the present, all day long the room and the family know about it
let feastNow='';function feastDay(){if(tour)return;const f=feast(room.clock?new Date(room.clock):new Date()),k=f?f.key:'';if(k!==feastNow){feastNow=k;room.feast(f);}if(!f||pet.p.gone||(rec.feasts??={})[f.key]||mode!=='menu'||$('menu').hidden||room.film)return;rec.feasts[f.key]=1;earn(f.pay);diary.add(f.note);saveRec();S.power();door(f.name,f.text,'Teşekkürler',()=>{show('menu');care();puff(V.set(0,1.6,-3),40,['#f2b83a','#b5362a','#8fa7a0','#fff'],5);},'',()=>{});}
// ---- somebody was away and is back
function back(since){const n=Date.now(),h=(n-since)/36e5;if(!since||h<AWAY||pet.p.gone)return;if(h>=6&&pet.p.hap<40&&preys().length&&Math.random()<.6){const k=pick(preys());ruin(k);unread=true;setTimeout(()=>say(`Sen yokken Muffin ${PREY[k][0]} kırmış`,1),2600);}if(diary.away(since,n,{own:rec.goods.filter(whole),hungry:pet.p.food<30,sand:pet.p.box>=4,weather:room.weather}))unread=true;saveRec();
  if(mode==='menu'&&!$('menu').hidden&&!room.film&&!pet.p.asleep&&room.greet()){say(`Muffin ${ago(h)} seni bekliyordu`,1);if(h>1.5)later=time+17;}}
$('fq').onclick=()=>{saveRec();show('menu');care();if(APP&&rec.tell===undefined&&pet.p.ate.length&&!tour)offerNews();};
$('cq').onclick=$('lq').onclick=$('tq').onclick=$('sdq').onclick=()=>{saveRec();show('menu');care();};
let pics=null;function meals(){pics??=foodPics(R,makeFood());$('fp').textContent=nf(rec.mama);$('fshelf').innerHTML=FOODS.map(([id,n,p,,,,lv])=>`<button data-f="${id}" class="${lv>pet.p.lv||p>rec.mama?'no':''}"><img src="${pics[id]}" alt="" draggable="false">${n}<small>${lv>pet.p.lv?`Seviye ${lv}`:`<i class="mc"></i>${p}`}</small></button>`).join('');}
const SAY={eat:['Miyav, nefis!','Bir tane daha?','Mırrr','Oh, tam sevdiğim'],bored:['Hep aynı mama mı?'],stuffed:['Tıka basa dolu ama çok mutlu','Hayır diyemedi, keyfi yerinde','Göbek büyüdü, Muffin bayıldı'],scare:['SALATALIK!']};
function serve(id){const f=FOODS.find(x=>x[0]===id);if(room.eating)return;const no=f[6]>pet.p.lv?`${f[1]} seviye ${f[6]} olunca açılır`:rec.mama<f[2]?`${f[2]-rec.mama} mama parası eksik. Koşuda her 100 yastık 1 mama parası`:'';if(no){$('ft').textContent=no;room.putDown();S.bump();return;}
  const how=pet.taste(id),was=pet.size,kg=pet.kg,b=pet.bonus;room.feed(id,how,cam);diary.note(id==='cuke'?'cuke':'feed');rec.mama-=f[2];pet.feed(id);let t=pick(SAY[how]);if(how!=='scare'){const dk=pet.kg-kg,db=pet.bonus-b;if(dk>=.1)t+=`. +${dk.toLocaleString('tr-TR',{maximumFractionDigits:1})} kg`+(db>=.01?`, koşuda +%${Math.round(db*100)} yastık`:'');}$('ft').textContent=t; // what it did for her, and what it will cost her
  if(pet.size!==was&&pet.size)setTimeout(()=>say(pet.size==='obez'?'Muffin obez oldu, zor kaçar!':'Muffin kilo aldı',1),1500);const x=$('fshelf').scrollLeft;meals();$('fshelf').scrollLeft=x;care();}
// drag food up from the shelf to her mouth; a plain tap serves it too, a sideways swipe scrolls
{const nd=e=>[e.clientX/innerWidth*2-1,1-(e.clientY-34)/innerHeight*2];let s=null;
  $('fshelf').addEventListener('pointerdown',e=>{const b=e.target.closest('[data-f]');if(!b||room.eating)return;wake();s={id:b.dataset.f,x:e.clientX,y:e.clientY,drag:0,b,p:e.pointerId};});
  addEventListener('pointermove',e=>{if(!s||e.pointerId!==s.p)return;if(!s.drag&&s.y-e.clientY>16&&s.y-e.clientY>Math.abs(e.clientX-s.x)&&room.hold(s.id)){s.drag=1;try{s.b.setPointerCapture(s.p);}catch{}}if(s.drag)room.move(cam,...nd(e));else if(Math.abs(e.clientX-s.x)>12)s.far=1;});
  addEventListener('pointerup',e=>{const q=s;s=null;if(!q||e.pointerId!==q.p)return;if(q.drag){if(room.near())serve(q.id);else room.putDown();}else if(!q.far)serve(q.id);});addEventListener('pointercancel',()=>{if(s?.drag)room.putDown();s=null;});}
// comb: every bit of the way over the coat counts. Laser: the dot is wherever the finger is
{let on=false,lx=0,ly=0,sum=0;const v=new T.Vector3(),over=e=>{const c=room.C,d=cam.position.distanceTo(holder.position),q=innerHeight/(d*Math.tan(cam.fov*Math.PI/360)*2);v.set(c.x,c.y+.47,c.z).project(cam);return Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY)<q*.8;};
  const go=e=>{const w=view(),nx=e.clientX/innerWidth*2-1,ny=1-e.clientY/innerHeight*2;if(w==='comb'){room.comb(cam,nx,ny,1);if(over(e)){room.pet();sum+=Math.hypot(e.clientX-lx,e.clientY-ly);if(sum>42){sum=0;const was=pet.p.clean;pet.brush(2.6);room.tuft();if(Math.random()<.4)S.scratch();care();if(was<100&&pet.p.clean>=100){$('ct').textContent='Pamuk gibi oldu!';diary.note('comb');S.power();}}}}
    else{v.set(nx,ny,.5).unproject(cam).sub(cam.position);const h=w==='wand'?.4:w==='sand'?.24:0,t=(h-cam.position.y)/v.y;if(t>0){v.multiplyScalar(t).add(cam.position);if(w==='laser')room.point(v.x,v.z);else if(w==='sand')room.scoop(v.x,v.z);else room.feather.point(v.x,v.z,Math.min(1.1,Math.max(0,ly-e.clientY)*.03));}}lx=e.clientX;ly=e.clientY;};
  addEventListener('pointerdown',e=>{if(mode!=='menu'||e.target.closest('button,a'))return;const w=view();if(w!=='comb'&&w!=='laser'&&w!=='wand'&&w!=='sand')return;wake();on=true;lx=e.clientX;ly=e.clientY;go(e);});addEventListener('pointermove',e=>{if(on)go(e);});for(const k of['pointerup','pointercancel'])addEventListener(k,()=>{if(on){on=false;room.point();room.scoop();room.comb(cam,0,0,0);}});
  room.keep=()=>{if(on&&view()==='laser'&&lx)go({clientX:lx,clientY:ly});};}
room.onHiss=hungry=>{pet.cheer(-2);say(hungry?'Önce mama!':pick(['Tısss! Yeter!','Tamam, bu kadar!','Muffin küstü']),1);buzz(70);};
room.onHunt=()=>{pet.play(4);care();};
room.onCatch=()=>{const was=pet.p.fun;pet.play(7);buzz(20);$('lt').textContent=was>=99?'Çok eğlendi, biraz nefes alsın':pick(['Yakaladı!','Hop!','Kaçırdı mı ne?','Bir daha!']);care();};
// a present waits once a day; missing a day or two does not break the row
const today=()=>Math.floor((Date.now()+3*36e5)/864e5);
function present(){const g=rec.gift||{};room.gift.visible=!pet?.p.gone&&g.day!==today();}
function unwrap(){const g=rec.gift||{},d=today(),n=g.day!==undefined&&d-g.day<=3?(g.n||0)+1:1,v=60+30*Math.min(n-1,6);rec.gift={day:d,n};saveRec();earn(v);room.gift.visible=false;puff(room.gift.position.clone().setY(.8),44,['#f2b83a','#b5362a','#8fa7a0','#fff'],6);S.buy();S.meow();say(n>1?`${n}. gün hediyesi: ${v} yastık`:`Muffin'den hediye: ${v} yastık`,1);menuInfo();}
function draw(dt,alpha=1){picture();
  if(mode==='menu')return drawHome(dt);if(cam.view)cam.clearViewOffset();
  const g=syncViews(),menu=mode==='menu',port=cam.aspect<.8,dead=P.mode==='dead',mult=P.mult;applyTheme(dt);pos.lerpVectors(prev.pos,cur.pos,alpha);const B=bend(P.s-(dead?0:(1-alpha)*P.speed*DT)),lat=lerp(W.x0??P.x,W.x1??P.x,alpha),NEAR=Math.abs(B.u)<9;
  if(!(dead&&P.dead==='fall')){const y=pos.y;if(NEAR)onBend(B,B.u,3.1,lat,pos);
    // a late swipe bends the way while she is already on it: she slides over to it instead of jumping
    const key=P.seg.i+(P.old?'o':'')+(P.want||''),o=W.slide??=new T.Vector3();if(W.key!==undefined&&key!==W.key&&W.at)o.copy(W.at).addScaledVector(D0,P.speed*dt).sub(pos).setY(0).clampLength(0,6);W.key=key;o.multiplyScalar(1-damp(8,dt));if(NEAR)pos.add(o);else o.set(0,0,0);pos.y=y;}(W.at??=new T.Vector3()).copy(pos);const ph=cur.ph-prev.ph<.5&&cur.ph>=prev.ph?lerp(prev.ph,cur.ph,alpha):cur.ph;g.live(P.s,time);
  const head=g.h*Math.PI/2;
  W.bank*=1-damp(5,dt);{onBend(B,B.u-1.6,3.1,0,V,D0);onBend(B,B.u+1.6,3.1,0,V,D1);const c=D0.z*D1.x-D0.x*D1.z;W.curve=lerp(W.curve||0,NEAR&&!dead?c*1.25:0,damp(18,dt));}W.roll=lerp(W.roll,clamp(W.bank+W.curve,-1,1),damp(16,dt));
  // body: always faces where it is really going, within an eighth of a second
  {const dx=pos.x-(W.px??pos.x),dz=pos.z-(W.pz??pos.z),go=mode==='run'&&!dead&&Math.hypot(dx,dz)>.02;W.px=pos.x;W.pz=pos.z;onBend(B,B.u+.5,3.1,0,V,D0);const along=Math.atan2(-D0.x,-D0.z),near=a=>a-Math.PI*2*Math.round((a-W.face)/(Math.PI*2));
    let a=go?Math.atan2(-dx,-dz)-along:0;a-=Math.PI*2*Math.round(a/(Math.PI*2));W.face=lerp(W.face,near(along+clamp(a,-.6,.6)*.8),first?1:damp(24,dt));}
  holder.position.copy(pos);holder.rotation.set(0,W.face,0);const slideX=clamp((P.lane*LANE-P.x)*.22,-.4,.4);holder.rotation.y+=W.roll*.22; // hind end swings wide in corners, as on a polished floor
  cat.look(!skip.fur&&dead&&P.dead==='lady'&&P.t>.32,lite?5:PHONE?8:0);cat.face(dead||P.robot>0);cat.group.rotation.z=menu?0:W.roll*.3-slideX*.5;
  const wild=P.zoom>0;cat.uni.uF.value=menu?1:.72;if(!cat.real)cat.meshes.forEach((m,i)=>m.visible=i===0||(lite?i===6||i===12:PHONE?i===4||i===8||i===12||i===15:i%3===2));
  const caught=dead&&P.dead==='lady';drawRival(alpha,dt);
  const held=dead&&P.dead==='lady'?clamp((P.t-.32)/.3,0,1):0,hug=held?clamp((P.t-1.35)/.3,0,1):0;
  const cry=P.t-HUG-.05,yell=hug?clamp(Math.max(Math.min(cry*12,(1.05-cry)*8),Math.min((cry-1.45)*12,(2-cry)*8),Math.min((cry-2.2)*9,(2.7-cry)*7)*.7),0,1):0; // mouth open for as long as she is heard
  if(menu)cat.pose('sit',0,time);else if(held)cat.pose('held',0,time,hug?{dt,beat:P.t<HUG+2.7?8:3.2,kick:P.t<HUG+2.7?.5:0,eyes:yell?.1:.4,yaw:-.12+.12*Math.sin(P.t*9)*(yell?1:.2),nod:yell?.28:-.05,mood:'angry',hiss:yell}:{dt,beat:9,kick:1,mood:'shock'});else if(dead&&P.dead==='lady')cat.pose('splat',0,time,{mood:'shock',dt});
  else if(dead&&P.landed)cat.pose('splat',0,time,{mood:'shock',dt});
  else if(P.robot>0){holder.position.y+=.44;cat.pose(P.slide>0?'sleep':'sit',ph,time,{dt,nod:.05,yaw:clamp(W.roll*.8-slideX,-.8,.8),mood:'wild'});}
  else if(wait>0&&!P.n)cat.pose('creep',0,time,{dt,low:1.2,wig:clamp((1.2-wait)*3,0,1),mood:'wild'});
  else cat.pose(P.air?'air':P.slide>0?'splat':'run',ph,time,{dt,speed:P.speed/12,duty:contact(P.speed),vy:clamp(P.vy/JUMP,-1,1),land:P.land,turn:clamp(W.roll*.9-slideX*1.8,-1,1),mood:wild?'wild':P.near>0||dead?'shock':''});
  if(dead&&P.dead==='fall'&&!P.landed)cat.group.rotation.x=-Math.min(.9,P.t*2);else{const b=blockAt(P.seg,P.s,P.x);cat.group.rotation.x=lerp(cat.group.rotation.x,!menu&&b&&!P.air&&P.s<b.a?.42:0,damp(18,dt));}
  W.sq=lerp(W.sq||0,0,damp(9,dt));{const k=RUN+(LAP-RUN)*held*held*(3-2*held);
    // flat on her belly across the parquet: wide, long and low, dust behind her, the camera goes down with her
    const low=!dead&&!menu&&P.slide>0&&!P.air&&P.robot<=0,was=W.flat||0;W.flat=lerp(was,low?1:0,damp(low?30-14*P.fat/15:16,dt));if(low&&!W.low)W.sq=.5;if(!low&&W.low&&!P.air)W.sq=-.45;W.low=low;const f=W.flat;
    if(P.prep>0)W.sq=Math.max(W.sq,.7);
    cat.group.scale.set(k*(1+W.sq*.12+.16*f),k*(1-W.sq*.16-.2*f),k*(1+W.sq*.05+.16*f));cat.group.rotation.y=f*Math.sin(time*21)*.05;
    if(low&&(W.dust=(W.dust||0)-dt)<0){W.dust=.042;for(const q of[-1,1])puff(V.copy(pos).addScaledVector(D0.set(-Math.sin(W.face),0,-Math.cos(W.face)),-.9).add(D1.set(Math.cos(W.face),0,-Math.sin(W.face)).multiplyScalar(q*.55)).setY(pos.y+.12),1,['#ffe9c9','#fff','#e9c79a'],1.5);}}
  bubble.visible=!menu&&(P.shield>0||P.safe>0);bubble.position.copy(pos).setY(P.y+.8);bubble.scale.setScalar(.82+Math.sin(time*5)*.03);
  const at=b=>{const w=P.d-b;for(let i=1;i<trail.length;i++)if(trail[i].d<=w){const u=trail[i-1],v=trail[i],t=(w-v.d)/Math.max(1e-4,u.d-v.d);return{p:V.lerpVectors(v.p,u.p,t),y:lerp(v.y,u.y,t)};}return null;};
  const atk=P.atk,fly=atk?.kind==='broom'&&atk.warn<=0&&!caught;
  // a spot behind (from the trail) or ahead of Muffin
  const spot=rel=>{if(rel<=0){const q=at(-rel);return q&&{p:q.p.clone(),y:q.y};}return P.s+rel<g.len+HALF?{p:g.world(P.s+rel,0,0),y:g.h*Math.PI/2,ahead:1}:null;};
  const over=w=>atk&&atk.warn<=0&&P.gap<7.2?Math.max(0,1-((atk.rel+P.gap)/w)**2):0; // how close her own weapon is to her
  const broom=lady.broom,bs=fly?spot(atk.rel):null;broom.visible=!!bs;if(bs){broom.position.copy(bs.p).setY(1.72+(atk.rel>1?(atk.rel-1)*.12:0)+.6*over(2.2));broom.rotation.set(0,bs.y,Math.sin(time*9)*.03);}
  // the robot under Muffin, or on its way out
  {const on=P.robot>0&&!dead;if(on){board.visible=true;board.position.copy(pos).setY(pos.y+.27);board.rotation.set(0,W.face+Math.sin(time*2)*.08,slideX*-.5+W.roll*.2);board.scale.setScalar(1+W.sq*.08);if(Math.random()<dt*9)puff(V.copy(pos).setY(pos.y+.2),1,['#4aeaa0','#fff'],1.2);if(P.robot<2.5)board.visible=Math.sin(time*26)>-.4;}
    else if(W.off){const q=W.off;q.t+=dt;q.p.addScaledVector(q.v,dt).addScaledVector(g.f,P.speed*.5*dt);board.visible=q.t<.9;board.position.copy(q.p).setY(q.p.y+.3+5*q.t-6*q.t*q.t);board.rotation.set(q.t*7,q.t*5,q.t*4);if(q.t>1)W.off=null;}else board.visible=false;}
  // she runs at the bottom edge of the picture, between the camera and Muffin but below the line of sight
  {const gap=caught?P.gap:P.gap*CLOSER,rr=at(gap);W.side=lerp(W.side,caught?.9:(P.lane>0?-1:P.lane<0?1:Math.sign(W.side)||1)*BESIDE,damp(5,dt));W.size=lerp(W.size||1,caught?HUGE:1,damp(caught?7:20,dt));her.scale.setScalar(W.size);
    if(rr&&!menu){her.position.copy(rr.p).setY(caught?topAt(blockAt(P.seg,P.s,P.x),P.s):topAt(blockAt(P.seg,P.s-gap,P.x),P.s-gap));her.position.x+=Math.cos(rr.y)*W.side;her.position.z-=Math.sin(rr.y)*W.side;if(atk?.kind==='pin'&&!caught)her.position.y+=1.35*over(2.6);her.rotation.set(0,rr.y,0);}else{g.world(P.s-(menu?4.9:gap),menu?-3.2:W.side,0,her.position);her.rotation.set(0,g.h*Math.PI/2,0);}
    her.visible=menu||P.gap<8.2;
    if(!held)lady.pose(menu?'wait':'run',time,W.thr,{speed:P.speed,turn:W.roll});
    if(held){ // picked up, told off, and then squeezed: she never was all that angry
      lady.hide=1;W.spot??=hugSpot(g);const e=held*held*(3-2*held),h=hug*hug*(3-2*hug),turn=P.why==='corner'?2.5*e:0,w=lerp(her.rotation.y,head-Math.PI*2*Math.round((head-her.rotation.y)/(Math.PI*2)),e)+turn,fx=-Math.sin(w),fz=-Math.cos(w),rx=Math.cos(w),rz=-Math.sin(w),sw=Math.sin(time*3.2)*.1*h,tall=W.size*lady.now.tall,out=lerp(.98,.47,h)*tall/1.24,q=W.spot.side,sd=q*(.1*h+sw*.3);her.rotation.y=w-q*h*.12;her.position.lerp(g.world(W.spot.s,W.spot.x,0,V),e);
      V.set(her.position.x+fx*out+rx*sd,her.position.y+tall*lerp(.8,.84,h)+Math.abs(Math.sin(time*9))*.05*(1-h),her.position.z+fz*out+rz*sd);holder.position.lerp(V,e);holder.rotation.set(0,w+(1-h)*Math.sin(time*9)*.09+yell*.12*Math.sin(time*13),0);
      {const m=holder.position,p=(i,f,s,y)=>(W.hands??=[new T.Vector3(),new T.Vector3()])[i].set(m.x+fx*f+rx*s,m.y+y,m.z+fz*f+rz*s);if(hug>.35){p(0,.1,-.3,.5);p(1,.1,.3,.5);}else{p(0,-.02,-.31,.68);p(1,-.02,.31,.68);}lady.pose(hug>.35?'hug':'hold',time,0,{grab:W.hands,side:q});}
      if(P.t>.36&&!W.told&&mode==='run'){W.told=1;$('msg').classList.remove('on');shout('caught',1);S.meow();W.hid=[];for(const[it,m]of g.items)if(Math.abs(it.s-P.s)<8&&m.visible){m.visible=false;if(it.mark)it.mark.visible=false;W.hid.push(m);}} // room for the two of them
     if(h>.2&&!W.hugged){W.hugged=1;S.protest();buzz(120);}
      if(h>.4&&(W.heart=(W.heart||0)-dt)<0){W.heart=.13;const q=hearts[W.hi=((W.hi||0)+1)%hearts.length];q.position.copy(her.position).lerp(holder.position,.4);q.position.y=her.position.y+2.95*lady.now.tall+rnd(0,.25);q.position.x+=rnd(-.55,.55);q.l=1;q.v=rnd(-.35,.35);}}}
  const eyeAt=held?pos.clone().lerp(V.copy(her.position).add(holder.position).multiplyScalar(.5).setY(her.position.y),held):pos;coinIM.visible=!held;
  const dg=dead||menu?0:Math.round(clamp(P.near/4,0,1)*(.2+.07*Math.sin(time*11))*20)/20;W.heat=lerp(W.heat||0,dead||menu?0:(mult-1)*.13,damp(4,dt));{const h=W.heat,a=Math.max(h,dg),u=veil.material.uniforms;veil.visible=a>.01;if(veil.visible){u.a.value=a;u.c.value.copy(hue(HEAT)).lerp(hue(DANGER),dg/(h+dg));}}
  const pin=lady.pin,ps=atk?.kind==='pin'&&atk.warn<=0?spot(atk.rel):null;pin.visible=!!ps;if(ps){pin.position.copy(ps.p).setY(.44);pin.rotation.set(-(P.d+atk.rel)/.42,ps.y,0,'YXZ');}
  strip.visible=!!atk&&!atk.hit&&!dead;if(strip.visible){strip.position.copy(g.world(P.s+.2,0,.035));strip.rotation.y=g.h*Math.PI/2;strip.material.color.copy(hue(atk.kind==='pin'?'#ff8a2a':'#4aa8ff'));strip.material.opacity=.35+.35*Math.sin(time*22);}
  // the braver, the hotter: fur stands up, eyes glow, the edge of the screen warms
  W.puff=lerp(W.puff,menu?1:1+(mult-1)*.13,damp(6,dt));cat.uni.uPuff.value=W.puff;cat.eyeGlow.copy(hue('#ff8a00')).multiplyScalar(.75+(mult>4?1.6+Math.sin(time*9)*.4:0));
  rain.visible=wild;if(wild){for(let i=0;i<RN;i++){const q=at(.8+i*.36)||{p:pos,y:yaw},cx=Math.cos(q.y),cz=-Math.sin(q.y),wv=Math.sin(i*.5-time*13)*.14,taper=1-(i/RN)**3;for(let b=0;b<6;b++)for(let e=0;e<2;e++){const u=(b+e-3)*.16*taper,o=(i*12+b*2+e)*3;rp[o]=q.p.x+cx*u;rp[o+1]=Math.max(.12,q.p.y+.58+wv);rp[o+2]=q.p.z+cz*u;}}rb.attributes.position.needsUpdate=true;}
  // pillows from every visible stretch
  let n=0;const next=P.seg.dirs.map(d=>views.get(P.seg.next[d])).filter(Boolean),segs=g.len-P.s<30?[g,...next]:[g];for(const q of segs)for(const c of q.data.coins){if(c.dead||n>=220)continue;if(q===g&&c.s<P.s-6)continue;q.world(c.s,c.x,c.y+Math.sin(time*3+c.s)*.09,V);Q.setFromEuler(EU.set(.45,time*1.9+c.s*.3,.2));M.compose(V,Q,ONE.setScalar(c.gold?1.05:.74));coinIM.setMatrixAt(n,M);const gold=c.gold?1:2;if(tint[n]!==gold){tint[n]=gold;coinIM.setColorAt(n,c.gold?GOLD:CREAM);coinIM.instanceColor.needsUpdate=true;}n++;}
  coinIM.count=n;coinIM.instanceMatrix.needsUpdate=true;
  fluffs(dt);
  for(const q of hearts){if(q.l>0){q.l-=dt*.8;q.position.y+=dt*.95;q.position.x+=dt*(q.v+Math.sin(time*4+q.v*20)*.35);q.quaternion.copy(cam.quaternion);q.scale.setScalar(.24*Math.min(1,(1-q.l)*8)*Math.min(1,q.l*4));}q.visible=q.l>0;}
  const old=views.get(P.old);
  // camera: always straight behind her. In a bend it comes round together with her, beginning a little before the corner and
  // done a little after it, over more metres the faster she runs. The new corridor is in sight before she is in it
  W.in=lerp(W.in||0,wait>0&&!P.n?1:0,first?1:damp(3.2,dt));const back=(port?8.1:7.2)+(wild?.3:0)-2.2*W.in;{const h0=Math.atan2(-B.a.x,-B.a.z),h1=Math.atan2(-B.b.x,-B.b.z),span=1.9+P.speed*.1,t=clamp((B.u+span+.5)/(2*span),0,1);let d=h1-h0;d-=Math.PI*2*Math.round(d/(Math.PI*2));let a=h0+d*t*t*(3-2*t)-yaw;a-=Math.PI*2*Math.round(a/(Math.PI*2));if(!caught)yaw+=a*(first?1:damp(26,dt));}
  const F=V.set(-Math.sin(yaw),0,-Math.cos(yaw)).clone(),Rr=new T.Vector3(Math.cos(yaw),0,-Math.sin(yaw));let fov;
  if(menu){const a=Math.sin(time*.22)*.22;cp.copy(pos).addScaledVector(F,port?6.2:4.8).addScaledVector(Rr,1.5+a*4).setY(1.7);look.copy(pos).setY(port?.72:.95);if(!port)look.addScaledVector(Rr,0);fov=port?50:42;first=true;}
  else{const tx=pos.clone();onBend(B,B.u,3.1,0,V,D0);tx.x+=D0.z*lat*.07;tx.z-=D0.x*lat*.07;const c=tx.clone().addScaledVector(F,-back).setY(Math.min(5.5,(port?5.0:4.5)+Math.max(-3,pos.y*.35))-.9*(W.flat||0)-1.1*W.in),l=tx.addScaledVector(F,port?4.2:5).setY(.55+Math.max(-4,pos.y*.4));
    const k=first?1:damp(kick>0?4:22,dt);kick=Math.max(0,kick-dt);if(!dead){cp.lerp(c,k);look.lerp(l,k);}
    if(caught){W.orb=lerp(W.orb||0,P.why==='corner'?.6:2.75,damp(3.2,dt));const o=W.orb,q=o/2.75,R0=lerp(back,port?5.1:4.5,q),fx=-Math.sin(yaw+o),fz=-Math.cos(yaw+o); // swing round Muffin, never through
      cp.set(eyeAt.x-fx*R0,eyeAt.y*held+lerp(port?4.15:3.7,2.6,q),eyeAt.z-fz*R0);{const e=V.copy(cp).sub(g.o).dot(g.r),k=clamp(e,-3.1,3.1)-e;cp.addScaledVector(g.r,k);cp.y+=Math.abs(k)*.45;cp.y=Math.min(cp.y,4.9);} // stay inside the corridor, clear of the furniture
      look.lerp(l.copy(eyeAt).addScaledVector(F,-.6*q*(1-held)).setY(eyeAt.y*held+1.4+.42*held),damp(12,dt));}else W.orb=0;
    if(dead&&!caught){c.copy(pos).addScaledVector(F,-1.35).setY(4.9);l.copy(pos).addScaledVector(F,.4).setY(Math.max(-3,pos.y)*.8);cp.lerp(c,damp(10,dt));look.lerp(l,damp(12,dt));}first=false;fov=(port?62:54)+Math.min(13,(wild?7:0)+clamp((P.speed-12)*.95,0,11))+4*(W.flat||0);}
  {let near=.2;if(!menu&&!dead&&NEAR&&B.a!==B.b){const w=2.75,ins=(x,z)=>{const p=x-B.c.x,q=z-B.c.z,ao=p*B.a.x+q*B.a.z,lo=Math.abs(p*-B.a.z+q*B.a.x),an=p*B.b.x+q*B.b.z,ln=Math.abs(p*-B.b.z+q*B.b.x);return lo<w&&ao<w||ln<w&&an>-w;};
      if(!ins(cp.x,cp.z))for(let i=1;i<18;i++){const t=i*.25;if(ins(cp.x-Math.sin(yaw)*t,cp.z-Math.cos(yaw)*t)){near=Math.min(3.9,t*.9+.35);break;}if(i===17)near=3.9;}}
    if(Math.abs(cam.near-near)>.01){cam.near=near;cam.updateProjectionMatrix();}}
  shake=Math.max(0,shake-dt);cam.position.copy(cp);if(shake>0)cam.position.add(V.set(rnd(-1,1),rnd(-1,1),rnd(-1,1)).multiplyScalar(shake*.35));cam.lookAt(look);cam.rotateZ(menu?0:W.roll*.07);if(Math.abs(cam.fov-fov)>.05){cam.fov=lerp(cam.fov,fov,menu?1:damp(5,dt));cam.updateProjectionMatrix();}
  // only what can be seen gets drawn: side corridors stay hidden behind the walls until the corner is near
  const far=g.len-P.s;g.g.visible=true;if(g.spill)for(const l of g.spill)l.visible=far<60;for(const q of next){if(far<30&&!q.g.visible)cause|=8;q.g.visible=far<30;if(far<30)q.all();}if(old){old.g.visible=P.s<11&&!caught;old.lampOut.visible=P.s<-1.5;}
  U.uTime.value=time;U.uKey.value.copy(pos).addScaledVector(F,menu?2.6:-2.2).addScaledVector(Rr,menu?1.6:.6).setY(3.4);if(held)U.uKey.value.lerp(V.copy(eyeAt).lerp(cp,.5).setY(eyeAt.y+3.2),held);
  const sb=blockAt(P.seg,P.s,P.x),onFloor=P.y>=0&&!P.hole(P.s,P.x)&&!(sb&&P.s<sb.a);catShade.visible=onFloor&&!held&&!fancy;const gy=topAt(blockAt(P.seg,P.s,P.x),P.s);catShade.position.set(pos.x,gy+.02,pos.z);catShade.rotation.y=W.face;const sh=1/(1+Math.max(0,P.y-gy)*.5);catShade.scale.set(1.3*sh,1,2.05*sh);herShade.visible=her.visible&&!fancy;herShade.position.set(her.position.x,.021,her.position.z);
  cat.tone(actor);hud();
  if(SH){fancy=!lite&&!sharp.plain&&!skip.shade;scene.updateMatrixWorld();ahead(R);if(fancy)SH.aside(()=>{const L=lampsNear(g,P.s),k=.92,at=(c,o,s,x,top)=>{const u=c.m.material.uniforms;u.uAt.value.set(o.position.x,o.position.z,g.r.x,g.r.z);floorEnds(u.uCut.value,g.data,s,x,top);};
      if(onFloor||held){const y=held?her.position.y:gy;at(catCast,holder,P.s,P.x,gy);if(held)catCast.m.material.uniforms.uCut.value.set(-99,99,-99,99);{const q=cat.group.scale.x/1.25;catCast.w=1.15*q;catCast.f=1.5*q;catCast.l=2*q;catCast.h=1.95*q;}catCast.draw(y,L,k,dt,holder.rotation.y);}else catCast.hide();
      if(her.visible){const s=P.s-P.gap*CLOSER;at(herCast,her,s,caught?P.x:W.side,her.position.y);if(caught||s<1)herCast.m.material.uniforms.uCut.value.set(-99,99,-99,99);herCast.h=2.9*W.size*lady.now.tall;herCast.w=1.7*W.size;herCast.l=herCast.f=1.05*W.size;herCast.draw(caught?her.position.y:0,L,k*.92,dt,her.rotation.y);}else herCast.hide();});
    else{catCast.hide();herCast.hide();}scene.matrixWorldAutoUpdate=!fancy;}
  R.render(scene,cam);scene.matrixWorldAutoUpdate=true;warm(R,1.6,missing());
}
const set=(id,v)=>{if(seen[id]!==v){$(id).textContent=seen[id]=v;cause|=2;}};
let cause=0;// what this frame did besides moving things: 1 built a piece of corridor, 2 changed numbers on the page, 4 showed words, 8 brought a corridor into sight
let hudAt=0;function hud(){if(mode!=='run'||(time-hudAt<.125&&time>=hudAt&&P.mult===seen.m))return;hudAt=time;set('sc',nf(P.score));set('dist',km(P.d));set('pc',nf(P.pillows));{const m=Math.floor((rec.crumb+P.pillows-paid)/100)+won;if(m!==seen.mm){if(m>(seen.mm||0)&&m>0)retrigger($('mc'),'up');seen.mm=m;$('mc').textContent=m;$('mcb').style.visibility=m?'':'hidden';}}if(ghost){const s=ghost.sim,d=Math.round(P.d-s.d);set('rv',s.mode!=='run'?`${race.name}: ${nf(race.score)}`:Math.abs(d)<10?`${race.name} yanında`:`${race.name} ${km(Math.abs(d))} m ${d>0?'geride':'önde'}`);}else set('rv','');set('pw',[P.shield&&'Baloncuk',P.magnet>0&&`Mıknatıs ${Math.ceil(P.magnet)}`,P.double>0&&`Çift puan ${Math.ceil(P.double)}`,P.paws>0&&`Süper pati ${Math.ceil(P.paws)}`,P.robot>0&&`Robot ${Math.ceil(P.robot)}`].filter(Boolean).join('\n'));const w=Math.round(P.zoom>0?P.zoom*20:P.fill/ZOOM_NEED*100);if(seen.w!==w)$('zf').style.transform=`scaleX(${(seen.w=w)/100})`;
  const m=P.mult,e=$('mult');if(m!==seen.m){if(m>1){const up=m>(seen.m||1);e.className='on';if(up)retrigger(e,'up');e.textContent='x'+m;}else if(!e.classList.contains('lost'))e.className='';seen.m=m;}
  if(m>1){const h=Math.round(P.hold/HOLD*12.5)*8;if(h!==seen.h)e.style.setProperty('--h',(seen.h=h)+'%');}}

// ---- controls
let tx=0,ty=0,down=false,last='',pid=-1;
addEventListener('pointerdown',e=>{if(e.target.closest('button,a'))return;if(mode==='run'&&P.mode==='dead'&&P.t>(P.dead==='lady'?HUG+2:.9))return finish();if(down&&e.pointerId!==pid&&!e.isPrimary)return;pid=e.pointerId;down=true;last='';tx=e.clientX;ty=e.clientY;});
addEventListener('pointermove',e=>{if(!down||e.pointerId!==pid)return;const x=e.clientX-tx,y=e.clientY-ty,k=Math.abs(x)>Math.abs(y)?(x<0?'L':'R'):(y<0?'U':'D');
  if(k===last){tx=e.clientX;ty=e.clientY;return;}                       // the same stroke going on
  if(Math.hypot(x,y)<(last?26:13))return;last=k;tx=e.clientX;ty=e.clientY;input(k);});
for(const k of['pointerup','pointercancel'])addEventListener(k,e=>{if(e.pointerId===pid)down=false;});
const KEYS={ArrowLeft:'L',a:'L',ArrowRight:'R',d:'R',ArrowUp:'U',w:'U',' ':'U',ArrowDown:'D',s:'D'};
addEventListener('keydown',e=>{if(e.repeat)return;if(e.key==='Escape'||e.key==='p')return mode==='run'?pause():mode==='pause'?resume():0;const k=KEYS[e.key];if(!k)return;if(mode==='run'){e.preventDefault();input(k);}});
function pause(){if(mode!=='run')return;mode='pause';show('pz');rest();}
function resume(){wake();mode='run';show('hud');lastT=performance.now();if(P.mode==='run'&&!lesson?.asks)lurk(.9);}
function home(){race=ghost=lesson=due=null;$('teach').hidden=true;taughtAt='';lady.call(heir||lady.other());heir='';reset();mode='menu';atHome(true);yaw=0;show('menu');if(location.hash.length>2)setTimeout(()=>{if(mode==='menu')receiveVisit()||receive();},0);}
$('dno').onclick=()=>{race=null;show('menu');};$('dgo').onclick=()=>launch();
const launch=()=>{if(tour)endTour(1);kick=0;bank=0;start(window.G?.seed);first=true;yaw=0;};
// the first run of a visit starts with what Muffin did
let shown=false;const blink=()=>retrigger($('cut'));
$('go').onclick=()=>{wake();if(pet.p.asleep){rouse();}if(shown||race||window.G&&!window.INTRO)return launch();shown=true;show('film');room.play(()=>{blink();launch();});};
$('film').onpointerdown=()=>{if(room.film)room.skip(()=>{blink();launch();});};
$('again').onclick=launch;$('pause').onclick=pause;$('res').onclick=resume;$('home').onclick=home;$('quit').onclick=()=>{finish();home();}; // leaving in the middle keeps what was won
// ---- things for the room: tap to see it in place, then buy
let want=null;
// ---- paper, floor and rug of the room. The first of each has always been there
const LOOKS={wall:[['grey','Koyu gri',0],['ovals','Halkalı',0],['paint','Yağlı boya',900],['kids','Çocuklu',1200],['roses','Güllü',1600],['boards','Lambri',2200],['sunny','Güneşli',2600],['leaves','Yapraklı',3200]],floor:[['laminate','Laminat',0],['mosaic','Parke',0],['terrace','Tuğla',1500],['octagon','Altıgen',1800],['cement','Karo',2400]],rug:[['red','Kırmızı',0],['none','Kilimsiz',0],['petrol','Petrol',1200],['mustard','Hardal',1200],['night','Gece',1600]]};
const mine=rec.room=Object.assign({at:{},own:[]},rec.room);if(!Array.isArray(mine.own))mine.own=[];const lookNow=k=>LOOKS[k].some(q=>q[0]===mine[k])?mine[k]:LOOKS[k][0][0],hasLook=(k,id)=>!LOOKS[k].find(q=>q[0]===id)[2]||mine.own.includes(k+':'+id),painted=(o={})=>room.paint({wall:lookNow('wall'),floor:lookNow('floor'),rug:lookNow('rug'),...o});room.settle(mine.at);painted();
let tab='buy';function goods(){for(const b of $('gseg').children)b.className=b.dataset.s===tab?'on':'';const b=$('gbuy');b.style.display='';if(tab==='move'){$('gp').textContent=nf(purse());$('gshelf').innerHTML='';b.disabled=false;b.style.opacity=1;b.textContent='Eski yerlerine';b.style.display=Object.keys(mine.at).length?'':'none';$('gt').textContent='Eşyayı parmağınla sürükle, dokununca döner';return;}if(tab==='buy')return wares();
  $('gp').textContent=nf(purse());const on=want||lookNow(tab);$('gshelf').innerHTML=LOOKS[tab].map(([id,n,p])=>`<button data-g="${id}" class="${on===id?'sel':''}">${n}<small>${lookNow(tab)===id?'Kullanılıyor':hasLook(tab,id)?'Senin':nf(p)}</small></button>`).join('');const w=LOOKS[tab].find(q=>q[0]===on),own=hasLook(tab,on);$('gt').textContent='';b.disabled=lookNow(tab)===on||!own&&purse()<w[2];b.style.opacity=b.disabled?.6:1;b.textContent=lookNow(tab)===on?'Kullanılıyor':own?'Kullan':purse()<w[2]?`${nf(w[2]-purse())} yastık eksik`:`${nf(w[2])} yastığa al`;}
$('gseg').onclick=e=>{const t=e.target.dataset.s;if(!t)return;S.pick(3);room.leave();painted();want=null;tab=t;goods();$('gshelf').scrollLeft=0;};
// dragging things about, seen from above. Where it does not fit it goes back to where it was
{const v=new T.Vector3(),at=e=>{v.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const t=-cam.position.y/v.y;return v.multiplyScalar(t).add(cam.position);};let d=null;
  addEventListener('pointerdown',e=>{if(mode!=='menu'||$('goods').hidden||tab!=='move'||e.target.closest('button,a'))return;const p=at(e),k=room.grabAt(p.x,p.z);if(!k)return;wake();const w=room.spot(k);d={k,was:[...w],dx:w[0]-p.x,dz:w[1]-p.z,x:e.clientX,y:e.clientY,far:0,ok:1};S.pick(2);});
  addEventListener('pointermove',e=>{if(!d)return;d.far=Math.max(d.far,Math.hypot(e.clientX-d.x,e.clientY-d.y));if(d.far<7)return;const p=at(e);d.ok=room.lug(d.k,p.x+d.dx,p.z+d.dz);$('gt').textContent=d.ok?'Buraya olur':'Buraya sığmıyor';});
  const up=()=>{if(!d)return;const q=d;d=null;if(q.far<7){const w=q.was,ok=room.turns(q.k)&&room.lug(q.k,w[0],w[1],w[2]+Math.PI/2);if(!ok){room.back(q.k,w);S.bump();}else S.turn();}else if(!q.ok){room.back(q.k,q.was);S.bump();$('gt').textContent='Oraya sığmadı, yerine döndü';}else{S.drop();$('gt').textContent=pick(['Güzel oldu','Muffin onayladı','Yakıştı']);}
    room.set(q.k);mine.at=room.where();saveRec();$('gbuy').style.display=Object.keys(mine.at).length?'':'none';};addEventListener('pointerup',up);addEventListener('pointercancel',up);}
function wares(){$('gp').textContent=nf(purse());$('gshelf').innerHTML=GOODS.map(([id,n,p])=>`<button data-g="${id}" class="${want===id?'sel':''}">${n}<small${cracked(id)?' style="color:#ff7a66"':''}>${cracked(id)?'Kırık':owns(id)?'Evde':nf(p)}</small></button>`).join('');
  const w=GOODS.find(x=>x[0]===want),b=$('gbuy');if(w&&cracked(w[0])){const c=mending(w[0]);$('gt').textContent=w[0]==='tank'?'Muffin kırdı. Balıklar kavanozda, iyiler':'Muffin kırdı. Tamir edilince yerine döner';b.disabled=purse()<c;b.style.opacity=b.disabled?.6:1;b.textContent=b.disabled?`Tamire ${nf(c-purse())} yastık eksik`:`${nf(c)} yastığa tamir et`;return;}$('gt').textContent=w?w[3]:'Muffin aldığın her şeyi kullanır';b.disabled=!w||!owns(w[0])&&purse()<w[2];b.style.opacity=b.disabled?.6:1;b.textContent=!w?'Birini seç':owns(w[0])?'Kullansın':purse()<w[2]?`${nf(w[2]-purse())} yastık eksik`:`${nf(w[2])} yastığa al`;}
$('gs').onclick=()=>{wake();rouse();want=null;tab='buy';show('goods');goods();};$('gx').onclick=()=>{room.leave();painted();show('menu');};
$('gshelf').onclick=e=>{const b=e.target.closest('[data-g]');if(!b)return;const x=$('gshelf').scrollLeft;want=b.dataset.g;if(tab==='buy')room.try(want);else painted({[tab]:want});S.pick(4);goods();$('gshelf').scrollLeft=x;};
$('gbuy').onclick=()=>{if(tab==='move'){mine.at={};room.settle({});saveRec();S.turn();goods();return;}if(tab!=='buy'){const id=want;if(!id)return;const q=LOOKS[tab].find(x=>x[0]===id);if(!hasLook(tab,id)){if(purse()<q[2])return;earn(-q[2]);mine.own.push(tab+':'+id);S.meow();}mine[tab]=id;S.buy();painted();saveRec();want=null;goods();return;}const w=GOODS.find(x=>x[0]===want);if(!w)return;if(cracked(w[0])){const c=mending(w[0]);if(purse()<c)return;earn(-c);delete rec.broken[w[0]];pet.cheer(3);calmFor(3);saveRec();room.stock(whole);room.arrive(w[0]);S.power();$('mp').textContent=nf(purse());goods();return;}if(!owns(w[0])){if(purse()<w[2])return;earn(-w[2]);rec.goods.push(w[0]);{const q=rec.wreck??={next:0};q.next=Math.max(q.next,Date.now()+18e5);}saveRec();room.stock(whole);room.arrive(w[0]);S.meow();goods();}else{room.act(w[0]);room.leave();show('menu');}};
// ---- messages while the game is shut: asked for once, after his first meal, and a switch among the tasks
const telling=()=>{$('tell').textContent=rec.tell?'Bildirimleri kapat':'Bildirimleri aç';};
async function tellMe(on){if(!on){rec.tell=false;saveRec();telling();return;}const ok=await APP.ask();rec.tell=ok;saveRec();telling();say(ok?'Muffin acıkınca haber verecek':'Bildirimlere Ayarlar\'dan izin ver',1);}
const offerNews=()=>door('Haber versin mi?','Acıkınca ya da valizini toplayınca telefonuna bildirim gelir. Çoğu gün gelmez, gece hiç gelmez.','Haber versin',()=>{show('menu');tellMe(true);},'Gerek yok',()=>{rec.tell=false;saveRec();telling();show('menu');});
if(APP){$('tell').hidden=false;telling();}// ---- the ranking, in the app only: Game Center keeps it. Everybody who has the app is on it; with friends testing it that is the friends
const LIST=APP?.board;let scope='week',boardFrom='tasks',boardN=0,member=false;
async function enter(ask){if(!LIST)return false;const r=await LIST.enter(ask);member=!!r.on;if(member){if(!rec.gc){rec.gc=1;saveRec();}if(rec.score>(rec.sent||0))await send1(rec.score);}return member;}
async function send1(s){try{await LIST.send(s);if(s>(rec.sent||0)){rec.sent=s;saveRec();}return true;}catch{return false;}}
// after a run: the score goes there, and back comes how he stands this week
async function ranked(s){$('orn').hidden=true;if(!LIST)return;$('orb').hidden=false;if(!member||s<=0)return;const run=rec.runs;if(!await send1(s))return;try{const t=standing(await LIST.top('week'),nf);if(!t||mode!=='over'||rec.runs!==run)return;$('orn').textContent=t;$('orn').hidden=false;}catch{}}
function boardSays(t,b,f){const e=$('bl');e.textContent='';const p=document.createElement('p');p.textContent=t;e.append(p);if(b){const q=document.createElement('button');q.className='big';q.textContent=b;q.onclick=f;e.append(q);}}
async function ranks(ask){const n=++boardN;for(const b of $('bseg').children)b.className=b.dataset.p===scope?'on':'';boardSays('Sıralama geliyor');if(!member&&!await enter(ask)){if(n===boardN)boardSays('Arkadaşlarınla aynı listede olmak için Game Center\'a giriş yap. Sayfa açılmazsa telefonda Ayarlar, Game Center\'dan girebilirsin.','Giriş yap',()=>ranks(true));return;}
  let r;try{r=await LIST.top(scope);}catch{if(n===boardN)boardSays('Listeye ulaşılamadı. İnternetin varsa biraz sonra yine bak.','Yeniden dene',()=>ranks(false));return;}
  if(n!==boardN)return;const l=rows(r);if(!l.length)return boardSays(scope==='week'?'Bu hafta henüz kimse koşmadı. İlk sen ol.':'Liste boş. İlk sen ol.');
  const e=$('bl');e.textContent='';for(const q of l){const d=document.createElement('div');d.className='r'+(q.me?' me':'')+(q.far?' far':'');d.setAttribute('role','listitem');for(const[t,x]of[['b',q.rank],['span',q.name],['i',nf(q.score)]]){const c=document.createElement(t);c.textContent=x;d.append(c);}e.append(d);}e.scrollTop=0;}
if(LIST){APP.onBoard=()=>{if(mode!=='menu'||room.film||pet.p.gone)return;boardFrom='menu';show('board');ranks(false);};$('rnk').hidden=false;if(rec.gc)setTimeout(()=>enter(false),2500);}
for(const[b,from]of[['rnk','tasks'],['orb','over']])$(b).onclick=()=>{wake();boardFrom=from;show('board');ranks(false);};
$('bseg').onclick=e=>{const p=e.target.dataset.p;if(p){scope=p;S.pick(3);ranks(false);}};$('bx').onclick=()=>{boardN++;show(boardFrom);};
// ---- the first visit. Muffin himself says what there is to do, one thing at a time; a ring shows where, and nothing else can be touched
// until it is done. In two parts: before the first run, and when he comes home from it. rec.seen.intro: 1 after the first, 2 after both
let tour=null,strokes=0;const newcomer=rec.runs<3&&!rec.seen.intro&&rec.pet.lv===1&&!rec.pet.ate.length&&!rec.pet.gone,box=e=>{const r=e.getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2,r.width/2+5,r.height/2+5];};
const TOUR={
  pet:{in:'menu',say:'Ben Muffin. Başımı okşa, tanışalım.',at(){V.set(0,.12,-.1);cat.bones.head.localToWorld(V).project(cam);return[(V.x+1)/2*innerWidth,(1-V.y)/2*innerHeight,50,50];},may:e=>{const[x,y]=TOUR.pet.at();return!e.target.closest('button,a')&&Math.hypot(e.clientX-x,e.clientY-y)<95;},done:()=>strokes>1.1,next:'food'},
  food:{in:'menu',say:'Fena değildi. Peki mamam nerede?',at:()=>box(rings.food),may:e=>rings.food.contains(e.target),done:()=>!$('feed').hidden,next:'meal'},
  meal:{in:'feed',say:'Birini seç, ağzıma getir.',at:()=>box($('fshelf').firstElementChild),may:()=>true,done:()=>pet.p.ate.length>0&&!room.eating,next:'run',back:'food'},
  run:{in:'menu',say:'Mama yastıkla alınır, yastık da koşuda toplanır. Hadi koş!',at:()=>box($('go')),may:e=>$('go').contains(e.target),done:()=>mode!=='menu'||room.film},
  shop:{in:'menu',say:'Topladığın yastıklarla bana eşya al. Ne alırsan kullanırım.',at:()=>box($('gs')),ok:1,next:'care'},
  care:{in:'menu',say:'Her gün mama ver, kumumu temizle, biraz da sev. Yoksa küserim, evden bile kaçarım.',at:()=>box(rings.sand),ok:1}};
function step2(k){tour=k||null;strokes=0;const e=$('coach');$('best').style.visibility=tour?'hidden':'';panes();if(!tour){e.hidden=true;return;}const s=TOUR[k];e.querySelector('p').textContent=s.say;$('cob').hidden=!s.ok;$('cos').hidden=!!s.ok&&!s.next;$('coh').hidden=!(LIST&&k==='pet');S.pick(3);e.dataset.k=k;}
function endTour(n){rec.seen.intro=n;saveRec();step2();}
function guide(dt){const quiet=window.G&&!window.INTRO,menu=mode==='menu'&&!$('menu').hidden&&!room.film&&!room.guest.here;
  if(!tour){if(quiet||!menu)return;if(newcomer&&!rec.seen.intro){if(pet.p.asleep)pet.rouse();pet.p.up=Date.now()+12e5;room.act('hello');step2('pet');}else if(rec.seen.intro===1&&rec.runs>0)step2('shop');else return;}
  const s=TOUR[tour],e=$('coach'),bub=e.children[1];if(room.petting)strokes+=dt;
  if(s.done?.()){if(tour==='run'){endTour(1);return;}if(tour==='meal'){if((strokes+=dt)<.9){e.hidden=true;return;}show('menu');care();}step2(s.next);return;}
  if($(s.in).hidden||room.film||room.eating){e.hidden=true;if(s.back&&menu)step2(s.back);return;}
  e.hidden=false;const[x,y,q,r]=s.at(),W=innerWidth,H=innerHeight,w=bub.offsetWidth,h=bub.offsetHeight,up=y-r-h-26>8,bx=clamp(x-w/2,16,W-w-16),by=up?y-r-h-20:Math.min(H-h-10,y+r+20);
  {const i=e.firstElementChild,b=i.style;b.transform=`translate(${x.toFixed(1)}px,${y.toFixed(1)}px)`;b.setProperty('--w',2*Math.round(q)+'px');b.setProperty('--h',2*Math.round(r)+'px');i.className=tour==='pet'?'o':'';}bub.className=up?'up':'dn';bub.style.transform=`translate(${bx.toFixed(1)}px,${by.toFixed(1)}px)`;bub.style.setProperty('--x',clamp(x-bx,20,w-20).toFixed(0)+'px');}
// what is not asked for does not happen; the bubble shakes its head
for(const k of['pointerdown','click','keydown'])addEventListener(k,e=>{if(!tour||$('coach').hidden||$('coach').contains(e.target)||e.key==='Tab'||TOUR[tour].may?.(e))return;e.stopImmediatePropagation();if(k!=='click'||!e.pointerType)retrigger($('coach'),'nudge');},true);
$('cob').onclick=()=>{const n=TOUR[tour]?.next;if(n)return step2(n);endTour(2);care();if(APP&&rec.tell===undefined)offerNews();};
$('cos').onclick=()=>{endTour(2);room.act('sit');};$('coh').onclick=()=>{endTour(2);haul();};
$('how').onclick=()=>{again=true;race=null;launch();};
// ---- what this is, who made what, and what it knows about you: nothing
$('abo').onclick=()=>{const v=APP?.version?`Sürüm ${APP.version}`:'';$('abt').innerHTML='<h3>Muffin</h3><p class="v"></p><p>Gerçek bir kedinin oyunu. Kendisi gri, tombul ve erkek; mama saatini hiç kaçırmaz.</p><h3>Gizlilik</h3><p>Biz senden hiçbir bilgi toplamayız. Reklam yok, izleme yok. Kaydın, adın ve fotoğrafların bu telefonda durur.'+(APP?' Game Center\'a girdiysen koşu puanın oraya gönderilir ve sıralamada görünür.':'')+'</p><p>Meydan okuma ya da misafirlik linki yollarsan, linkin içinde yazdığın ad ve koşun olur. Başka kimseye bir şey gitmez.</p><h3>Emeği geçenler</h3>'+MADE_WITH.map(()=>'<details><summary></summary><pre></pre></details>').join('');const q=$('abt').querySelector('.v');q.textContent=v;q.hidden=!v;[...$('abt').querySelectorAll('details')].forEach((d,i)=>{const[n,c,l]=MADE_WITH[i];d.firstChild.textContent=n;d.lastChild.textContent=c+'\n\n'+TEXTS[l];});show('about');$('abt').scrollTop=0;};
$('abx').onclick=()=>show('tasks');
$('tell').onclick=()=>tellMe(!rec.tell);
// ---- moving house: the save as a code, or straight into the app
const APPLE=!APP&&/iphone|ipod/i.test(navigator.userAgent);
let bag='';// packed when the page opens: Safari only lets the finger itself copy or leave for an app, not something that took a moment
function haul(){bag='';luggage().then(c=>bag=c);show('haul');$('hao').hidden=!APPLE;$('hac').className=APPLE?'':'big';$('hac').textContent='Kodu kopyala';$('hat').textContent=APPLE?'Uygulama bu telefonda kuruluysa Muffin tek dokunuşla oraya geçer. Başka telefon için kodu kopyala, orada “Kod gir” de.':'Kodu kopyala, Muffin\'in taşınacağı yerde “Kod gir” de. Albümdeki fotoğraflar burada kalır.';}
const luggage=()=>{saveRec();return packSave({...rec,frame:0,coins:get('muffinSave_v4')});};
async function moveIn(code){const o=await unpackSave(code);if(!o){say('Bu kod eksik ya da yanlış',1);return false;}
  const lv=Math.max(1,o.pet.lv|0),go=()=>{const coins=o.coins;delete o.coins;o.tell=rec.tell;o.pet.t=Math.min(Date.now(),+o.pet.t||Date.now());moved=true;put('muffin3d_v1',o);if(coins&&typeof coins==='object')put('muffinSave_v4',coins);if(APP)for(const k of KEPT)APP.keep(k,localStorage.getItem(k));setTimeout(()=>location.reload(),APP?400:60);};
  if(rec.runs>0||rec.pet.lv>1)door('Muffin geldi!',`Seviye ${lv}, ${nf(o.coins?.coins|0)} yastık. Buradaki seviye ${rec.pet.lv} Muffin'in yerine geçecek.`,'Yerleşsin',go,'Vazgeç',()=>show('menu'));else go();return true;}
$('hau').onclick=()=>{wake();haul();};$('hax').onclick=()=>show('menu');$('hao').onclick=()=>{if(bag)location.href='muffin://kayit/'+bag;};
$('hac').onclick=async()=>{const c=bag;if(!c)return;try{await navigator.clipboard.writeText(c);$('hac').textContent='Kod kopyalandı';}catch{prompt('Kodu kopyala:',c);}};
$('hai').onclick=()=>{const c=prompt('Kodu yapıştır:');if(c)moveIn(c);};
if(APP){APP.onAway=()=>pause();APP.onSave=moveIn;document.addEventListener('visibilitychange',()=>{if(document.hidden){saveRec();tellNow();}});}
$('tk').onclick=()=>{wake();show('tasks');menuInfo();};$('tx').onclick=()=>show('menu');
// ---- a picture to keep: the room as it is now, printed on instant film
let film=null;
const eyeOf=new T.PerspectiveCamera();function snapPhoto(){picture();const old=R.getPixelRatio(),w=innerWidth,h=innerHeight,k=1080/Math.min(w,h);R.setPixelRatio(Math.min(3,k));R.setSize(w,h,false);U.uRes.value.set(w*R.getPixelRatio(),h*R.getPixelRatio());cat.look(true,0);room.quiet();
  {const c=eyeOf,p=holder.position,two=room.guest.here&&Math.hypot(room.guest.G.x-p.x,room.guest.G.z-p.z)<1.6,lap=p.y>.6&&room.folk.where==='seat',mx=two?(p.x+room.guest.G.x)/2:p.x,size=two?2.1:lap?2.5:1.62;c.position.set(mx*.7,3.1+p.y*.3,p.z+9.5);if(!two&&!lap)room.portrait();c.aspect=w/h;c.near=.3;c.far=80;const d=c.position.distanceTo(p);c.fov=2*Math.atan(size/2/d*(w<h?h/w:1))*180/Math.PI;c.lookAt(mx,p.y+(lap?.75:.52),p.z);c.updateProjectionMatrix();c.updateMatrixWorld();c.layers.mask=cam.layers.mask;R.render(scene,c);}
  const c=document.createElement('canvas');c.width=1200;c.height=1440;const g=c.getContext('2d'),src=R.domElement,q=Math.min(src.width,src.height),sx=(src.width-q)/2,sy=(src.height-q)/2;
  g.fillStyle='#f3ead6';g.fillRect(0,0,1200,1440);g.drawImage(src,sx,sy,q,q,60,60,1080,1080);g.strokeStyle='#0002';g.lineWidth=2;g.strokeRect(60,60,1080,1080);g.fillStyle='#b3261e';g.textAlign='center';g.font='400 128px S,serif';g.fillText('Muffin',600,1275);g.font='600 44px A,sans-serif';g.fillStyle='#51463a';g.fillText(new Date().toLocaleDateString('tr-TR',{day:'numeric',month:'long',year:'numeric'}),600,1352);
  R.setPixelRatio(old);size();return c;}
// the album: the last twelve, small enough to keep here. One of them can hang in the frame on the wall
let shots=null,open1=null;const pictures=()=>shots??=(get('muffin3d_album').l||[]).filter(q=>q&&typeof q.s==='string'&&q.s.startsWith('data:image/')).slice(0,12),keepShots=()=>{while(!put('muffin3d_album',{l:shots})&&shots.length>1)shots.splice(shots.length-(shots[shots.length-1].t===rec.frame?2:1),1);};
function hang(){const q=pictures().find(p=>p.t===rec.frame);if(!q)return room.frame(null);const i=new Image();i.onload=()=>room.frame(i);i.src=q.s;}
function album(){const l=pictures();$('dl').innerHTML=l.length?'<div class="g">'+l.map((q,i)=>`<button data-a="${i}" class="${q.t===rec.frame?'up':''}"><img class="ph" src="${q.s}" alt="">${new Date(q.t).toLocaleDateString('tr-TR',{day:'numeric',month:'short'})}</button>`).join('')+'</div>':'<p>Albüm boş. Odadayken Fotoğraf\'a dokun, Muffin poz versin.</p>';$('dl').scrollTop=0;
  for(const b of $('dl').querySelectorAll('[data-a]'))b.onclick=()=>{const q=l[+b.dataset.a];open1=q;S.pick(3);$('fi').src=q.s;film=null;$('fs').style.display='none';paper();show('foto');};}
const paper=()=>{$('fw').textContent=open1&&open1.t===rec.frame?'Duvardan indir':'Duvara as';};
$('fw').onclick=()=>{if(!open1)return;rec.frame=rec.frame===open1.t?0:open1.t;saveRec();hang();S.pat();paper();if(rec.frame){say('Fotoğraf duvarda',1);$('fx').click();}};
$('ph').onclick=()=>{wake();const c=snapPhoto();{const m=document.createElement('canvas');m.width=m.height=440;m.getContext('2d').drawImage(c,60,60,1080,1080,0,0,440,440);open1={t:Date.now(),s:m.toDataURL('image/jpeg',.8)};pictures().unshift(open1);const cut=shots.splice(12);if(cut.some(q=>q.t===rec.frame))shots[11]=cut.find(q=>q.t===rec.frame);keepShots();$('fs').style.display='';paper();}blink();S.shutter();c.toBlob(b=>{if(!b||mode!=='menu'||$('menu').hidden)return;film=new File([b],'Muffin.jpg',{type:'image/jpeg'});$('fi').src=URL.createObjectURL(b);show('foto');},'image/jpeg',.92);};
$('fx').onclick=()=>{if(film)URL.revokeObjectURL($('fi').src);if(film)show('menu');else{leaf='a';show('diary');pages();}film=null;};
$('fs').onclick=async()=>{try{if(await handOut({files:[film]}))return;}catch(e){if(e.name==='AbortError')return;}const a=document.createElement('a');a.href=$('fi').src;a.download='Muffin.jpg';a.click();};
// ---- touching the room: stroke Muffin, tap a thing to have it used, tap the floor to call, drag to look round
{const v=new T.Vector3(),unit=()=>innerHeight*zoom.k/(cam.position.distanceTo(holder.position)*Math.tan(cam.fov*Math.PI/360)*2),away=(x,y,z,e)=>{v.set(x,y,z).project(cam);return Math.hypot((v.x+1)/2*innerWidth-e.clientX,(1-v.y)/2*innerHeight-e.clientY);},reach=r=>r*clamp(unit()/110,.6,1),on=(x,y,z,e,r)=>away(x,y,z,e)<reach(r), // a finger covers less when the room is drawn small
    hit=(e,k=1)=>{const c=room.C;return away(c.x,c.y+.4,c.z,e)<Math.max(34,unit()*.62)*k;},floor=(e,h)=>{v.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const t=(h-cam.position.y)/v.y;return t>0?v.multiplyScalar(t).add(cam.position):null;},
    toyAt=e=>room.paper.g.visible&&on(room.paper.p.x,room.paper.p.y,room.paper.p.z,e,34)?'paper':room.ball.visible&&on(room.ball.position.x,.17,room.ball.position.z,e,38)?'yarn':'';
  // two fingers draw the room closer, one finger moves it about while it is close
  const tips=new Map();let pinch=null;const base=(x,y)=>[zoom.x+(x-innerWidth/2)/zoom.k,zoom.y+(y-innerHeight/2)/zoom.k],closer=(k,x,y,b)=>{zoom.mine=true;zoom.k=clamp(k,1,3);zoom.x=b[0]-(x-innerWidth/2)/zoom.k;zoom.y=b[1]-(y-innerHeight/2)/zoom.k;limit(zoom);};
  addEventListener('pointerdown',e=>{if(!idle(e))return;tips.set(e.pointerId,[e.clientX,e.clientY]);if(tips.size===2){const[a,b]=[...tips.values()],x=(a[0]+b[0])/2,y=(a[1]+b[1])/2;pinch={d:Math.max(30,Math.hypot(a[0]-b[0],a[1]-b[1])),k:zoom.k,b:base(x,y)};if(st?.toy)fling(st);st=null;}});
  addEventListener('pointermove',e=>{if(!tips.has(e.pointerId))return;tips.set(e.pointerId,[e.clientX,e.clientY]);if(pinch&&tips.size>=2){const[a,b]=[...tips.values()];closer(pinch.k*Math.hypot(a[0]-b[0],a[1]-b[1])/pinch.d,(a[0]+b[0])/2,(a[1]+b[1])/2,pinch.b);}});
  for(const n of['pointerup','pointercancel'])addEventListener(n,e=>{tips.delete(e.pointerId);if(tips.size<2)setTimeout(()=>{if(tips.size<2)pinch=null;});});
  addEventListener('wheel',e=>{if(!idle(e))return;closer(zoom.k*Math.exp(-e.deltaY*.0016),e.clientX,e.clientY,base(e.clientX,e.clientY));},{passive:true});
  let st=null;const idle=e=>mode==='menu'&&!room.film&&!$('menu').hidden&&!e.target.closest('button,a');
  addEventListener('pointerdown',e=>{if(!idle(e)||pinch)return;wake();const gem=room.gem?.lie&&on(room.gem.p.x,.1,room.gem.p.z,e,46),toy=!gem&&!hit(e,.6)&&toyAt(e);st={x:e.clientX,y:e.clientY,t:performance.now(),moved:0,toy,pet:!gem&&!toy&&hit(e),l:[]};if(toy){S.pick(2);room.lift(toy);}else if(st.pet){room.pet(room.zone(cam,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2));if(!rec.petted){rec.petted=1;saveRec();}}});
  addEventListener('pointermove',e=>{if(!st||mode!=='menu')return;const dx=e.clientX-st.x,dy=e.clientY-st.y;st.moved+=Math.abs(dx)+Math.abs(dy);st.x=e.clientX;st.y=e.clientY;if(st.toy){const p=floor(e,.55);if(p){room.drag(p.x,.55,p.z);st.l.push([performance.now(),p.x,p.z]);if(st.l.length>8)st.l.shift();}}else if(st.pet){if(hit(e))room.pet(room.zone(cam,e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2));}else if(zoom.k>1.01){if(st.moved>14){zoom.mine=true;if(!rec.seen.look){rec.seen.look=1;saveRec();}}zoom.x-=dx/zoom.k;zoom.y-=dy/zoom.k;limit(zoom);}});
  const fling=s=>{const n=performance.now(),l=s.l.filter(q=>n-q[0]<130),a=l[0],b=l[l.length-1],t=a&&b?Math.max(.03,(b[0]-a[0])/1000):1,x=a?(b[1]-a[1])/t:0,z=a?(b[2]-a[2])/t:0;room.toss(x*.8,Math.min(3.6,Math.hypot(x,z)*.42),z*.8);if(Math.hypot(x,z)>2)S.jump();};
  addEventListener('pointercancel',()=>{if(st?.toy)fling(st);st=null;});addEventListener('pointerup',e=>{const s=st;st=null;if(s?.toy)return fling(s);if(s?.pet&&pet.p.asleep&&s.moved<14&&performance.now()-s.t<450)return rouse(); // a tap wakes him, a stroke does not
    if(!s||s.pet||s.moved>14||mode!=='menu')return;
    // whatever is nearest to the finger, measured by how big it is
    const L=[],may=(x,y,z,r,f)=>{const d=away(x,y,z,e)/reach(r);if(d<1)L.push([d,f]);},zz=()=>say('Şşş, Muffin uyuyor',1),day=f=>pet.p.asleep?zz:f;
    if(room.gem?.lie)may(room.gem.p.x,.1,room.gem.p.z,46,pickUp);if(room.gift.visible)may(room.gift.position.x,.4,room.gift.position.z,70,unwrap);may(room.shoe[0],.1,room.shoe[1],56,smack);if(L.length&&L[L.length-1][1]===smack)L[L.length-1][0]*=.5; // small, and somebody may be walking past it
   
    if(room.folk.cup===1)may(room.folk.CUP[0],room.folk.CUP[1]+.12,room.folk.CUP[2],34,day(()=>room.drink()));for(const[id,x,y,z]of room.folk.points())may(x,y,z,80,day(()=>{if(room.poke(id))S.pick(2);}));
    may(room.TV[0],1.42,room.TV[1],64,day(()=>{S.click();say(room.telly.next(time),1);}));for(const[k,[x,z]]of room.heap())may(x,.1,z,50,()=>{S.pick(3);repair(k);});
    for(const[k,o,y]of room.spots())may(o.x,y,o.z,56,day(()=>{S.pick(3);if(k==='eat')rings.food.click();else if(k==='tray')sandbox();else room.act(k);}));
    if(L.length){L.sort((a,b)=>a[0]-b[0])[0][1]();return;}if(pet.p.asleep)return zz();
    v.set(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2,.5).unproject(cam).sub(cam.position);const t=-cam.position.y/v.y;if(t>0){v.multiplyScalar(t).add(cam.position);if(v.z<1&&v.z>-9){puff(v.clone().setY(.1),4,['#fff','#d9c08a'],1.4);S.pick(1);room.call(v.x,v.z);}}});}
// ---- wardrobe screen: tap to try on, then buy or wear
let pickd=null;
function closet(){$('cp2').textContent=nf(purse());$('shelf').innerHTML=WEAR.map(([id,n,p,rk])=>`<button data-w="${id}" class="${pickd===id?'sel':''}">${n}<small>${rec.wear===id?'Takılı':has(id)?'Senin':rk?RANKS[rk]+' rütbesi':nf(p)}</small></button>`).join('');
  const w=WEAR.find(x=>x[0]===pickd),b=$('buy');b.disabled=false;b.style.opacity=1;if(!w){b.textContent='Birini seç';b.disabled=true;b.style.opacity=.6;}else if(rec.wear===w[0])b.textContent='Çıkar';else if(has(w[0]))b.textContent='Tak';else{const no=w[3]||purse()<w[2];b.textContent=w[3]?`${RANKS[w[3]]} olunca`:no?`${nf(w[2]-purse())} yastık eksik`:`${nf(w[2])} yastığa al`;b.disabled=no;b.style.opacity=no?.6:1;}}
$('cl').onclick=()=>{wake();rouse();pickd=rec.wear||null;show('closet');closet();$('shelf').querySelector('.sel')?.scrollIntoView({inline:'center'});};$('cx').onclick=()=>{wear(rec.wear);show('menu');};
$('shelf').onclick=e=>{const b=e.target.closest('[data-w]');if(!b)return;const x=$('shelf').scrollLeft;pickd=b.dataset.w;wear(pickd);S.pick(4);closet();$('shelf').scrollLeft=x;};
$('buy').onclick=()=>{const w=WEAR.find(x=>x[0]===pickd);if(!w)return;if(rec.wear===w[0])rec.wear=null;else{if(!has(w[0])){if(w[3]||purse()<w[2])return;earn(-w[2]);rec.own.push(w[0]);S.meow();}rec.wear=w[0];S.power();}saveRec();wear(rec.wear);closet();};
{let h;const t=document.querySelector('h1');t.addEventListener('pointerdown',()=>h=setTimeout(stats,900));for(const e of['pointerup','pointercancel','pointerleave'])t.addEventListener(e,()=>clearTimeout(h));$('sx').onclick=()=>$('stats').hidden=true;$('mz').onclick=measure;$('cp').onclick=()=>navigator.clipboard?.writeText($('st').textContent).then(()=>$('cp').textContent='Kopyalandı');if(location.hash==='#stats')stats();if(/[?#]olc/.test(location.href)){history.replaceState(null,'',location.pathname);setTimeout(()=>measure(),3500);}}
const SND=()=>{for(const e of document.querySelectorAll('.snd'))e.textContent=soundOn()?'Sesi kapat':'Sesi aç';for(const e of document.querySelectorAll('.mus'))e.textContent=musicOn()?'Müziği kapat':'Müziği aç';const b=$('mub');b.className='mini'+(musicOn()&&soundOn()?'':' off');b.setAttribute('aria-label',musicOn()?'Müziği kapat':'Müziği aç');};SND();
addEventListener('click',e=>{const s=e.target.closest('.snd'),m=e.target.closest('.mus,#mub');if(!s&&!m)return;wake();if(s)toggleSound();else if(!soundOn()&&!musicOn()||soundOn())toggleMusic();if(m&&musicOn()&&!soundOn())toggleSound();SND();});
addEventListener('pagehide',saveRec);
document.addEventListener('visibilitychange',()=>{if(document.hidden){saveRec();pause();rest();}else{if(mode!=='pause')wake();back(rec.at);}});

const keepSharp=()=>{rec.sharp={v:3,px:sharp.px,top:sharp.found||99,lite:sharp.lite&&(WEAK||sharp.px<=sharp.min+.01),half:sharp.half,t:Date.now()};saveRec();};
let lastT=performance.now(),bank=0,even=1/60;
// ---- battery. In a run every picture counts. In the room it depends on what is going on, and behind a page hardly anybody looks
// ---- how long does this phone need for a picture, and for which part of it? A screen shows whole beats only, so the pace says little:
// here the same picture is drawn over and over, the page waits until the chip is really done, and one thing after the other is left out.
// And how even are the beats when nothing at all is drawn? What is late then cannot be the fault of the game.
let halted=null;async function measure(){const out=[],gl=R.getContext(),px=new Uint8Array(4),idle=()=>{},beat=()=>new Promise(f=>halted=t=>{halted=idle;f(t);}),tip=document.createElement('div');moved=true;halted=idle;$('stats').hidden=true;tip.style.cssText='position:fixed;left:0;right:0;top:45%;text-align:center;font:800 18px A,sans-serif;color:#f3ead6;pointer-events:none;z-index:99';document.body.append(tip);
  const pull=(name,f)=>f().catch(e=>out.push(name+': '+e.message)),even=(name,f)=>pull(name,async()=>{tip.textContent='Ölçülüyor: '+name;let was=0,n=0,a=0,b=0,top=0,sum=0;const t0=performance.now();for(let i=0;performance.now()-t0<4000;i++){const t=await beat();f?.();if(i>20){const d=t-was;n++;sum+=d;if(d>22)a++;if(d>30)b++;top=Math.max(top,d);}was=t;}out.push(`${name}: kare arası ${(sum/n).toFixed(1)} ms, ${n} karede ${a} geç, ${b} atlanmış, en uzunu ${Math.round(top)} ms`);});
  const cost=(name,f)=>pull(name,async()=>{tip.textContent='Ölçülüyor: '+name;await beat();await beat();const done=()=>gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);let t=performance.now();while(performance.now()-t<300){f();done();}let n=0,js=0;t=performance.now();while(performance.now()-t<800){for(let i=0;i<6;i++){const q=performance.now();f();js+=performance.now()-q;n++;}done();}out.push(`${name}: ${((performance.now()-t)/n).toFixed(1)} ms (kod ${(js/n).toFixed(1)})`);});
  const small=k=>{R.setPixelRatio(dpr*k);U.uRes.value.set(innerWidth*dpr*k,innerHeight*dpr*k);R.setSize(innerWidth,innerHeight,false);},still=()=>draw(.001),was=[sharp.plain,pane.off];
  show('menu');out.push(`${navigator.userAgent.match(/\(([^)]*)\)/)?.[1]||''} ${innerWidth}x${innerHeight}@${devicePixelRatio}, çözünürlük ${dpr.toFixed(2)}${lite?', hafif':''}${sharp.plain?', gölgesiz':''}, ekran ${pace.fast?120:60} Hz${rec.swift?`, 120 denemesi: ${rec.swift.half?'tutmadı':'tuttu'} ${(+rec.swift.px).toFixed(2)}`:''}`);
  await even('hiçbir şey çizmeden');await even('oda',()=>draw(1/60));await cost('oda, hepsi',still);
  pane.off=true;await cost('oda, camsız',still);pane.off=was[1];skip.mirror=1;await cost('oda, yansımasız',still);skip.mirror=0;skip.shade=1;await cost('oda, gölgesiz ve yansımasız',still);skip.shade=0;skip.fur=1;await cost('oda, tüysüz',still);skip.fur=0;small(.7);await cost('oda, yarı piksel',still);small(1);
  race=null;start(5);if(quick)hurry(false);wait=0;for(let i=0;i<70;i++)step();await even('koşu',()=>draw(.001));await even('koşu, gerçekten',()=>{P.zoom=2;step();draw(1/60);music(true,1,{place:'',m:1});});await cost('koşu, hepsi',still);skip.shade=1;await cost('koşu, gölgesiz',still);skip.shade=0;small(.7);await cost('koşu, yarı piksel',still);small(1);
  tip.remove();$('st').textContent=out.join('\n');$('mz').hidden=true;$('cp').textContent='Kopyala';$('sx').onclick=()=>location.reload();$('stats').hidden=false;}
const pace=new Pace();let touched=0;for(const k of['pointerdown','pointermove','keydown'])addEventListener(k,()=>touched=performance.now(),{capture:true,passive:true});
const BEHIND={diary:30,board:30,about:30,stats:10,pz:10},IDLE=4e4;
function howOften(now){const most=sharp.half?30:60;if(mode==='run')return quick?120:most;if(mode==='pause')return 10;for(const k in BEHIND)if(!$(k).hidden)return BEHIND[k];return now-touched<IDLE||room.film||room.lively?most:30;}
function frame(now){requestAnimationFrame(frame);if(halted){halted(now);return;}if(!pace.beat(now,howOften(now)))return;
  const raw=(now-lastT)/1000;lastT=now;even=Math.abs(raw-even)<even*.25?even+(raw-even)*.06:raw;const dt=Math.min(.05,even),t0=performance.now(); // the clock ticks in whole milliseconds, the screen does not: an evened-out step keeps the motion smooth
  if(quick){if(pace.full&&swift.frame(raw)){if(swift.half)hurry(false);else size();}}else if(pace.full&&sharp.frame(raw)){size();if(mode==='run'&&perf.px.length<6)perf.px.push(Math.round(P.time)+' sn '+dpr.toFixed(2));if(sharp.found||sharp.lite)keepSharp();} // weaker phones get fewer pixels first, then less fur. Before drawing, because a new size wipes the picture
  if(mode==='run'&&W.stop>0)W.stop-=raw;else if(mode==='run'){bank+=dt*tempo(dt);while(bank>0&&mode==='run'){bank-=DT;step();}if(P.mode==='run'&&P.time>1){perf.n++;perf.t+=raw;if(raw<.5)perf.worst=Math.max(perf.worst,raw);{const slow=raw>(quick?.0125:.022)&&raw<.5,fast=P.speed>24,c=cause||16;if(fast)perf.hn++;if(slow){perf.late++;if(perf.js>.008)perf.own++;if(fast)perf.hl++;}for(let i=0;i<5;i++)if(c>>i&1){perf.all[i]++;if(slow)perf.bad[i]++;}}}}else if(mode!=='pause'){time+=dt;if(mode==='menu')calm.all=(calm.all||0)+1;if(mode==='menu'&&raw<.5&&pace.full){calm.n++;calm.t+=raw;calm.worst=Math.max(calm.worst,raw);const l=raw>.028;if(l)calm.late++;for(const k of new Set(did||'-')){const q=(calm.by??={})[k]??=[0,0];q[1]++;if(l)q[0]++;}}did='';}
  cause=0;if(lesson||taughtAt)lessonShow();if(due)toRace(dt);
  if(mode!=='pause'){draw(dt,mode==='run'?clamp(1+bank/DT,0,1):1);music(mode==='run'||mode==='menu'&&!room.film,mode==='menu'?1:(P.zoom>0?1.22:P.mult>4?1.07:1)*(1+.12*steep(P.d)),{place:mode==='menu'?'home':['','','night','morning'][views.get(P.seg)?.ti??0],m:P.mult,near:P.near>0,wild:P.zoom>0||P.robot>0});}
  perf.js=(performance.now()-t0)/1000;if(mode==='menu'&&perf.js>.01)did+='j';perf.sum+=perf.js;
}
reset();size();atHome(true);show('menu');hang();document.fonts?.ready.then(()=>lifted());receiveVisit()||receive();back(lastSeen);
// the family is built while the first page still covers everything: a twentieth of a second each, which would be seen later on. And half a
// second of the work for the first run, for the same reason; the rest is done while the room is drawn at half speed anyway
setTimeout(()=>{for(const id of['mother','father','daughter'])lady.prepare(id,R);for(const t=performance.now();performance.now()-t<500&&(cat.ready(25)||prepare(25)););$('load').classList.add('off');setTimeout(()=>$('load').remove(),500);},120);
// ---- on the home screen, and without a connection
if('serviceWorker'in navigator&&isSecureContext&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{});
{let ev=null;const alone=matchMedia('(display-mode: standalone)').matches||navigator.standalone,ios=/iphone|ipad/i.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;addEventListener('beforeinstallprompt',e=>{e.preventDefault();ev=e;$('inst').hidden=false;});if(ios&&!alone&&!APP)$('inst').hidden=false;if(location.hash==='#tasi'){history.replaceState(null,'',location.pathname+location.search);haul();}
  $('inst').onclick=()=>{if(ev){ev.prompt();ev=null;$('inst').hidden=true;}else say('Paylaş menüsünden “Ana Ekrana Ekle” seç',1);};}
// draw the other rugs and compile everything while the menu is up, so nothing stalls mid-run
setTimeout(()=>{rain.visible=bubble.visible=true;R.compile(scene,cam);rain.visible=bubble.visible=false;},60);
if(location.hash==='#test'||window.TESTING)Object.assign(window,{G:{frame,feast,packVisit,unpackVisit,named,pack,unpack,replay,send,receive,get race(){return race;},get ghost(){return ghost;},get shot(){return shot;},Ray:T.Raycaster,snd:{S,music,purr,wake},get sharp(){return sharp;},SH,catCast,herCast,pet,care,cam,cat,scene,room,rec,today,idle(dt){time+=dt;draw(dt);},holder,her,lady,views,THEMES,input,step,draw,start,home,revive,R,LANE,HALF,get P(){return P;},get mode(){return mode;},get ready(){return wait;},pane,get lesson(){return lesson;},live(t){for(let i=0;i<t*60&&mode==='run';i++){bank+=DT*tempo(DT);while(bank>0&&mode==='run'){bank-=DT;step();}lessonShow();toRace(DT);}}}});else requestAnimationFrame(frame);
