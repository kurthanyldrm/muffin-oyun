// Muffin's living room, shown in place of a menu. Muffin lives here: every activity is a small
// script (a generator that is fed the time), picked at random from what the room has to offer.
import * as T from 'three';
import {dressRoom,rugOf,segMats,roomShell,HOME_THEME,light,part,prop,yarn,mats,pillowGeo,hue} from './world.js';
import {actor,G as U,cut,lit,OPT} from './light.js';
import {SEEN} from './moon.js';
import {sky,weather,bay} from './clock.js';
import {RoundedBoxGeometry} from './rbox.js';
import {S,purr} from './sound.js';
import {makeFood,makeComb} from './food.js';
import {ICON} from './pet.js';
import {Nav} from './nav.js';
import {makeMoth,makePaper,makeFeather,FRONT} from './prey.js';
import {makeTray,makeHabits,makeSchool} from './habits.js';
import {makeFind} from './finds.js';
import {makeFolk} from './folk.js';
import {slipper} from './people.js';
import {makeGuest} from './guest.js';
import {makeFlat,LAP,COUCH,TV,LAMP,LONG,SEAT,TOP,TABLE_TOP as TT} from './flat.js';
import {makeTelly} from './telly.js';
import {makeSeek} from './seek.js';
import {makeGlass,makeDeco} from './glass.js';
import {makeCarrier} from './carrier.js';
import {makeClinic,makeCone} from './clinic.js';

const W=4,D=9; // half width, depth
export const SIZE=.66;const K=SIZE/1.25,Q=SIZE/1.06; // how big Muffin is: a person of 2.9 is 1.70 m, so he sits 57 cm tall, a little more than life. K and Q turn distances measured when he was bigger into his real ones
const RY=.17,PR=.075,GX=-1.35; // the ball of yarn, the ball of paper, where the present waits
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,damp=(k,dt)=>1-Math.exp(-k*dt),TAU=Math.PI*2,wrap=a=>a-TAU*Math.round(a/TAU),ease=x=>x*x*(3-2*x);
const cyl=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,cut(s)),sph=(r,a=16,b=10)=>new T.SphereGeometry(r,cut(a),cut(b)),box=(x,y,z,r=.06)=>new RoundedBoxGeometry(x,y,z,2,r),tor=(r,t,a=10,b=28)=>new T.TorusGeometry(r,t,cut(a),cut(b)),cone=(r,h,s=16)=>new T.ConeGeometry(r,h,cut(s));
// id, name, price, what Muffin does with it
export const GOODS=[['yarn','Yün yumağı',700,'Peşinden koşar'],['bed','Pufuduk yatak',1800,'Kıvrılıp uyur'],['post','Tırmalama direği',3200,'Koltuk kurtuldu'],['nip','Kedi otu',5000,'Kendini yerden yere atar'],['tree','Yılbaşı ağacı',7000,'Süslerine pati atar'],['tower','Tırmanma kulesi',10000,'Tepesinden seni izler'],['tank','Akvaryum',14000,'Balıkları gözüne kestirir'],['robot','Robot süpürge',19000,'Üstüne biner, gezer'],['fire','Soba',26000,'Dibinde ısınır']];

function furniture(){
  const F={},WAL='#6a4024',WAD='#4e2c17',LT='#7b4d2c',BRASS='#a98a4a',LACE='#ece4d2',RED='#9f2a20',PET='#2a535a',MUS='#c08a28',Y90=Math.PI/2,lathe=(p,n=24)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),cut(n));
  const scallop=(w,y,z,x=0)=>[part(box(w,.12,.02,.004),LACE,[x,y,z]),...Array.from({length:Math.round(w/.2)},(_,i)=>part(cyl(.075,.075,.018,8),LACE,[x-w/2+.1+i*.2,y-.07,z],[Y90,0,0]))];
  // a white vase with blue rings and carnations
  F.vase=prop({shiny:[part(lathe([[0,0],[.13,0],[.24,.16],[.25,.3],[.14,.48],[.09,.56],[.12,.66]],22),'#e6e1d4'),...[[.215,.13],[.252,.24],[.215,.38],[.115,.63]].map(([q,y],k)=>part(tor(q,.014,6,24),k%2?'#2f5a86':'#3f78a0',[0,y,0],[Y90,0,0])),...Array.from({length:6},(_,k)=>part(sph(.045,8,6),'#2f5a86',[Math.cos(k*1.047)*.235,.31,Math.sin(k*1.047)*.235],[0,-k*1.047,0],[.35,1.3,1]))],fabric:Array.from({length:7},(_,k)=>part(cone(.1,.13,9),['#b5362a','#c65a44','#a12a22'][k%3],[Math.cos(k*2.4)*(.05+k*.028),1.0+(k%3)*.09,Math.sin(k*2.4)*(.05+k*.028)],[Math.PI,k,0])).concat(Array.from({length:7},(_,k)=>part(cyl(.011,.011,.42,5),'#54703f',[Math.cos(k*2.4)*(.03+k*.012),.8,Math.sin(k*2.4)*(.03+k*.012)])))});
  F.rug=prop({kilim:[part(new T.PlaneGeometry(4.6,3.04),'#ffffff',[0,.02,0],[-Y90,0,0])],fabric:[-1,1].flatMap(q=>Array.from({length:30},(_,k)=>part(new T.BoxGeometry(.24,.012,.035),'#d9ccaa',[q*2.38,.012,-1.46+k*.1007],[0,((k*7)%5-2)*.09,0])))});
  // enamel bowls with a blue rim
  F.bowl=prop({shiny:[-.42,.42].flatMap(x=>[part(lathe([[0,.02],[.26,.02],[.4,.18],[.38,.18],[.25,.06],[0,.06]],26),'#e4dfd2',[x,0,0]),part(tor(.39,.018,6,28),'#2f4f78',[x,.18,0],[Y90,0,0])]).concat([part(cyl(.33,.33,.012,24),'#8fb0b4',[.42,.13,0])]),fabric:[part(sph(.28,16,8),'#8a5a34',[-.42,.12,0],[0,0,0],[1,.36,1])]});
  F.photo=(()=>{const w=1.7,g=new T.PlaneGeometry(w,w),u=g.attributes.uv;for(let k=0;k<4;k++)u.setX(k,(u.getX(k)*.992+.004)/3);return prop({art:[part(g,'#ffffff',[0,3.75,.08],[0,0,0],1,1.15)],prop:[...[-1,1].map(q=>part(box(w+.3,.15,.12,.03),WAL,[0,3.75+q*(w/2+.075),.06])),...[-1,1].map(q=>part(box(.15,w+.3,.12,.03),WAL,[q*(w/2+.075),3.75,.06]))]});})();
  // ---- bought. A basket with a cushion
  F.bed=prop({prop:[...[0,1,2,3].map(k=>part(tor(.84+k*.035,.075,8,34),k%2?'#a87642':'#bd8c54',[0,.09+k*.12,0],[Y90,0,0])),part(tor(.96,.06,8,34),'#8f6035',[0,.54,0],[Y90,0,0]),...Array.from({length:20},(_,k)=>part(cyl(.028,.028,.5,5),'#8f6035',[Math.cos(k*.314)*.93,.3,Math.sin(k*.314)*.93],[Math.sin(k*.314)*.2,0,-Math.cos(k*.314)*.2]))],fabric:[part(cyl(.86,.84,.16,30),'#e4dac2',[0,.13,0]),...[-.5,-.17,.17,.5].map(x=>part(box(.13,.02,Math.sqrt(.7-x*x)*2,.004),RED,[x,.215,0]))]});
  F.post=prop({fabric:[part(cyl(.75,.8,.14,30),'#6b5238',[0,.07,0]),...Array.from({length:13},(_,k)=>part(tor(.2,.055,8,18),k%2?'#c9a874':'#b8955f',[0,.22+k*.13,0],[Y90,0,0])),part(cyl(.45,.45,.14,24),'#7d6144',[0,2.0,0]),part(sph(.13),RED,[.32,1.55,.1])],prop:[part(cyl(.18,.18,1.9,14),'#8f6a3e',[0,1,0]),part(cyl(.01,.01,.4,5),'#d9ccaa',[.32,1.8,.1])]});
  F.nip=prop({prop:[part(box(.72,.66,.72,.03),'#9aa79a',[0,.33,0]),part(box(.74,.07,.74,.01),RED,[0,.1,0]),part(cyl(.2,.2,.75,18),'#e6d8b4',[0,.35,0],[Y90,0,0]),part(box(.64,.03,.64,.01),'#3a281c',[0,.66,0])],fabric:Array.from({length:22},(_,k)=>{const a=k*2.4,q=.05+k*.012;return part(sph(.17,8,5),k%3?'#6d8a4c':'#54703f',[Math.cos(a)*q,.78+(k%6)*.12,Math.sin(a)*q],[Math.sin(a)*.8,0,-Math.cos(a)*.8],[.32,1.15,.12]);})});
  F.tree=prop({fabric:[part(cyl(.15,.2,.7,10),WAD,[0,.55,0]),...[[1.25,1.4,1.3],[1.04,1.35,2.1],[.8,1.25,2.9],[.5,.95,3.65]].flatMap(([q,h,y],k)=>[part(cone(q,h,11),'#33522f',[0,y,0],[0,k*.7,0]),part(cone(q*.86,h*.9,9),'#466b3a',[0,y+.12,0],[0,k*1.1+.3,0])])],prop:[part(box(.9,.62,.9,.03),MUS,[0,.31,0]),part(box(.92,.08,.92,.01),RED,[0,.1,0])],shiny:Array.from({length:14},(_,k)=>part(sph(.1,12,9),[RED,BRASS,'#2f5a86','#d8cba8'][k%4],[Math.cos(k*2.4)*(1.0-k*.055),1.1+k*.19,Math.sin(k*2.4)*(1.0-k*.055)])),glow:[part(cone(.16,.36,5),'#ffd98a',[0,4.3,0],[0,0,0],1,1.4),...Array.from({length:20},(_,k)=>part(sph(.035,6,5),'#ffd9a0',[Math.cos(k*2.0+1)*(1.1-k*.047),.95+k*.155,Math.sin(k*2.0+1)*(1.1-k*.047)],[0,0,0],1,1.9))]});
  F.tower=prop({fabric:[part(box(1.8,.16,1.6,.06),'#6b5238',[0,.08,0]),part(box(1.25,.14,1.15,.06),'#8c7250',[-.2,1.35,.12]),part(box(1.25,.16,1.15,.06),'#8c7250',[.15,2.55,0]),part(tor(.52,.12,10,26),'#d9ccaa',[.15,2.68,0],[Y90,0,0]),part(box(1.0,.85,.95,.1),'#a58a64',[.2,.58,-.2]),part(cyl(.27,.27,.06,20),'#2a2019',[.2,.58,.29],[Y90,0,0])],prop:[...[[-.6,.7,.4,1.2],[.55,1.8,-.35,1.4],[-.35,1.95,.2,1.1]].map(q=>part(cyl(.12,.12,q[3],12),'#c9a874',[q[0],q[1],q[2]]))]});
  F.tank=prop({prop:[part(box(2.2,1.15,.9,.02),WAL,[0,.58,0]),...[-.52,.52].map(x=>part(box(.92,.9,.05,.015),LT,[x,.58,.45]))],shiny:[part(box(2.24,.08,.94,.02),'#2b2724',[0,1.2,0]),part(box(2.24,.12,.94,.02),'#2b2724',[0,2.36,0]),...[-1,1].map(q=>part(sph(.05),BRASS,[q*.12,.62,.5]))],glow:[...['#1f4d55','#275a62','#30686f','#3b777d','#4a878b','#5d999a'].map((c,i)=>part(box(2.1,.18,.7,.004),c,[0,1.34+i*.177,-.05],[0,0,0],1,.8)),...[-.2,.06,.17].flatMap((z,k)=>[0,1,2,3].slice(k%2).map(q=>part(sph(.08,8,5),k%2?'#6f9a5a':'#4f7f48',[-1.052,1.42+q*.13+k*.03,z+.05*Math.sin(q*1.7)],[q*.5-.6,0,0],[.12,1.7,.4],.9))),...[0,1,2,3,4].map(q=>part(sph(.018+.004*(q%3),7,5),'#a9d0cc',[-1.056,1.55+q*.15,-.09+.03*Math.sin(q*2.3)],[0,0,0],[.3,1,1],.9)),part(box(2.08,.12,.72,.02),'#c9b07a',[0,1.3,-.03],[0,0,0],1,.8),...[-.8,-.55,.75].flatMap((x,k)=>[0,1,2].map(q=>part(sph(.09,8,5),'#5c8a50',[x+q*.07,1.45+q*.13+k*.04,.32],[0,0,q*.4-.3],[.3,1.6,.3],.9)))]});
  // the stove: enamel, a pipe up the wall, a kettle that is always on
  F.fire=prop({shiny:[part(box(1.5,1.5,1.0,.08),'#6e3a24',[0,1.0,.66]),part(box(1.66,.1,1.14,.02),'#2b2724',[0,1.8,.66]),part(box(1.6,.14,1.08,.02),'#2b2724',[0,.26,.66]),part(cyl(.19,.19,2.3,18),'#8a8578',[-.42,2.95,.4]),part(cyl(.19,.19,.5,18),'#8a8578',[-.42,4.05,.24],[Y90,0,0]),part(sph(.2,14,10),'#8a8578',[-.42,4.05,.4]),part(cyl(.27,.27,.05,18),'#8a8578',[-.42,4.05,.05],[Y90,0,0]),part(lathe([[0,0],[.26,0],[.34,.14],[.31,.3],[.18,.44],[0,.46]],20),'#a5633a',[.36,1.86,.66]),part(cyl(.03,.06,.3,8),'#a5633a',[.7,2.08,.66],[0,0,-.8]),part(tor(.2,.022,6,18),'#2b2724',[.36,2.32,.66]),part(sph(.045,8,6),'#2b2724',[.36,2.34,.66]),...[-.55,.55].map(x=>part(cyl(.03,.03,.24,8),BRASS,[x,1.02,1.2]))],prop:[part(box(.98,.78,.04,.02),'#1d1712',[0,1.04,1.16]),...[-.6,.6].flatMap(x=>[.3,1.02].map(z=>part(cyl(.06,.04,.26,8),'#2b2724',[x,.13,z]))),part(box(2.2,.05,1.7,.01),'#8a8578',[0,.03,.86]),...[0,1,2].map(k=>part(cyl(.08,.08,.8,9),'#7d5a38',[1.35,.14+(k>1?.14:0),.5+(k%2)*.18+(k>1?.09:0)],[Y90,0,.1*k]))],glow:[part(box(.8,.6,.02,.004),'#5a1d08',[0,1.04,1.185],[0,0,0],1,.9)]});
  F.robot=prop({shiny:[part(cyl(.72,.76,.24,34),'#2c2b2b',[0,.2,0]),part(cyl(.6,.63,.1,34),'#444241',[0,.34,0])],glow:[part(box(.5,.05,.06,.01),'#ffcf7a',[0,.22,-.74],[0,0,0],1,1.5)]});
  // packed and ready to go: she means it
  F.bag=prop({shiny:[part(box(1.05,.72,.42,.06),'#7d4a28',[0,.42,0]),...[-.3,.3].map(x=>part(box(.09,.74,.44,.02),WAD,[x,.42,0])),part(tor(.15,.035,8,18),WAD,[0,.82,0]),...[-.42,.42].map(x=>part(sph(.05),BRASS,[x,.7,.22]))],fabric:[part(box(.4,.24,.02,.004),'#d8cba8',[-.02,.46,.22],[0,0,-.08]),part(sph(.09,10,8),'#8fa7b3',[.44,.8,.05],[0,0,0],[1.6,.4,1])]});
  // brown paper and string
  F.gift=prop({prop:[part(box(1.0,.74,.92,.03),'#a87f4e',[0,.37,0]),part(box(.36,.012,.93,.003),'#96703f',[.2,.745,0])],fabric:[part(box(.045,.77,.95,.008),RED,[-.1,.375,0]),part(box(1.03,.77,.045,.008),RED,[0,.375,.06]),...[-1,1].map(q=>part(tor(.15,.025,6,18),RED,[-.1+q*.14,.83,.06],[Y90-.5,q*.5,0],[1,.6,1])),part(sph(.055,8,6),RED,[-.1,.78,.06]),part(box(.3,.18,.01,.003),'#e6dcc6',[.26,.79,.3],[-1.45,0,.2])]});
  return F;
}
// where things stand and where Muffin stands to use them: x, z, turn / x, z, heading
const AT={table:[.75,-6.6,0],rug:[-.18,-3.6,0],bowl:[1.55,-1.6,3.14],shoe:[-.2,-.78,.5],photo:[-1.25,-D+.02,0],
  yarn:[-.7,-2.6,0],bed:[-1.3,-6.7,0],post:[-2.42,-4.35,0],nip:[-1.45,-.92,0],tree:[-3.23,-8.2,0],tower:[-1.86,-5.55,.3],tank:[-3.5,-2.1,1.57],robot:[1.0,-4.9,0],fire:[-W+.02,-6.15,1.57],tray:[2.45,-4.3,1.57]};
// what belongs to him has his size, the rest the size of people
const SC={bed:Q,post:Q,nip:Q,tower:Q,bowl:Q,tray:Q,robot:Q};
// what can be moved, how it may stand (wall: only along the walls, its back to them), and its half width and depth
// what he may break one day, and what it costs to have it mended: a twelfth of the price
export const FRAIL=['bed','post','nip','tree','tower','tank'],mending=k=>Math.max(100,Math.round(GOODS.find(q=>q[0]===k)[2]/12/50)*50);
const wreckOf=k=>{let s=k.length*7+k.charCodeAt(1);const R=(a=0,b=1)=>{s=s*16807%2147483647;return a+(b-a)*s/2147483647;},C1={bed:['#a87642','#bd8c54','#e4dac2'],post:['#c9a874','#b8955f','#6b5238'],nip:['#9aa79a','#8b988b','#3a281c'],tree:['#33522f','#466b3a','#2c472a'],tower:['#a87642','#8f6035','#d9ccaa'],tank:['#c3d2cf','#9fb4b0','#dfe8e4']}[k],a=[],sh=[];
  for(let i=0;i<13;i++){const t=i*2.4,r=.12+.045*i,l=k==='tank'?.05:R(.03,.07);(k==='tank'?sh:a).push(part(box(R(.12,.34),l,R(.08,.22),.008),C1[i%3],[Math.cos(t)*r,l/2+(i<4?.06*i:0),Math.sin(t)*r],[R(-.25,.25),R(0,6),R(-.25,.25)]));}
  if(k==='tree')for(let i=0;i<5;i++)sh.push(part(sph(.07,12,8),['#b5362a','#d9a53a','#e6e1d4'][i%3],[Math.cos(i*1.3)*(.3+.07*i),.07,Math.sin(i*1.3)*(.3+.07*i)]));
  if(k==='nip')for(let i=0;i<7;i++)a.push(part(sph(1,8,5),i%2?'#5b8748':'#46703a',[Math.cos(i)*.3,.08,Math.sin(i)*.3],[0,i,.2],[.05,.012,.2]));
  // the fish are fine: they moved into a jam jar
  if(k==='tank')sh.push(part(cyl(.17,.17,.34,22),'#a9c8c6',[.36,.17,.22]),part(cyl(.175,.175,.03,22),'#dfe8e4',[.36,.345,.22]),part(sph(.055,10,7),'#d9742a',[.36,.2,.4],[0,0,0],[1.5,1,.35]),part(sph(.045,10,7),'#d9b04a',[.3,.12,.39],[0,.3,0],[1.5,1,.35]),part(cyl(.52,.52,.006,30),'#8fb0b4',[0,.004,0]));
  return prop({...(a.length?{fabric:a}:{}),...(sh.length?{shiny:sh}:{})});};
export const MOVES={bed:{w:1,d:1},post:{w:.8,d:.8},nip:{w:.38,d:.38},tree:{w:.72,d:.72},tower:{w:.9,d:.8,turn:1},tank:{w:1.12,d:.47,wall:1},bowl:{w:.85,d:.42,turn:1},tray:{w:.8,d:.6,turn:1}};
for(const k in MOVES)if(SC[k]){MOVES[k].w*=Q;MOVES[k].d*=Q;}const AT0=JSON.parse(JSON.stringify(AT));
// a place given in the frame of a thing, and the spot in front of it that looks into the room
const rel=(k,x,z)=>{const[a,b,r]=AT[k],q=SC[k]||1,c=Math.cos(r)*q,s=Math.sin(r)*q;return[a+x*c+z*s,b-x*s+z*c];},before=(k,d)=>{d*=SC[k]||1;const[x,z]=AT[k],u=-.2-x,v=-3.9-z,l=Math.hypot(u,v)||1;return[x+u/l*d,z+v/l*d];};

// the light in the room as the walls and the furniture get it: the wall lamp, the ceiling lamp in front, and a little from the window; last a glow from everywhere
const LAMPS=[[-3.78,3.55,-5.5,5.6,1.15],[0,4.3,3.3,6.5,1],[1.9,4.3,-11.3,4.5,1],[0,14,-4,0,.3]];
const NOW={...HOME_THEME}; // the same room in the light of the hour
export function makeHome({R,makeCat,makeHats,scene,cat,holder,lady,her,catShade,herShade,puff,wall}){
  const g=new T.Group();scene.add(g);g.visible=false;const m=segMats(0,HOME_THEME);light(m.f,HOME_THEME,1);m.f.uLen.value=8;m.f.uS0.value=0;
  if(!OPT.lite){const u=m.floor.uniforms;m.floor=lit({frame:m.f,vc:1,SURF:1,VLIT:1,MIRROR:1,RELIEF:1,REFL:1,MAP:u.uMap.value,rim:0});m.floor.uniforms.uRel.value=u.uRel.value;m.floor.uniforms.uMirror.value=1;}
  const walls=roomShell(m,HOME_THEME,W,D,TOP);g.add(...walls);
  const dress=o=>{o.traverse(q=>{const k=q.userData.k;if(k==='art')q.material=m.art;else if(k&&m.item[k])q.material=m.item[k];});return o;},F=furniture(),put=(k,o=F[k])=>{const[x,z,r]=AT[k];o.position.set(x,0,z);o.rotation.y=r;o.scale.setScalar(SC[k]||1);g.add(dress(o));return o;};
  const shade=(x,z,w,d,y=.02)=>{const b=new T.Mesh(catShade.geometry,catShade.material);b.scale.set(w,1,d);b.position.set(x,y,z);b.renderOrder=1;g.add(b);return b;};
  const flat=makeFlat(dress);F.chair=flat.sofa;F.table=flat.table;for(const k of['rug','table','bowl','photo'])put(k);for(const k of['sofa','tv','plant','radiator','moulding','lamp'])g.add(flat[k]);const telly=makeTelly();telly.mesh.position.set(TV[0]-.02,1.42,-8.628);g.add(telly.mesh);
  const bowl=F.bowl,plainShades=[];const shade0=(...a)=>plainShades.push(shade(...a));shade0(2.2,-7.9,4.4,2.9);shade0(3.3,-6.2,2.0,2.7);shade0(TV[0],-8.4,2.9,1.6);shade0(.12,-8.45,1,1);shade0(.75,-6.6,1.9,1.9);shade0(AT.bowl[0],AT.bowl[1],Q,1.7*Q);
  F.photo.scale.set(.8,.8,1);const vase=dress(F.vase);vase.scale.setScalar(.72);g.add(vase);const vase0=()=>{vase.visible=true;vase.home=true;vase.position.set(1.0,TT,-6.5);vase.rotation.set(0,0,0);};vase0();
  const pane=flat.window;pane.position.set(1.9,0,-D+.02);g.add(pane);
  {const p=[];for(let i=0;i<6;i++){const a=i*1.047+.3,e=.71+.16*(i%2);p.push(LAMP[0]+Math.cos(a)*e,LAMP[1]-(1.1+.16*((i*2)%3))*LONG,LAMP[2]+Math.sin(a)*e);}const h=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(p,3)),mats.halo.clone());h.material.size=1.5;flat.shine=h.material;h.renderOrder=3;g.add(h);}
  // owned things
  const own={};for(const[k]of GOODS)if(k!=='yarn'&&k!=='robot'){const o=own[k]=new T.Group();g.add(o);const q=dress(F[k]),[x,z,r]=AT[k];o.position.set(x,0,z);o.rotation.y=r;o.scale.setScalar(SC[k]||1);o.add(q);if(k==='tree')q.scale.setScalar(.85);const w={bed:[2.9,2.9],post:[2.1,2.1],nip:[1.2,1.2],tree:[3,3],tower:[2.6,2.4],tank:[2.9,1.7],fire:[0,0]}[k];if(w[0]){const b=new T.Mesh(catShade.geometry,catShade.material);b.scale.set(w[0],1,w[1]);b.position.y=.022;b.renderOrder=1;o.add(b);plainShades.push(b);}}
  const ball=own.yarn=prop({prop:yarn(RY,'#b5362a')});dress(ball);g.add(ball);const bv=new T.Vector3();const ball0=()=>{ball.position.set(AT.yarn[0],RY,AT.yarn[1]);bv.set(0,0,0);};ball0();const ballShade=shade(0,0,.52,.52);
  const bot=own.robot=dress(F.robot);bot.scale.setScalar(Q);g.add(bot);const botShade=shade(0,0,2*Q,2*Q);const br={x:AT.robot[0],z:AT.robot[1],h:0,t:0,v:0};
  const moth=makeMoth(dress,new T.Vector3(LAMP[0],LAMP[1]-1.3,LAMP[2])),paper=makePaper(dress);g.add(moth.g,paper.g);const paperShade=shade(0,0,.28,.28);
  const tray=makeTray(dress);tray.g.position.set(AT.tray[0],0,AT.tray[1]);tray.g.rotation.y=AT.tray[2];tray.g.scale.setScalar(Q);g.add(tray.g);shade0(AT.tray[0],AT.tray[1],1.7*Q,2.1*Q);
  const feather=makeFeather(dress);g.add(feather.g);
  // what he has broken lies where it stood until somebody has it mended
  const heaps={};let broken=()=>false;const heap=()=>{for(const k of FRAIL){const on=broken(k)&&!own[k].visible;if(on&&!heaps[k]){heaps[k]=dress(wreckOf(k));g.add(heaps[k]);}if(heaps[k]){heaps[k].visible=on;heaps[k].position.set(AT[k][0],.012,AT[k][1]);}}};
  // the slipper on the floor. A tap on it, and it gets up and does what slippers do in this house
  const shoe=dress(prop({fabric:slipper('#c2392c',[0,0,0],[0,0,0],1,'#6b1a14')})),shoeG=new T.Group(),hit0=new T.Vector3();shoeG.add(shoe);shoeG.scale.setScalar(1);shoeG.rotation.order='YXZ';g.add(shoeG);const shoeShade=shade(AT.shoe[0],AT.shoe[1]-.05,.56,.82);let shoeT=-1;
  const gift=dress(F.gift);gift.position.set(GX,0,-2.0);gift.scale.setScalar(.66);gift.visible=false;g.add(gift);
  const bag=dress(F.bag);bag.position.set(-.35,0,-2);bag.scale.setScalar(Q);bag.rotation.y=.35;bag.visible=false;g.add(bag);let own1=null,absent=false,seenSet=0,sheet=null,sheetM=null,sheetKey='';
  // flames, fish
  const flames=[0,1,2,3,4].map(i=>{const f=new T.Mesh(new T.LatheGeometry([[0,0],[.13,.05],[.17,.18],[.13,.38],[.05,.62],[0,.8]].map(p=>new T.Vector2(p[0]*(1+.25*(i%2)),p[1])),12),new T.MeshBasicMaterial({color:new T.Color(['#d9581c','#e8913a','#c9421a','#f0b45a','#dd6a24'][i]).multiplyScalar(.8),transparent:true,opacity:.92}));f.position.set((i-2)*.13,.78,1.2+(i%2)*.012);f.userData.k0=.62;own.fire.add(f);return f;});
  const glow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.halo.map,color:'#d9853a',transparent:true,opacity:.35,blending:T.AdditiveBlending,depthWrite:false}));glow.scale.set(2.6,2.2,1);glow.position.set(0,1.05,1.25);glow.renderOrder=3;own.fire.add(glow);const spill=glow.clone();spill.material=glow.material.clone();spill.rotation.x=-1.57;spill.scale.set(3.6,3.4,1);spill.position.set(0,.06,2.4);own.fire.add(spill);
  const fish=[0,1,2].map(i=>{const f=prop({glow:[part(sph(.1,12,8),['#d9742a','#d9b04a','#c9c2b0'][i],[0,0,0],[0,0,0],[1.5,1,.6],1.1),part(cone(.09,.16,8),['#c95a1a','#c99a3a','#b5ad9a'][i],[-.2,0,0],[0,0,-1.57],[1,1,.4],1.4)]});f.position.set(0,1.6+i*.2,.36);own.tank.add(f);return f;});
  // hearts and Zs
  const hs=new T.Shape();hs.moveTo(0,-.5);hs.bezierCurveTo(-.9,.1,-.55,.75,0,.32);hs.bezierCurveTo(.55,.75,.9,.1,0,-.5);const HG=new T.ShapeGeometry(hs),HM=new T.MeshBasicMaterial({color:'#c2392c',side:T.DoubleSide,transparent:true});
  const zt=document.createElement('canvas');zt.width=zt.height=64;{const c=zt.getContext('2d');c.font='400 54px S,serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('Z',32,50);}const ZM=new T.MeshBasicMaterial({map:new T.CanvasTexture(zt),transparent:true,depthWrite:false}),ZG=new T.PlaneGeometry(1,1);
  const fl=Array.from({length:22},()=>{const q=new T.Mesh(HG,HM);q.visible=false;q.renderOrder=5;g.add(q);return{q,l:0,v:0,z:0,s:1};});let fi=0;
  const drift=(x,y,z,zed,s)=>{if(y>C.y)y=C.y+(y-C.y)*Q;const f=fl[fi++%fl.length];f.q.geometry=zed?ZG:HG;f.q.material=zed?ZM:HM;f.q.position.set(x+rnd(-.3,.3)*(zed?.3:1),y,z);f.l=1;f.q.scale.setScalar(.001);f.v=rnd(-.3,.3);f.z=zed;f.s=s||(zed?.24:.17)*rnd(.8,1.2);f.q.visible=true;};

  // nam nam nam, in letters
  const nt=document.createElement('canvas');nt.width=192;nt.height=80;{const c=nt.getContext('2d');c.font='400 58px S,serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#17130f';c.strokeText('nam',96,58);c.fillStyle='#f2b83a';c.fillText('nam',96,58);}const NT=new T.CanvasTexture(nt);NT.colorSpace=T.SRGBColorSpace;
  const words=[0,1,2,3,4,5].map(()=>{const q=new T.Sprite(new T.SpriteMaterial({map:NT,transparent:true,depthWrite:false,depthTest:false}));q.visible=false;q.renderOrder=6;q.l=0;g.add(q);return q;});let wi=0;
  const namnam=()=>{const q=words[wi++%6],s=wi%2?1:-1;q.position.set(C.x+s*rnd(.4,.65),C.y+rnd(.85,1.2),C.z+.3);q.l=1;q.v=s*rnd(.15,.4);q.material.rotation=-s*rnd(.05,.3);q.visible=true;};

  // food in the hand, the comb, the laser dot and the thought over Muffin's head
  const food=makeFood();for(const k in food){dress(food[k]);food[k].visible=false;food[k].scale.setScalar(1.15*Q);g.add(food[k]);}
  const comb=dress(makeComb());comb.scale.setScalar(Q);comb.visible=false;g.add(comb);
  const dot=new T.Group();{const a=new T.Mesh(new T.CircleGeometry(.075,18),new T.MeshBasicMaterial({color:new T.Color('#ff3a3a').multiplyScalar(1.8)})),b=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.halo.map,color:'#ff2020',transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));a.rotation.x=b.rotation.x=-1.57;a.position.y=.004;a.renderOrder=3;b.renderOrder=2;dot.add(a,b);dot.visible=false;g.add(dot);}
  const bt=document.createElement('canvas');bt.width=bt.height=192;const BT=new T.CanvasTexture(bt);BT.colorSpace=T.SRGBColorSpace;const think=new T.Sprite(new T.SpriteMaterial({map:BT,transparent:true,depthWrite:false,depthTest:false}));think.visible=false;think.renderOrder=7;g.add(think);let thought='';
  const pics={};for(const k in ICON){const i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(ICON[k].replace('width="24" height="24"','width="96" height="96"').replaceAll('currentColor','#17130f').replaceAll('var(--ink2,#fff)','#f3ead6'));pics[k]=i;}
  const thinkOf=k=>{const i=pics[k];if(!i.complete||!i.naturalWidth)return false;const c=bt.getContext('2d');c.clearRect(0,0,192,192);c.fillStyle='#f3ead6';for(const[x,y,q]of[[96,80,74],[62,162,13],[46,183,7]]){c.beginPath();c.arc(x,y,q,0,7);c.fill();}c.drawImage(i,52,36,88,88);BT.needsUpdate=true;return true;};
  // bits of fluff and leaf that collect in the coat until somebody combs it
  const dirt=[['hips',.26,.72,.3,0],['chest',-.2,.74,-.12,1],['hips',-.3,.55,.42,1],['chest',.27,.6,-.2,0],['head',-.27,1.05,-.72,0],['hips',.05,.84,.36,1],['head',.2,1.12,-.7,1],['chest',.12,.36,-.42,0],['hips',.3,.42,.12,1]].map(([b,x,y,z,k])=>{const o=prop({fabric:k?[part(sph(.07,8,5),'#c98a3a',[0,0,0],[.5,.4,.3],[.95,.12,.5]),part(cyl(.006,.006,.07,5),'#7a4a2c',[.1,0,0],[0,0,1.4])]:[part(sph(.032,8,6),'#a39c93',[0,0,0],[0,0,.5],[1.5,.7,1]),part(sph(.022,8,6),'#b8b0a4',[.035,.018,.01])]});let q=cat.bones[b],v=new T.Vector3();for(let n=q;n&&n.isBone;n=n.parent)v.add(n.position);o.position.set(x,y,z).sub(v);o.visible=false;q.add(o);return o;});
  let pet={asleep:false,clean:100,fat:0,want:'',tired:false},held=null,hand=null,eating=false,laser=null,laserOff=9,combing=0,petT=0,sulk=0,hissing=0;const headAt=new T.Vector3(),tmp=new T.Vector3();

  // ---- Muffin
  const C={x:0,z:-3.2,y:0,h:Math.PI,ph:0,pose:'sit',o:{},roll:0,vy:0};let zone='head',grip=null;let run=null,petting=0,love=0,has=()=>false,busy='',focus=null,purrV=0;const STRIDE=.78*K;
  const set=(p,o={})=>{C.pose=p;C.o=o;},FAST=new Set(['walk','run','air','bat','belly','dig','arch','rear','creep','stretch','rim','held']);
  function*wait(t,p,o,each){if(p)set(p,o);let q=0;while(q<t){const dt=yield;q+=dt;each?.(q,dt);}}
  // ---- finding her way: everything that stands on the floor, as it is modelled
  const nav=new Nav(-W+.05,W-.05,-D+.05,1.7,Q),tris=(()=>{const v=new T.Vector3();return o=>{const l=[];o.updateWorldMatrix(true,true);o.traverse(q=>{const p=q.isMesh&&q.geometry.attributes.position;if(!p||q.material===catShade.material||q.material.transparent)return;const ix=q.geometry.index,n=ix?ix.count:p.count;for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(q.matrixWorld);l.push(v.x,v.y,v.z);}});return new Float32Array(l);};})();{
    for(const k of['chair','table','bowl'])nav.add(k,tris(F[k]));nav.add('tv',tris(flat.tv));nav.add('plant',tris(flat.plant),.1,.6);for(const k in own)if(k!=='yarn'&&k!=='robot')nav.add(k,tris(own[k]));nav.add('tray',tris(tray.g));}
  function room(){nav.use(['chair','table','bowl','tray','tv','plant',...Object.keys(own).filter(k=>nav.things[k]&&own[k].visible)]);nav.discs=folk.discs();for(const k in heaps)if(heaps[k].visible)nav.discs.push([AT[k][0],AT[k][1],.42]);{const q=guest.disc();if(q)nav.discs.push(q);}if(gift.visible&&gift.position.x>-5)nav.discs.push([gift.position.x,gift.position.z,.42]);if(bag.visible)nav.discs.push([bag.position.x,bag.position.z,.34]);if(carrier.on&&!carrier.near)nav.discs.push([carrier.X,carrier.Z,.6]);if(bot.visible&&busy!=='ride')nav.discs.push([br.x,br.z,.76*Q]);return nav;}
  // turn on the spot, the way round that is free; where there is no room for it, find some first
  function*face(h){const n=room();if(C.y<.05&&Math.abs(wrap(h-C.h))>.3&&!n.sweep(C.x,C.z,C.h,h)){const q=n.roomy(C.x,C.z);if(Math.hypot(q.x-C.x,q.z-C.z)>.15)yield*walk(q.x,q.z,0,h,1);}yield*turn(h);}
  function*turn(h,to=.05,w=3.4){const s=C.y<.05&&room().sweep(C.x,C.z,C.h,h)||Math.sign(wrap(h-C.h))||1;for(let i=0;i<120;i++){let a=wrap(h-C.h);if(Math.abs(a)<to)break;if(Math.abs(a)>.4&&Math.sign(a)!==s)a+=s*TAU;const dt=yield;set('walk',{duty:.2,speed:.4});C.ph+=dt*w*.32;C.h+=clamp(a,-w*dt,w*dt);}if(to<=.05)C.h=h;}
  // walk there and end up facing h. exact: go to this very spot, next to something or not; otherwise the nearest one with room for her
  function*walk(x,z,fast,h,exact){const n=room();if(!exact){const q=n.near(x,z,h);x=q.x;z=q.z;}
    const way=yield*n.path(C.x,C.z,C.h,x,z,h);for(let i=0;i<way.length;i++){const[a,b,back]=way[i],last=i===way.length-1;
      for(let guard=0;guard<600;guard++){const dx=a-C.x,dz=b-C.z,d=Math.hypot(dx,dz);if(d<(last?.035:.07))break;const g=Math.atan2(-dx,-dz)+(back?Math.PI:0);if(Math.abs(wrap(g-C.h))>(fast?1.2:.8)&&d>.07){yield*turn(g,fast?.7:.35,fast?8:3.4);continue;}
        const dt=yield,q=wrap(g-C.h);if(C.y<.05&&Math.abs(q)>.12&&n.hit(C.x+dx/d*.08,C.z+dz/d*.08,C.h)>.02){yield*turn(g,.1,fast?8:3.4);continue;} // tight here: turn first, then go
        C.h+=clamp(q,-(fast?9:5)*dt,(fast?9:5)*dt);const v=(back?.5:fast?3.9-1.4*pet.fat:(.92-.33*pet.fat)*(pet.ill&&!posing?.62:1))*Math.max(.25,Math.cos(q)),s=Math.min(d,v*dt);C.x+=dx/d*s;C.z+=dz/d*s;C.ph+=back?-s/STRIDE:s/(fast?3*Q:STRIDE);set(fast&&!back?'run':'walk',{duty:.2,speed:.4});}}
    if(h!==undefined)yield*turn(h);}
  const to=(x,z)=>(a,b)=>Math.atan2(a-x,b-z); // facing that point
  function*beside(x,z,tx,tz){const q=room().near(x,z,to(tx,tz));yield*walk(q.x,q.z,0,q.h,1);} // take up position in front of something
  function*hop(x,y,z,T0=.42){const a={x:C.x,y:C.y,z:C.z},h=Math.atan2(-(x-a.x),-(z-a.z));if(Math.hypot(x-a.x,z-a.z)>.2)yield*face(h);T0=Math.max(T0,Math.hypot(x-a.x,z-a.z)/6);const top=Math.max(a.y,y)+.3;let t=0;S.jump();while(t<T0){t+=yield;const u=Math.min(1,t/T0);C.x=lerp(a.x,x,u);C.z=lerp(a.z,z,u);C.y=(1-u)*(1-u)*a.y+2*u*(1-u)*(2*top-(a.y+y)/2)+u*u*y;set('air',{vy:1-2*u});}C.y=y;S.paw();}
  function*down(){if(C.y>.05){const q=room().near(clamp(C.x*.75,-2.4,2),clamp(C.z+(C.z<-5?1.15:-.7),-7,-.4),(a,b)=>Math.atan2(C.x-a,C.z-b));yield*hop(q.x,0,q.z);}C.roll=0;}
  const toCam=()=>Math.PI+clamp((cam.x-C.x)*.06,-.5,.5);
  const DO={
    *sit(){const q=room().roomy(rnd(-1.8,1.8),rnd(-5,-.6));yield*walk(q.x,q.z);yield*face(toCam());yield*wait(rnd(4,7),'sit');},
    *look(){yield*beside(.4,-5.3,.45,-6.6);yield*hop(.45,TT,-6.6);yield*turn(-.6);yield*wait(rnd(5,8),'sit',{nod:.2});yield*wait(1.2,'sit',{yaw:.5});yield*down();},
    *eat(){{const[x,z]=rel('bowl',-.39,.97);yield*walk(x,z,0,AT.bowl[2],1);}let b=0;yield*wait(4.5,'eat',{},(q)=>{C.o={nod:-.62+.1*Math.sin(q*13)};if(q>b){b+=.45;S.munch();namnam();}});yield*wait(1.4,'sit',{eyes:.6});},
    *nap(){if(has('bed')){const[x,z]=AT.bed;yield*beside(...before('bed',2.1),x,z);yield*hop(x,.18*Q,z);yield*turn(Math.PI-.7);}else if(has('fire')){yield*walk(...rel('fire',.2,2.5),0,Math.PI-.8);}else{const q=room().roomy(0,-3.9);yield*walk(q.x,q.z,0,Math.PI-.6);}let z=1;yield*wait(rnd(12,18),'sleep',{},q=>{if(q>z){z+=1.3;drift(C.x-.22,C.y+1,C.z+.25,1);}});yield*wait(1.2,'sit',{eyes:.5});yield*down();yield*DO.stretch();},
    *yarn(){yield*play(wool);},
    *post(){{const[x,z]=before('post',.66);yield*walk(x,z,0,Math.atan2(x-AT.post[0],z-AT.post[1]),1);}let n=0;yield*wait(3.8,'rear',{},q=>{if(q>n){n+=.55;S.scratch();}});yield*wait(1,'stand');},
    *nip(){yield*beside(...before('nip',1.2),AT.nip[0],AT.nip[1]);yield*wait(1.3,'eat',{nod:-.2});{const q=room().roomy(-1,-3.0,1.4*Q);yield*walk(q.x,q.z,0,2.6,1);}yield*flop(5,1);yield*wait(1.5,'sit',{eyes:.4,tilt:.3});},
    *tree(){yield*beside(...before('tree',1.45),AT.tree[0],AT.tree[1]);let n=.4;yield*wait(3.6,'bat',{beat:8,nod:.25},q=>{own.tree.rotation.z=Math.sin(q*9)*.02;if(q>n){n+=.8;S.pick(2+Math.random()*5|0);}});own.tree.rotation.z=0;yield*wait(1.5,'sit');},
    *tower(){const[a,b]=rel('tower',-.27,.03),[x,z]=rel('tower',.06,-.09);yield*beside(...before('tower',1.9),a,b);yield*hop(a,1.42*Q,b);yield*wait(.35,'stand');yield*hop(x,2.66*Q,z);C.h=Math.PI-.5;yield*wait(3,'sit');yield*wait(rnd(6,10),'sleep',{});yield*wait(1.6,'sit');yield*hop(a,1.42*Q,b);yield*down();},
    *tank(){yield*walk(...rel('tank',0,1.15),0,AT.tank[2]);yield*wait(3,'sit',{nod:.12});for(let i=0;i<2;i++){yield*wait(1,'bat',{beat:10,nod:.2});yield*wait(1.4,'sit',{nod:.12,yaw:(i-.5)*.5});}},
    *robot(){br.v=0;br.t=20;yield*beside(br.x*.6,br.z+.95,br.x,br.z);busy='ride';yield*hop(br.x,.4*Q,br.z,.34);let t=0;S.gold();C.h=br.h;set('sit');while(t<16){const dt=yield;t+=dt;br.v=.95;C.x=br.x;C.z=br.z;C.y=.4*Q;C.h=br.h;C.o={yaw:.35*Math.sin(t*.7)};}busy='';br.v=0;yield*down();},
    *fire(){yield*beside(...rel('fire',.3,2.2),AT.fire[0],AT.fire[1]);yield*wait(3,'sit');yield*face(Math.PI-.9);yield*wait(rnd(8,12),'sleep');},
  };
  // ---- hunting, the way cats do it: notice, freeze, creep up from behind, sway, leap. She remembers how the last one got
  // away and aims there the next time. Nothing here is scripted beyond that: where it happens and how it ends is open
  const lead={moth2:{x:0,z:0,n:0},moth:{x:0,z:0,n:0},paper:{x:0,z:0,n:0},yarn:{x:0,z:0,n:0}};
  const wool={g:ball,p:ball.position,v:bv,r:RY,kind:'yarn',on:true,high:false,get still(){return Math.hypot(bv.x,bv.z)<.3;},flee(){},hit(a,f){f*=.8;bv.set(-Math.sin(a)*f,0,-Math.cos(a)*f);},hold(b){ball.position.set(b.x,RY,b.z);bv.set(0,0,0);}};
  const swing=(h,v)=>{const n=room(),a=C.h+clamp(wrap(h-C.h),-v,v);if(n.hit(C.x,C.z,a)<=Math.max(.03,n.hit(C.x,C.z,C.h)))C.h=a;}; // turns only as far as there is room for her tail end
  const away=q=>Math.hypot(q.p.x-C.x,q.p.z-C.z),bearing=q=>Math.atan2(-(q.p.x-C.x),-(q.p.z-C.z));
  const eye=(q,o={})=>({mood:'wild',...o,yaw:clamp(wrap(bearing(q)-C.h),-.95,.95),nod:clamp((q.p.y-1)*.28-(o.low||0)*.1,-.45,.55)});
  function*watch(q,t,o){let k=0;while(k<t&&q.on){k+=yield;if(Math.abs(wrap(bearing(q)-C.h))>1.1){yield*face(bearing(q));continue;}set('sit',eye(q,o));}}
  function*creep(q,t){ // a few careful steps towards the spot behind it, frozen whenever it stirs
    const b=q.still?Math.atan2(q.v.x,q.v.z)+(q.kind!=='moth'?rnd(-1,1):0):Math.atan2(C.x-q.p.x,C.z-q.p.z),n=room(),a=n.near(q.p.x+Math.sin(b)*1.35*Q,q.p.z+Math.cos(b)*1.35*Q,to(q.p.x,q.p.z)),go=walk(a.x,a.z,0,undefined,1),x=q.p.x,z=q.p.z;let k=0,stop=rnd(.5,1.2);
    while(k<t&&q.on&&away(q)>1.5*Q){if(Math.hypot(q.p.x-x,q.p.z-z)>.5||q.high)return false;const dt=yield;k+=dt;if((stop-=dt)<0){set('creep',eye(q,{low:1}));if(stop<-rnd(.35,.9))stop=rnd(.6,1.6);continue;}
      if(go.next(dt*.78).done)return away(q)<2.3*Q;const pose=C.pose;C.o={...eye(q,{low:1}),duty:.2,speed:.3};if(pose==='run')C.pose='walk';}
    return q.on&&away(q)<2.3*Q;}
  function*leap(q){const m=lead[q.kind],T0=.34,x0=C.x,z0=C.z,skill=1+pet.fat*.8;let ax=q.p.x+q.v.x*T0*.8+m.x+rnd(-.16,.16)*skill,az=q.p.z+q.v.z*T0*.8+m.z+rnd(-.16,.16)*skill,h=Math.atan2(-(ax-x0),-(az-z0)),d=clamp(Math.hypot(ax-x0,az-z0)-.62*K,.12,1.9*Q);
    {const n=room();if(n.hit(x0,z0,h)>.03)h=C.h;while(d>0&&n.hit(x0-Math.sin(h)*d,z0-Math.cos(h)*d,h)>.03)d-=.08;d=Math.max(0,d);}const top=clamp(q.p.y*.75,.24,1.1)*(1-.35*pet.fat),rise=Math.max(.32,Math.sqrt(top)*.62);C.h=h;S.jump();q.flee(C);let t=0,got=false;
    while(t<rise){t+=yield;const u=Math.min(1,t/rise);C.x=x0-Math.sin(h)*d*u;C.z=z0-Math.cos(h)*d*u;C.y=4*top*u*(1-u);set('air',{vy:.7-1.7*u,mood:'wild'});
      if(!got&&Math.hypot(q.p.x-(C.x-Math.sin(h)*.62*K),q.p.z-(C.z-Math.cos(h)*.62*K))<.42*Q+.04&&Math.abs(q.p.y-C.y-.16)<.4)got=true;}
    C.y=0;S.paw();const px=C.x-Math.sin(h)*.62*K,pz=C.z-Math.cos(h)*.62*K;if(got)q.hold(tmp.set(px,.06,pz));else{m.x=clamp(m.x*.6+(q.p.x-ax)*.35,-.8,.8);m.z=clamp(m.z*.6+(q.p.z-az)*.35,-.8,.8);}m.n++;return got;}
  function*hunt(q){let will=rnd(20,32),misses=0;const spent=()=>will<=0||!q.on,clock=function*(gen){for(;;){const dt=yield;will-=dt;const e=gen.next(dt);if(e.done)return e.value;}};
    yield*clock(face(bearing(q)));yield*clock(watch(q,rnd(.6,1.3)));
    while(!spent()){
      if(q.high){yield*clock(watch(q,rnd(1,2)));if(q.high&&Math.random()<.4){S.chatter();yield*clock(watch(q,.9,{hiss:.22}));}continue;} // out of reach: all she can do is chatter at it
      if(away(q)>1.7*Q&&!(yield*clock(creep(q,6)))){if(q.on&&!q.high&&away(q)>2.6*Q)yield*clock(watch(q,rnd(.3,.8)));continue;}
      if(Math.abs(wrap(bearing(q)-C.h))>.3)yield*clock(face(bearing(q)));
      {let k=0;const T1=rnd(.55,1.15);while(k<T1&&q.on&&away(q)<2.4*Q&&!q.high){const dt=yield;will-=dt;k+=dt;const w=ease(clamp((k-.2)/.3,0,1));swing(bearing(q),2*dt);set('creep',eye(q,{low:1,wig:w}));}}
      if(!q.on||q.high||away(q)>2.6*Q)continue;
      if(yield*leap(q)){ // got it
        S.pat();let k=0;while(k<.7){const dt=yield;k+=dt;set('eat',{nod:-.35,mood:'wild',low:.5});}
        if(q.kind!=='moth'){api.onHunt?.();if(Math.random()<.75){yield*wait(.3,'bat',{beat:13,nod:-.4,mood:'wild'});S.pat();q.hit(C.h+rnd(-.6,.6),rnd(3,5.5));will-=2;yield*clock(watch(q,.5));continue;}break;}
        yield*wait(.9,'eat',{nod:-.2,yaw:.3});if(Math.random()<.5){q.flee(C);S.near();yield*wait(.5,'sit',{mood:'shock'});will-=3;continue;} // a peep under the paw, and off it goes
        S.munch();namnam();q.go();api.onHunt?.();yield*face(toCam());yield*wait(2.2,'sit',{eyes:.7,nod:.1});return;}
      misses++;if(q.kind!=='moth'){q.hit(C.h+rnd(-1,1),rnd(1.5,3));}
      let k=0;const sulky=misses>2;while(k<(sulky?1.1:.45)&&q.on){const dt=yield;k+=dt;will-=dt;set(sulky?'sit':'eat',eye(q,{low:sulky?0:.6,mood:sulky?'angry':'wild',lash:1}));}}
    q.go?.();yield*wait(rnd(2.5,4),'bat',{beat:5,reach:.2,nod:-.28,yaw:-.25,eyes:.75});} // as if nothing had happened
  DO.moth=function*(){moth.come();yield*face(toCam()+rnd(-.7,.7));yield*hunt(moth);moth.go();};
  function*play(q){if(away(q)<1.3*Q){yield*face(bearing(q));if(away(q)<1.4*Q){yield*wait(.35,'bat',{beat:12,nod:-.3,mood:'wild'});S.pat();}}q.hit(C.h+rnd(-.8,.8),rnd(2.5,4.5));yield*wait(.5);yield*hunt(q);} // sets it going herself
  DO.paper=function*(){yield*play(paper);};
  // her own tail, which is always just out of reach
  DO.tail=function*(){const q=room().roomy(rnd(-1,.8),rnd(-4.6,-3.2),1.3*Q);yield*walk(q.x,q.z);yield*wait(.8,'sit',{yaw:.9,nod:-.2,mood:'wild'});const s=Math.random()<.5?1:-1;let w=2,t=0;while(t<rnd(2.6,3.4)){const dt=yield;t+=dt;w=Math.min(10,w+dt*7);C.h+=s*w*dt;C.ph+=w*dt*.42;set('walk',{duty:.2,speed:.6,turn:s,yaw:s*.8,nod:-.15,mood:'wild'});}S.near();let k=0;while(k<2){const dt=yield;k+=dt;const a=(1-k/2);set('sit',{tilt:.35*a*Math.sin(k*7),yaw:.3*a*Math.sin(k*5+1),eyes:.3});}};
  // for no reason at all, at full speed
  DO.zoom=function*(){yield*wait(.7,'creep',{low:1,wig:.6,mood:'wild'});let a=Math.random()*6.28;for(let i=0;i<rnd(5,8);i++){a+=rnd(1.8,2.9);const q=room().near(clamp(Math.sin(a)*2.3-.2,-2.4,2.2),clamp(-4+Math.cos(a)*2,-6,-2));yield*walk(q.x,q.z,1);C.o.mood='wild';if(Math.random()<.35)yield*hop(C.x-Math.sin(C.h)*.2,0,C.z-Math.cos(C.h)*.2,.28);}yield*wait(.5,'stand',{mood:'wild'});yield*wait(2.2,'sit',{mood:'wild',yaw:.3});};
  // lies in wait under the round table and falls upon whatever is outside
  DO.ambush=function*(){const u=clamp(rnd(-1.4,.2),-2.6,2.6),v=-4.1;yield*beside(.2,-5.2,.75,-6.6);yield*face(Math.atan2(C.x-u,C.z-v));if(paper.g.visible&&!grip)paper.p.set(u,PR,v);yield*wait(rnd(2,3.5),'creep',{low:1.3,mood:'wild',yaw:.1});yield*wait(.8,'creep',{low:1.2,wig:1,mood:'wild'});const q=room().near(paper.p.x+.45,paper.p.z,to(paper.p.x,paper.p.z));yield*hop(q.x,0,q.z,.4);S.meow();yield*hunt(paper);};
  DO.bed=DO.nap;
  // up to no good: something that cost a lot of pillows, a look over the shoulder whether anybody is watching, and another push.
  // The slipper in time saves it. Somebody who offers him a toy does as well
  let plot='',guilty=-9;const innocent=()=>{if(!plot)return;own[plot].rotation.z=0;plot='';api.onPlot?.('');};
  DO.wreck=function*(k){if(!k||!has(k)||!FRAIL.includes(k))return;const o=own[k];if(k==='tank')yield*walk(...rel('tank',0,1.15),0,AT.tank[2]);else yield*beside(...before(k,{bed:2.1,post:1.1,nip:1.2,tree:1.45,tower:1.9}[k]),AT[k][0],AT[k][1]);
    plot=k;api.onPlot?.(k);const h=C.h;
    for(let i=0;i<4;i++){yield*wait(rnd(1.2,1.6),'sit',{yaw:clamp(wrap(toCam()-h),-1.15,1.15),nod:.1,mood:i>1?'wild':''});S.slide1();let n=0;yield*wait(.95,'bat',{beat:12,nod:.12,mood:'wild'},q=>{o.rotation.z=(.03+.03*i)*Math.sin(q*20)*Math.max(0,1-q/.95);if(q>n){n+=.32;S.scratch();}});o.rotation.z=0;}
    let t=0;while(t<.42){t+=yield;o.rotation.z=.75*Math.min(1,t/.42)**2;C.o={beat:12,nod:.2,mood:'shock'};}o.rotation.z=0;plot='';guilty=time+14;S.crash();puff(new T.Vector3(AT[k][0],.5,AT[k][1]),30,['#e6e1d4','#a87642','#b5362a','#8fa7a0'],4.4);api.onBreak?.(k);
    yield*wait(1.1,'sit',{mood:'shock',nod:-.2});{const q=room().roomy(C.x>0?-1.2:1,-3.2);yield*walk(q.x,q.z,1);}yield*face(toCam());yield*wait(6,'loaf',{eyes:.35,nod:.05});}; // who, me?
  // ---- her habits, written in habits.js
  let purrTill=-9,coming=-9,told=-9,tempting=0,carried=null,wakeTill=0,mend=0;vase.home=true;
  Object.assign(DO,makeHabits({Q,top:TT,C,set,wait,walk,face,turn,beside,hop,down,toCam,room,cat,drift,puff,tray,vase,paper,has:q=>has(q),purrFor:t=>{purrTill=time+t;},sleeper:()=>sleepy&&folk.asleep,seat:()=>sleepy&&folk.sits,reads:()=>sleepy&&folk.reads,onLap(){coming=time+1.4;},lap:LAP,couch:COUCH,room4:()=>folk.couch,telly,watched:()=>sleepy&&folk.sits&&folk.say(folk.LINES.tv),at:k=>AT[k],before,rel,eyeX:()=>cam.x,
    tempt(v){tempting=v?1:0;},caught:()=>tempting===2,stroke(v){purrTill=v?time+30:0;},carry(p){carried=p;},say:t=>api.onSay?.(t),onWash:()=>api.onWash?.(),onTray:w=>api.onTray?.(w),fast:()=>DO.zoom(),flop,gift:()=>gem,onBring:()=>api.onBring?.(),
    smash(){vase.visible=vase.home=false;S.crash();puff(new T.Vector3(vase.position.x+.5,.3,vase.position.z+.2),26,['#e6e1d4','#2f5a86','#b5362a','#e6e1d4'],4.2);sleepy=false;wakeTill=time+3.4;mend=time+75;S.shout();api.onSmash?.();}}));
  // what she carries home, until somebody picks it up
  let gem=null;const GLOW=new T.Mesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:mats.halo.map,color:'#f2b83a',transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));GLOW.renderOrder=3;GLOW.visible=false;g.add(GLOW);
  const school=makeSchool({C,set,wait,face,turn,walk,toCam,room,munch(){S.munch();namnam();},onDone:id=>api.onTrick?.(id)});DO.trick=function*(){const l=api.learnt?.()||[];if(!l.length)return;const q=room().roomy(0,-3);yield*walk(q.x,q.z);yield*face(toCam());yield*wait(.6,'sit',{mood:'wild'});const id=l[Math.random()*l.length|0];yield*school.perform(id);api.onShow?.(id);};
  const vase1=()=>{vase0();vase.home=true;mend=0;};
  // ---- where things stand, when they can be moved
  const thing=k=>k==='tray'?tray.g:k==='bowl'?F.bowl:own[k],shown=k=>!!thing(k)&&(k==='tray'||k==='bowl'||has(k));
  function stand(k,loose){const o=thing(k);if(!o)return;const[x,z,r]=AT[k];o.position.set(x,0,z);o.rotation.y=r;o.updateMatrixWorld(true);if(!loose){nav.things[k]?.fill(0);nav.add(k,tris(k==='tree'||own[k]?own[k]:o));nav.key='';}}
  function fits2(k){const corners=n=>{const[x,z,r]=AT[n],M=MOVES[n],c=Math.cos(r),s=Math.sin(r);return[[1,1],[1,-1],[-1,-1],[-1,1]].map(([a,b])=>[x+a*M.w*c+b*M.d*s,z-a*M.w*s+b*M.d*c]);},gapped=(A,B)=>{for(const P of[A,B])for(let i=0;i<4;i++){const a=P[i],b=P[(i+1)%4],nx=b[1]-a[1],nz=a[0]-b[0],r=Q=>Q.map(q=>q[0]*nx+q[1]*nz),p=r(A),q=r(B);if(Math.max(...p)<Math.min(...q)+.02||Math.max(...q)<Math.min(...p)+.02)return true;}return false;};
    const me=corners(k),fixed=[[2.24,-8.05,1.72,.9],[3.34,-6.3,.62,1.05],[SEAT.x,-6.45,.4,.4],[.55,-5.45,.3,.3],[.75,-6.6,.6,.6],[TV[0],-8.55,1.05,.45],[.12,-8.45,.3,.3],[-3.15,-6.15,has('fire')?.8:0,has('fire')?1.05:0]];for(const n in MOVES)if(n!==k&&shown(n)&&!gapped(me,corners(n)))return false;for(const[x,z,a,b]of fixed)if(a&&!gapped(me,[[x+a,z+b],[x+a,z-b],[x-a,z-b],[x-a,z+b]]))return false;return true;}
  // ---- the hour. Looked at once a minute; the view from the window is painted anew when it has changed enough
  let checked=-99,seenH=-9,halo=1,hour=22,wx='';const view0=(()=>{let v=null;pane.traverse(q=>{if(q.userData.k==='view')v=q;});v.material=v.material.clone();return v;})();
  function daylight(force){if(time-checked<60&&time>=checked&&!force)return;checked=time;const d=api.clock?new Date(api.clock):new Date();hour=d.getHours()+d.getMinutes()/60;const w=weather(d),q=sky(hour);NOW.lamp=q.lamp;NOW.amb=q.amb;halo=.35+.65*q.lights;telly.weather=w;flat.bulbs.color.setScalar(.55+.75*q.lights);flat.shine.opacity=.1+.32*q.lights;
    if(Math.abs(hour-seenH)>.24||w!==wx){seenH=hour;wx=w;view0.material.map?.userData?.mine&&view0.material.map.dispose();const t=bay(q,!!w);t.userData={mine:1};t.repeat.set(3/.992,1);t.offset.set(-2/.992*1-.004/.992,0);view0.material.map=t;view0.material.color.set('#e9e9e6');view0.material.needsUpdate=true;}}
  const glass=makeGlass(2.2,2.64);glass.mesh.position.set(0,3.52,.045);pane.add(glass.mesh);const deco=makeDeco(dress);g.add(deco.g);
  // lights out: stays in bed until morning
  DO.rest=function*(){const b=has('bed')?[AT.bed[0],.18*Q,AT.bed[1],Math.PI-.7]:has('fire')?(q=>[q[0],0,q[1],Math.PI-.8])(rel('fire',.2,2.5)):[0,0,-3.9,Math.PI-.6];if(Math.hypot(C.x-b[0],C.z-b[2])>.3){yield*down();if(b[1]){yield*beside(...before('bed',2.1),b[0],b[2]);yield*hop(b[0],b[1],b[2]);}else{const q=room().roomy(b[0],b[2]);yield*walk(q.x,q.z);}}yield*turn(b[3]);let z=.6;while(pet.asleep){const dt=yield;set('sleep');if((z-=dt)<0){z=1.7;drift(C.x-.22,C.y+1,C.z+.25,1);}}
    yield*wait(1.1,'sit',{eyes:.5});S.meow();yield*down();yield*wait(1.5,'eat',{nod:-.1});};
  // asks for what is missing
  DO.beg=function*(){if(pet.want==='food'){ // slaps the empty bowl about, then looks at whoever is responsible
      {const[x,z]=rel('bowl',-.39,1.07);yield*walk(x,z,0,AT.bowl[2],1);}yield*wait(.8,'stand',{nod:-.4});let n=.15;yield*wait(1.5,'bat',{beat:11,nod:-.35},q=>{if(q>n){n+=.55;S.pat();}bowl.rotation.z=Math.sin(q*22)*.13*Math.max(0,1-q%.55*2);bowl.position.y=Math.abs(bowl.rotation.z)*.4;});bowl.rotation.z=bowl.position.y=0;
      {const q=room().roomy(.3,-3.7);yield*walk(q.x,q.z);}yield*face(toCam());S.growl();yield*wait(rnd(5,8),'sit',{nod:.06});return;}else{const q=room().roomy(rnd(-1,.8),-3.1);yield*walk(q.x,q.z);}yield*face(toCam());S.meow();yield*wait(rnd(5,8),'sit',{nod:.14,mood:'wild'});};
  // unhappy: off to the window side, back to everybody, chin on the floor
  DO.mope=function*(){const q=room().roomy(rnd(-2,-.6),rnd(-6.2,-5));yield*walk(q.x,q.z);yield*face(.35+rnd(-.4,.4));S.sigh?.();yield*wait(rnd(8,13),undefined,undefined,t=>set('loaf',{eyes:.55+.2*Math.sin(t*.5),nod:-.35,yaw:t%7>5.4?.8:0,mood:'sad'}));};
  // on the side, paws in the air
  // over she goes: shoulder first, along the side, onto the back; there she squirms, kneads the air and shows her belly
  const BACK=1.655,REST=[['head',0,.14,-.16,.42],['chest',0,0,-.05,.38],['hips',0,0,.02,.41],['t3',0,0,0,.1],['t5',0,.1,-.03,.09]];
  function*over(s,on){let q=on?0:1;while(on?q<1:q>0){q=clamp(q+(yield)*(on?1.5:1.9)*(on?1:-1),0,1);C.roll=ease(q)*BACK*s;set('belly',{eyes:.6,curl:ease(q),twist:s*.6*Math.sin(q*Math.PI)*(on?1:-1)});}if(!on)C.roll=0;}
  function*squirm(s,until,t=1e9){let q=0,kick=4.5;for(;;){const dt=yield;q+=dt;if(until(q)||q>t)return;if((kick-=dt)<-.75)kick=rnd(5,8);if(petting>0&&zone==='belly')kick=Math.min(kick,.6);const k=kick<0&&petting>0?1:0;if(k&&kick+dt>=0){S.scratch();S.meow();}
      C.roll=s*(BACK+(k?.04:.17)*Math.sin(q*2.6));const warn=petting>0&&petT>limit()-3;set('belly',{eyes:k||warn?.05:.5+.4*Math.sin(q*.9),mood:k?'wild':warn?'angry':'',lash:warn,curl:1,kick:k,nod:-.85,yaw:s*-.4,tilt:.12*Math.sin(q*1.7)});}}
  function*flop(t,s=1){yield*over(s,1);yield*squirm(s,q=>q>t);yield*over(s,0);}
  // what now? Rest when she is tired and otherwise only now and then; most of the time she is up to something. The needs and
  // the time since she last did a thing decide, chance does the rest
  const KIND={rest:['nap','lap','sofa'],play:['moth','paper','tail','zoom','ambush','yarn','post','nip','tree','vase','fetch','trick'],look:['look','sit','tank','tower','fire','loaf','news','tv'],care:['groom','groom2','eat','rub','stretch','knead']},HAS=new Set(GOODS.map(q=>q[0])),done={};let begun=-99,now='';
  DO.groom2=(...a)=>DO.groom(...a);
  const fits=k=>DO[k]&&!(k==='trick'&&!api.learnt?.().length)&&!(k==='lap'&&(!sleepy||!folk.sits||pet.cross))&&!(k==='news'&&(!folk.reads||pet.cross))&&!(k==='sofa'&&!folk.couch)&&!(k==='vase'&&(!vase.home||!sleepy||!folk.asleep))&&!(k==='fetch'&&!paper.g.visible)&&(!HAS.has(k)||has(k))&&!(k==='eat'&&pet.cross);
  // ill: his belly aches. He lies down, gets up, tries the tray, lies down again
  DO.ache=function*(){const q=room().roomy(rnd(-1.4,.7),rnd(-4.6,-3.3));yield*walk(q.x,q.z);yield*face(toCam()+rnd(-.7,.7));S.sigh();yield*wait(rnd(9,14),undefined,undefined,t=>{const p=Math.max(0,Math.sin(t*1.1))**6;if(t%6.5<.034&&t>1)S.growl();set('loaf',{eyes:.62+.2*p,nod:-.3-.14*p,yaw:.12*Math.sin(t*.5),tilt:.12,mood:'sad',wig:.25*p});});};
  // the very first visit: he sits on the rug and waits to be stroked
  DO.hello=function*(){const q=room().roomy(-.1,-3.1);yield*walk(q.x,q.z,0,undefined,1);yield*face(toCam());S.meow();for(;;)yield*wait(4,'sit',{},t=>{C.o={nod:.1,tilt:.16*Math.sin(t*1.5),mood:'wild'};});};
  DO.strain=function*(){const[x,z]=AT.tray;yield*beside(...before('tray',1.75),x,z);yield*wait(3.4,'squat',{push:1,eyes:.6,nod:-.1,mood:'sad'});S.meow();yield*wait(1.8,'stand',{nod:-.35,eyes:.4});};
  function next(){if(pet.asleep)return DO.rest();if(pet.ill&&!(gem&&!gem.lie)){const k=next.last==='ache'&&Math.random()<.55?pick(['strain','sit']):'ache';next.last=now=k;return DO[k]();}if(gem&&!gem.lie&&!carried){next.last=now='bring';return DO.bring();}{const k=!guest.here&&!gem&&!pet.due&&Math.random()<.5?api.prey?.():'';if(k){next.last=now='wreck';return DO.wreck(k);}}if(pet.due&&next.last!=='tray'){next.last=now='tray';return DO.tray();}if(pet.want&&Math.random()<(pet.cross?.65:.4)&&next.last!=='beg'){next.last='beg';now='';return pet.want==='sand'?DO.tray():DO.beg();}if(pet.sad&&next.last!=='mope'&&Math.random()<.55){next.last=now='mope';return DO.mope();}if(folk.reads&&!pet.cross&&time-(done.news??-99)>40&&Math.random()<.55){next.last=now='news';done.news=time;return DO.news();}
    const W1={rest:pet.tired?5:time-(done.nap??begun)>80?.9:0,play:pet.tired?.6:pet.sad?1:4+(pet.want==='fun'?2:0),look:1.5,care:1.1},l=[];for(const c in KIND){const own=KIND[c].filter(fits);for(const k of own){const ago=time-(done[k]??-200);if(k!==next.last&&W1[c]>0)l.push([k,W1[c]/Math.sqrt(own.length)*clamp(ago/90,.04,1)]);}}
    let q=Math.random()*l.reduce((a,b)=>a+b[1],0),k=l[0][0];for(const[n,w]of l)if((q-=w)<=0){k=n;break;}next.last=k;done[k]=time;now=k;return DO[k]();}
  function*first(gen){yield*down();yield*gen;}
  // whatever he has in his mouth when something else comes up is dropped on the spot, not carried about for ever
  function drop(){const p=carried;if(!p)return;carried=null;const x=clamp(C.x-Math.sin(C.h)*.7*Q,-3.4,3.4),z=clamp(C.z-Math.cos(C.h)*.7*Q,-7.4,FRONT),q=nav.gap(x,z,1)>.15?[x,z]:[C.x,C.z];p.p.set(q[0],p===gem?.04:PR,q[1]);p.v?.set(0,0,0);if(p===gem){gem.lie=1;api.onBring?.();}}
  function act(k){drop();innocent();folk.leave();coming=-9;now=typeof k==='string'?k:'';hissing=0;moth.go();bowl.rotation.z=bowl.position.y=0;if(busy==='ride'){busy='';br.v=0;}run=first(typeof k==='string'?DO[k]():k());}
  // ---- the family, awake. What it needs to know about her, and how she comes to be stroked by somebody else
  const folkFree=()=>!film&&shoeT<0&&!plot&&now!=='slap'&&petting<=0&&!posing&&!absent&&!pet.asleep&&!grip&&!(gem&&!gem.lie)&&sulk<=0&&C.y<.05&&now!=='tray'&&!busy&&!pet.cross&&time>told;
  const folk=makeFolk({R,g,dress,lady,her,C,nav,room,puff,cat,hour:()=>hour,away:()=>absent,asleep:()=>pet.asleep,toCouch:()=>now==='sofa',busy:()=>C.y>.6&&Math.hypot(C.x-LAP[0],C.z-LAP[2])<.6,talk:t=>api.onTalk?.(t),spot:()=>room().roomy(-.3,-3.6,1),
    free:()=>folkFree()&&!guest.duet&&!pet.ill,
    shoo(P){if(!this.free())return false;const a=Math.atan2(C.x-P.x,C.z-P.z)+(Math.random()<.5?1:-1),q=room().roomy(clamp(C.x+Math.sin(a)*1.7,-2.8,2.4),clamp(C.z+Math.cos(a)*1.7,-7,-.2));act(function*(){S.brrt();yield*walk(q.x,q.z,1);yield*wait(1.6,'sit',{mood:'shock'});});return true;},
    invite(s){act(function*(){now='petme';yield*walk(s.x,s.z,0,Math.PI,1);S.meow();folk.arrive();let n=0;const heart=dt=>{purrTill=time+.5;if((n-=dt)<0){n=1.1;drift(C.x,C.y+1.15,C.z+.3);}},nice=t=>wait(t,undefined,undefined,(q,dt)=>{heart(dt);set('sit',{eyes:.92,tilt:.28*Math.sin(time*1.6),nod:.14,yaw:.18*Math.sin(time*1.1)});});
      const side=folk.P.x>C.x?1:-1;yield*nice(rnd(6,8));yield*over(-side,1);yield*squirm(-side,()=>{heart(1/30);return n<-900;},rnd(6,8));yield*over(-side,0);yield*nice(3);folk.leave();yield*wait(1.6,'sit',{eyes:.4});});},
    parted(){},nudge(P){for(const q of[wool,paper])if(q.g.visible&&Math.hypot(q.p.x-P.x,q.p.z-P.z)<.42&&Math.hypot(q.v.x,q.v.z)<1){q.hit(Math.atan2(P.x-q.p.x,P.z-q.p.z),rnd(2.2,3.4));}}});
  // ---- a visitor
  const guest=makeGuest({C,nav,room,Q,SIZE,STRIDE,parent:g,actor,eye:hue('#ff8a00').clone().multiplyScalar(.75),make:()=>makeCat(8),hats:makeHats,shade:()=>shade(0,0,1.8*K,2.3*K,.034),act:f=>act(f),walk,turn,wait,doing:()=>now,name:v=>{now=v;},free:()=>folkFree()&&!pet.want&&folk.P.mode!=='kneel',heart:(x,y,z)=>drift(x,C.y+(y-C.y)/Q,z),gift:(x,z)=>api.onGuestGift?.(x,z)});
  // ---- hide and seek. Between the rounds she waits on the rug; found, she jumps out and celebrates as if she had won
  const seek=makeSeek({Q,g,dress,C,set,AT,rel,has:q=>q==='couch'?folk.couch:has(q)});let jumped=0;
  function*seeking(){if(C.y>.05||Math.hypot(C.x,C.z+3.6)>2)Object.assign(C,{x:0,z:-3.6,y:0,h:Math.PI,roll:0});for(;;){if(seek.spot){const dt=yield;seek.step(time,dt);continue;}
      if(jumped){jumped=0;const[x,z]=api.popAt,q=room().roomy(x,z);yield*hop(q.x,0,q.z,.4);S.meow();yield*face(toCam());for(let i=0;i<4;i++)drift(C.x,C.y+1.1,C.z+.3);yield*wait(1.1,'sit',{mood:'wild',nod:.12});yield*DO.tail();continue;}
      yield*wait(1.4,'sit',{mood:'wild',nod:.1,yaw:.3*Math.sin(time*.9)});}}
  // ---- off to the vet, once he is in the box
  const carrier=makeCarrier({g,dress,SIZE,Q,C,set,wait,walk,hop,turn,face,room,toCam,puff,cat,has,tell:(k,v)=>api.onCrate?.(k,v)});
  const clinic=makeClinic({scene,dress,SIZE,C,set,wait,lady,cat,shadeOf:(w,d)=>{const b=new T.Mesh(catShade.geometry,catShade.material.clone());b.scale.set(w,1,d);b.renderOrder=1;return b;},tell:(k,v)=>api.onVet?.(k,v)}),collar=makeCone();collar.visible=false;cat.bones.head.add(collar);
  // home again: out of the box, a look at everybody, and an attempt to wash that ends at the cone
  function*comeHome(){now='cone';carrier.home();Object.assign(C,{x:carrier.X,y:.3*SIZE,z:carrier.Z,h:Math.PI-.45,roll:0});S.meow();const q=room().roomy(-.35,-3.2);yield*hop(q.x,0,q.z,.45);yield*wait(.5,'stand',{nod:.1});yield*face(toCam()+.5);yield*wait(1.6,'sit',{mood:'angry',yaw:.3});
    yield*wait(2.4,'sit',{},t=>{C.o={tilt:.35*Math.sin(t*9),nod:-.1,mood:'angry'};});S.bump();yield*wait(2.6,'flank',{side:1});yield*wait(1.4,'sit',{mood:'shock',nod:.2});S.sigh?.();puff(tmp.set(carrier.X,.4,carrier.Z),14,['#2a535a','#ece4d2','#8f8a86'],3);carrier.show(false);yield*DO.mope();}
  // ---- close up, sitting for the camera: waits, follows the food with her eyes, eats
  function*pose(){yield*walk(0,-3.6,0,Math.PI,1);for(;;)yield*wait(5,'sit');}
  const crumb=(k,n)=>puff(held.position,n,CR[k]||['#c98545','#a8683a'],1.7),CR={milk:['#fff','#dff0ff'],cuke:['#8fcf7a','#4d9a45'],cake:['#ffd9a0','#ff8fab','#fff'],salmon:['#ff8f6b','#ffd9c7'],shrimp:['#ff8a5c','#ffc2a0'],fish:['#6f8fc9','#e8f1ff']};
  function*eat(id,how){const o=held=food[id];eating=true;hand=null;o.visible=true;let t=0;const a=o.position.clone();
    if(how==='scare'){ // the one thing no cat can stand
      const f={x:C.x+.38,z:C.z+.62};while(t<.3){t+=yield;const u=ease(Math.min(1,t/.3));o.position.set(lerp(a.x,f.x,u),lerp(a.y,.16,u),lerp(a.z,f.z,u));}yield*wait(.75,'sit',{nod:-.35,yaw:.35});S.alarm();S.meow();t=0;const z0=C.z,far=clamp(C.z+6,0,1.5);while(t<.75){t+=yield;const u=Math.min(1,t/.75);C.y=1.15*4*u*(1-u);C.z=z0-far*u;C.h=Math.PI+Math.sin(u*9)*.25;set('air',{vy:1-2*u,mood:'shock'});}C.y=0;C.h=Math.PI;S.paw();yield*wait(1.7,'stand',{mood:'shock'});puff(o.position,16,CR.cuke,3);o.visible=false;held=null;eating=false;yield*pose();}
    const bites=id==='cake'?6:4;for(let i=0;i<bites;i++){let q=0;while(q<.34){q+=yield;const m=mouth(tmp);m.z+=(.16-.05*Math.sin(q*9))*K;m.y-=.05*K;o.position.lerp(m,.3);o.scale.setScalar(1.15*Q*(1-(i+Math.min(1,q/.34)*.5)/(bites+.6)));set('sit',{nod:-.12+.16*Math.sin(q*18),eyes:.25});}S.munch();crumb(id,4);if(i<bites-1){let w=0;while(w<.14)w+=yield;}namnam();}
    o.visible=false;o.scale.setScalar(1.15*Q);held=null;eating=false;for(let i=0;i<(how==='bored'?1:id==='cake'||how==='stuffed'?11:4);i++)drift(C.x,C.y+1.2,C.z+.25);if(id==='cake')puff(tmp.clone(),40,['#f2b83a','#b5362a','#e6d8b4','#8fa7a0'],6);S.near();
    yield*wait(1.3,'bat',{beat:5,reach:.2,nod:-.28,yaw:-.25,eyes:.8});yield*pose();}
  const mouth=v=>cat.bones.head.localToWorld(v.set(0,.04,-.5));
  // ---- the red dot
  function*chase(){let calm=0;for(;;){if(!laser||laserOff>2.5){const dt=yield;calm+=dt;set('sit',{mood:'wild',yaw:.4*Math.sin(time*1.4)});continue;}calm=0;const d=Math.hypot(laser.x-C.x,laser.z-C.z);
      if(d<1.25*Q){yield*turn(Math.atan2(-(laser.x-C.x),-(laser.z-C.z)),.3,9);yield*wait(.16,'eat',{nod:.1,mood:'wild'});const x=laser.x,z=laser.z,k=Math.max(0,1-.55*Q/Math.max(.01,Math.hypot(x-C.x,z-C.z)));let j=k;{const n=room();while(j>0&&n.hit(C.x+(x-C.x)*j,C.z+(z-C.z)*j,C.h)>.03)j-=.1;j=Math.max(0,j);}yield*hop(C.x+(x-C.x)*j,0,C.z+(z-C.z)*j,.3);const hit=laser&&laserOff<.3&&Math.hypot(laser.x-x,laser.z-z)<.5;if(hit){S.pat();S.pick(3+Math.random()*4|0);puff(new T.Vector3(x,.1,z),7,['#c2392c','#f2b83a'],2.4);api.onCatch?.();}yield*wait(.42,'bat',{beat:14,nod:-.45,mood:'wild'});}
      else{const lx=laser.x,lz=laser.z,x0=C.x,z0=C.z,go=walk(lx,lz,1);let i=0,done=false;while(i++<60&&laser&&Math.hypot(laser.x-lx,laser.z-lz)<.35&&Math.hypot(lx-C.x,lz-C.z)>1.15*Q){const dt=yield;if(go.next(dt).done){done=true;break;}C.o.mood='wild';}
        if(done&&Math.hypot(C.x-x0,C.z-z0)<.2){yield*turn(Math.atan2(-(lx-C.x),-(lz-C.z)),.3);yield*wait(.35,'bat',{beat:12,nod:-.3,mood:'wild'});}else if(i<2)yield;}}}
  // ---- the feather on a string: the real thing, hunted like anything else that flutters
  function*bird(){for(;;){if(!feather.on){yield*wait(.4,'sit',{mood:'wild',yaw:.3*Math.sin(time*1.3)});continue;}yield*hunt(feather);}}
  // while the furniture is on the move she sits on the rug and waits for it to be over
  function*bide(){yield*walk(0,-3.6,0,Math.PI,1);for(;;)yield*wait(3,'loaf',{eyes:.4+.3*Math.sin(time*.6),yaw:.5*Math.sin(time*.4)});}
  // while her tray is being cleaned she sits next to it and makes sure it is done properly
  function*guard(){const[x,z]=AT.tray;yield*beside(...before('tray',2),x,z);for(;;)yield*wait(3,'sit',{nod:-.2+.05*Math.sin(time),yaw:.1*Math.sin(time*.7),mood:'wild'});}
  // enough is enough: a hiss, and then her back
  const limit=()=>pet.cross?1.5:10;
  function*hiss(quiet){hissing=1;petting=0;petT=0;back0();yield*down();{const t=C.x>0?1:-1;yield*face(toCam()+.75*t);C.side=t;}S.hiss();if(!quiet)api.onHiss?.(pet.cross);puff(tmp.set(C.x,C.y+.9*Q,C.z),8,['#8f8a86','#a39d98'],2.6);yield*wait(1.25,'arch',{},q=>{C.o={hiss:Math.min(1,q*7)*Math.min(1,(1.25-q)*6),mood:'angry',lash:1,nod:.12,yaw:-.62*C.side};});
    hissing=0;sulk=8;{const q=room().roomy(clamp(C.x+(C.x>0?-.6:.6),-1.6,1.6),clamp(C.z-1.1,-5.2,-3.6));yield*walk(q.x,q.z,0,.25);}yield*wait(6,'sit',{},q=>{const l=q%3>2.1?1:0;C.o={mood:'angry',lash:1,yaw:l*.75,nod:-.02};});}
  const back0=()=>{love=0;};
  function*petted(){ // enjoys it more the longer it goes on, and ends up on her back
    const lying=C.pose==='sleep';if(!lying&&C.y<.05&&C.pose!=='sit'&&!posing)yield*face(toCam());let next=0,q0=0,back=0,tease=0;
    while(petting>0||purrV>.05){const dt=yield;if(!posing&&!lying&&petT>limit()){yield*hiss();return;}if(pet.cross&&!posing&&!lying){set('sit',{lash:1,mood:'angry',yaw:.3*Math.sin(time*9),nod:-.05});continue;}love=clamp(love+(petting>0?dt*.3:-dt*.2),0,1.3);if(petting>0&&(next-=dt)<0){next=.42-love*.16;drift(C.x,C.y+1.15,C.z+.22);}
      if(!combing&&!lying&&!posing&&C.y<.05&&q0<1.7&&q0>=0){ // it depends on where the hand is
        const s=zone,w=Math.sin(time*2.4);if(s==='tail'){tease+=dt;set('stand',{lash:1,mood:'angry',yaw:.7*Math.sin(time*3),nod:-.1});if(tease>1.7){tease=0;yield*hiss();return;}continue;}tease=0;q0+=dt;
        if(s==='chin'){q0=Math.min(q0,1);set('sit',{eyes:.96,nod:.42+.04*w,tilt:.22*w});}else if(s==='back')set('stretch',{k:.42+.08*w,eyes:.85,nod:.2});else set('sit',{eyes:.9,nod:.02+.08*w,tilt:.36*w,yaw:.12*w});continue;}
      if(combing>0)set('sit',{eyes:.92,tilt:.3*Math.sin(time*1.6),nod:.2,yaw:.25*Math.sin(time*1.1)});
      else if(!lying&&!posing&&C.y<.05&&(q0+=dt)>1.7){ // a little stroking is all it takes
        const right=C.x>-.2,s=right?1:-1,{x:cx,z:cz}=room().roomy(clamp(C.x,-.6,.4),clamp(C.z,-4.4,-3.2),1.35*Q);S.meow();if(Math.hypot(cx-C.x,cz-C.z)>.25)yield*walk(cx,cz,0,undefined,1); // out on the rug, where nothing is in the way
        yield*face(right?2.6:-2.6);yield*over(s,1);
        yield*squirm(s,()=>{love=clamp(love+(petting>0?.01:-.004),0,1.3);if(petting>0&&Math.random()<.05)drift(C.x,C.y+.9,C.z+.22);back=petting>0?0:back+1/60;return back>1.5||petT>limit();});yield*over(s,0);if(petT>limit()){yield*hiss();return;}yield*wait(.7,'stand',{eyes:.3});yield*face(toCam());q0=-9;}
      else set(lying?'sleep':'sit',{eyes:.92,tilt:.28*Math.sin(time*1.6),nod:.16,yaw:.2*Math.sin(time*1.1)});}
    yield*wait(1.2,lying?'sleep':'sit');}

  // ---- a smack with the slipper. It stings his pride and nothing else: up he goes, a hiss, and then his back
  const slapped=function*(why){set('sit',{mood:'shock',nod:.3});while(shoeT>=0&&shoeT<.56){yield;C.o={mood:'shock',nod:.34,tilt:.1*Math.sin(time*20)};}
    api.onSlap?.(why);const y=C.y,x=C.x,z=C.z,h=C.h;let t=0;while(t<.36){t+=yield;const u=Math.min(1,t/.36);C.y=y+.42*4*u*(1-u);if(y<.05){const n=room(),a=x-Math.sin(h)*.5*u,b=z-Math.cos(h)*.5*u;if(n.hit(a,b,h)<.05){C.x=a;C.z=b;}}set('air',{vy:1-2*u,mood:'shock'});}C.y=y;S.paw();if(y>.05)yield*down();
    if(why){yield*wait(.5,'stand',{mood:'shock'});const q=room().roomy(clamp(C.x-1.2,-2,2),clamp(C.z+1,-5,-2.4));yield*walk(q.x,q.z,1);yield*face(toCam());yield*wait(3,'wash',{side:1,face:0,eyes:.5});return;} // caught in the act: he knows it himself
    const s=C.x>0?-1:1,q=room().roomy(clamp(C.x+s*1.9,-2.2,2),clamp(C.z-1.3,-5.6,-2.6));yield*walk(q.x,q.z,1);yield*hiss(1);};
  function shoeStep(dt){shoeShade.visible=shoeT<0;const[rx,rz,rh]=AT.shoe,p=shoeG.position;if(shoeT<0){const j=plot?Math.abs(Math.sin(time*5)):0;p.set(rx,.02+.28*j,rz);shoeG.rotation.set(-.35*j,rh,0);return;} /* it wants to be picked up when he is up to something */const was=shoeT;shoeT+=dt;const t=shoeT,K0=.34,K1=.5,K2=.56,K3=1.25;
    if(t<K2)hit0.set(C.x+Math.sin(C.h)*.18,C.y+.62*Q,C.z+Math.cos(C.h)*.18); // his behind
    shoeG.scale.setScalar(1*(1+.6*Math.sin(Math.PI*clamp(t<K2?t/K2*.5:.5+(t-K2)/(K3-K2)*.5,0,1)))); // larger than life on its way
    const up=tmp.set(hit0.x+.3,hit0.y+1.15,hit0.z+.55);
    if(t<K0){const u=ease(t/K0);p.set(lerp(rx,up.x,u),lerp(.02,up.y,u)+.35*Math.sin(u*Math.PI),lerp(rz,up.z,u));shoeG.rotation.set(-1.9*u,rh*(1-u),0);}
    else if(t<K1){const u=(t-K0)/(K1-K0);p.set(up.x+.06*u,up.y+.22*u,up.z+.12*u);shoeG.rotation.set(-1.9-.5*u,0,0);}
    else if(t<K2){const u=(t-K1)/(K2-K1);p.lerpVectors(up,hit0,u*u);p.y+=.1;shoeG.rotation.set(-2.4+2.5*u,0,0);}
    else{if(was<K2){S.slap();puff(hit0.clone(),14,['#8f8a86','#a39d98','#f3ead6'],2.6);}const u=ease(clamp((t-K2)/(K3-K2),0,1));p.set(lerp(hit0.x,rx,u),lerp(hit0.y+.1,.02,u)+.9*Math.sin(u*Math.PI),lerp(hit0.z,rz,u));shoeG.rotation.set(.1+(Math.PI*2-.1)*u,rh*u,0);if(t>=K3){shoeT=-1;S.pat();}}}
  // ---- the room by itself
  // hide and seek: height, distance, what is looked at, lens, how far the picture is shifted down instead of tilting the camera
  const VIEW={true:[5.2,11.5,3.9,28,.245],false:[4.2,9.5,2.6,25,.04]};
  // Otherwise the whole room at once, always from the same place, as somebody sees it who stands in the door: at the height of the
  // eyes and almost level, everybody in the picture, the camera follows nobody. The walls decide how wide the lens is; what is left
  // between the head and the bar (area: where the head ends and the bar begins, as parts of the height) goes to ceiling and floor
  // On a tall screen that would make everybody small, so the picture is shown closer from the start (snug: how much, and how far
  // down its middle lies, in heights of the screen): a little less than the back wall fills the width, more of the sofa than
  // of the stove, because that is where people sit. A finger on the floor looks to the sides
  let fit=null,fitKey='';const snug={k:1,x:0,y:0},FAR=13,LY=1.9,LZ=-4.6,NEAR=-.4,TILT=6*Math.PI/180,SIDE=3.6,FILL=3.35,EAST=.5,OVER=.5;
  function whole(a){const[A,B]=api.area,key=[a,A,B].map(v=>v.toFixed(3)).join();if(key===fitKey)return fit;fitKey=key;
    const c=Math.cos(TILT),s=Math.sin(TILT),v=(y,z)=>((y-LY)*c-(z-LZ)*s)/(FAR-(y-LY)*s-(z-LZ)*c),top=v(TOP+.05,-D),low=v(0,NEAR),k=Math.max(SIDE/a/(FAR-(-2.4-LZ)*c),(top-low)/(2*(B-A-.02))),tall=(top-low)/(2*k),at=A+(B-A-tall)*OVER;
    snug.k=clamp(Math.min(k*a*(FAR+(D+LZ)*c)/FILL,(B-A-.01)/tall),1,2);snug.x=EAST/(2*k*a*(FAR+(D+LZ)*c))*clamp((snug.k-1)*4,0,1);snug.y=at-.5-(A+(B-A-tall*snug.k)*OVER-.5)/snug.k;
    return fit=[[0,LY+FAR*s,LZ+FAR*c],[0,LY,LZ],2*Math.atan(k)*180/Math.PI,(1-top/k)/2-at];}
  let time=0,snore=1.5,sleepy=true;const cam={x:0},cp=new T.Vector3(0,5,8),cl=new T.Vector3(0,.9,-4.5);let jump=true,pan=0,shot=null,shift=0;
  let lens=.3;function life(dt){room();shoeStep(dt);glass.step(time,{wx,dark:halo>.7?1:0,boom:deco.kind==='lights'&&halo>.7});deco.step(time,Object.values(folk.cast).map(a=>a.m).filter(Boolean));tray.step(time);telly.step(time);carrier.step(time,dt);if(posing==='vet')clinic.step(time,dt);{const k=posing==='vet'?clinic.cone:coned?1:0;collar.visible=k>.02;if(k){collar.scale.setScalar(.6+.4*k);collar.position.z=-1.1*(1-k);}}if(wakeTill&&time>wakeTill){wakeTill=0;sleepy=true;}if(mend&&time>mend)vase1();if(carried){const m=mouth(tmp);carried.p.copy(m);carried.p.y-=.02;carried.v?.set(0,0,0);}if(gem){gem.g.position.copy(gem.p);if(gem.lie){gem.g.rotation.y+=dt*.9;gem.g.position.y=.08+.03*Math.sin(time*3);}GLOW.visible=!!gem.lie;GLOW.position.set(gem.p.x,.05,gem.p.z);GLOW.scale.setScalar(1.05+.1*Math.sin(time*4));}
    if(Math.abs(C.roll)>.05||petting>0){const far=(p,q)=>{const dx=p.x-C.x,dz=p.z-C.z,d=Math.hypot(dx,dz)||1;if(d<q){const x=p.x+(dx/d||1)*2.4*dt,z=p.z+dz/d*2.4*dt,k=p===br?.8*Q:.25;if(nav.gap(x,z,1)>=k||nav.gap(x,z,1)>nav.gap(p.x,p.z,1)){p.x=x;p.z=z;}}};far(br,2.1*Q);far(ball.position,1.9*Q);} // room to roll
    // yarn ball
    if(grip?.q!==wool){const p=ball.position;p.y=Math.max(RY,p.y-4*dt);p.addScaledVector(bv,dt);bv.multiplyScalar(1-1.5*dt);if(C.y<.05&&(C.pose==='walk'||C.pose==='run')){const dx=p.x-C.x+Math.sin(C.h)*.25,dz=p.z-C.z+Math.cos(C.h)*.25,d=Math.hypot(dx,dz)||1;if(d<.95*Q&&bv.length()<1.1)bv.x+=dx/d*9*dt,bv.z+=dz/d*9*dt;} // nudged along by her nose
      {const g=nav.gap(p.x,p.z,1);if(g<.5){const e=.06,gx=nav.gap(p.x+e*2,p.z,1)-nav.gap(p.x-e*2,p.z,1),gz=nav.gap(p.x,p.z+e*2,1)-nav.gap(p.x,p.z-e*2,1),l=Math.hypot(gx,gz);if(l>.01){const nx=gx/l,nz=gz/l,v=bv.x*nx+bv.z*nz;if(g<.24){p.x+=nx*(.24-g);p.z+=nz*(.24-g);if(v<0){bv.x-=1.6*v*nx;bv.z-=1.6*v*nz;}}else bv.x+=nx*dt*1.2,bv.z+=nz*dt*1.2;}}if(p.z>FRONT){p.z=FRONT;bv.z=-Math.abs(bv.z)*.6;}}ball.rotation.x+=bv.z*dt/RY;ball.rotation.z-=bv.x*dt/RY;}ballShade.visible=ball.visible;ballShade.position.set(ball.position.x,.03,ball.position.z);
    // moth and paper
    {const vv=Math.hypot(C.x-(C.lx??C.x),C.z-(C.lz??C.z))/Math.max(dt,1e-3);C.lx=C.x;C.lz=C.z;C.v=lerp(C.v||0,vv,damp(12,dt));feather.step(dt,time);moth.step(dt,time,C,(x,z)=>nav.gap(x,z)>.32);if(!carried&&grip?.q!==paper)paper.step(dt,nav);else paper.g.position.copy(paper.p);if(C.y<.05&&(C.pose==='walk'||C.pose==='run')&&paper.still&&Math.hypot(paper.p.x-C.x,paper.p.z-C.z)<.32)paper.hit(C.h+rnd(-.8,.8),rnd(.9,1.8));paperShade.visible=paper.g.visible;paperShade.position.set(paper.p.x,.03,paper.p.z);}
    // the robot wanders, and turns when it comes near anything
    if(bot.visible){br.t-=dt;if(busy!=='ride'&&br.t<0){br.v=br.v?0:.55;br.t=br.v?rnd(4,9):rnd(3,7);}const ride=busy==='ride',nx=br.x-Math.sin(br.h)*br.v*dt,nz=br.z-Math.cos(br.h)*br.v*dt,need=ride?1.0*Q:.85*Q,g0=nav.gap(br.x,br.z,1),g1=nav.gap(nx,nz,1),c0=Math.hypot(br.x-C.x,br.z-C.z),c1=Math.hypot(nx-C.x,nz-C.z),far=ride||c1>2.1*Q||c1>c0;
      if(nav.gap(nx-Math.sin(br.h)*.3,nz-Math.cos(br.h)*.3,1)<need||nz>.2||!far)br.h+=dt*2.2;if((g1>=need||g1>g0)&&(nz<=.3||nz<br.z)&&far){br.x=nx;br.z=nz;}bot.position.set(br.x,0,br.z);bot.rotation.y=br.h;}botShade.visible=bot.visible;botShade.position.set(br.x,.031,br.z);
    if(own.fire.visible){flames.forEach((f,i)=>{f.scale.set(.6*(1+.2*Math.sin(time*9+i*2)),.55*(1+.35*Math.sin(time*11+i*1.7)+.15*Math.sin(time*23+i)),.1);f.rotation.z=.12*Math.sin(time*7+i);});const k=.3+.05*Math.sin(time*8)+.04*Math.sin(time*19);glow.material.opacity=k;spill.material.opacity=k*.8;}
    if(own.tank.visible)fish.forEach((f,i)=>{const a=time*(.5+i*.13)+i*2.1;f.position.x=Math.sin(a)*.82;f.position.y=1.6+i*.19+Math.sin(time*1.4+i)*.05;f.rotation.y=Math.cos(a)>0?0:Math.PI;f.children[0].rotation.y=Math.sin(time*9+i)*.12;});
    if(gift.visible){gift.scale.setScalar(.66*(1+.05*Math.sin(time*5)));gift.rotation.y=.3+.12*Math.sin(time*2.5);}
    for(const f of fl)if(f.l>0){f.l-=dt*(f.z?.42:.75);f.q.position.y+=dt*(f.z?.6:.9);f.q.position.x+=dt*(f.v+Math.sin(time*3+f.v*9)*.3);f.q.scale.setScalar(Math.min(f.s,cp.distanceTo(f.q.position)*lens*.13)*(f.z?1.4-f.l*.7:Math.min(1,(1-f.l)*6))*Math.min(1,f.l*3));if(f.l<=0)f.q.visible=false;}
    for(const q of words)if(q.l>0){q.l-=dt*1.25;q.position.y+=dt*.75;q.position.x+=q.v*dt;const k=.3*Math.min(1,(1-q.l)*9);q.scale.set(k*2.4,k,1);q.material.opacity=Math.min(1,q.l*3);if(q.l<=0)q.visible=false;}
    if(sleepy&&folk.asleep&&(snore-=dt)<0){snore=3.2;S.snore();drift(SEAT.x-.35,2.75,SEAT.z+.5,1,.45);}
  }
  // ---- the opening scene: a push, another push, and off it goes
  let film=null,posing='',coned=false,hurt=false;
  function*mischief(end){
    sleepy=true;vase0();Object.assign(C,{x:.52,y:TT,z:-6.62,h:-1.85,roll:0});set('sit');shot={p:[-.2,1.9,-3.2],l:[1.0,.98,-6.7],f:36};jump=true;
    yield*wait(.55,'sit',{yaw:-.1});
    for(let i=0;i<3;i++){set('bat',{beat:12,nod:-.05});let t=0;const x=vase.position.x,z=vase.position.z;S.slide1();while(t<.26){t+=yield;const u=ease(Math.min(1,t/.26));vase.position.x=x+.13*u;vase.position.z=z+.045*u;vase.rotation.z=-.16*Math.sin(u*Math.PI);}yield*wait(i===1?.42:.2,'sit',{yaw:i===1?1.25:0,nod:i===1?.1:-.1});} // a look at the camera before the last one
    let t=0;while(t<.44){t+=yield;const u=t/.44;vase.position.x+=.018;vase.position.y=TT-TT*u*u;vase.rotation.z=-2.2*u;C.o={nod:-.35,yaw:-.1};}
    vase.visible=false;S.crash();puff(new T.Vector3(vase.position.x,.3,vase.position.z),26,['#e6e1d4','#2f5a86','#b5362a','#e6e1d4'],4.2);
    yield*wait(.38,'sit',{mood:'shock'});sleepy=false;S.shout();shot={p:[.1,2.2,-2.2],l:[SEAT.x-.1,1.8,-6.5],f:44,s:1};jump=true;yield*wait(.85,'sit',{mood:'shock'});
    shot={p:[-1.5,1.2,-2.6],l:[.5,.7,-6],f:46};jump=true;C.h=Math.PI-.7;yield*hop(-.4,0,-4.8,.3);S.meow();let q=0;while(q<.55){const dt=yield;q+=dt;C.h=lerp(C.h,Math.PI-.25,.2);C.x-=Math.sin(C.h)*7*dt;C.z-=Math.cos(C.h)*7*dt;C.ph+=7*dt/3.3;set('run',{duty:.17,speed:1,mood:'shock'});}
    end();}
  const putDown=()=>{if(eating)return;if(held){held.visible=false;held.placed=0;}held=hand=null;};
  const api={g,C,GOODS,DO,act,nav,br,get film(){return film;},tray,vase,feather,wool,school,get petting(){return petting>0;},get hissing(){return !!hissing;},get sleepy(){return sleepy;},ball,bot,gift,moth,paper,get doing(){return now;},
    show(on){g.visible=on;if(on){vase0();sleepy=true;love=0;C.roll=0;C.y=0;jump=true;pan=0;shot=null;film=null;posing='';hissing=sulk=petT=0;putDown();dot.visible=comb.visible=false;if(!run)Object.assign(C,{x:0,z:-3,h:Math.PI});run=null;folk.reset(1);}else{purr(0);purrV=0;film=null;shot=null;folk.rush();}},
    stock(fn,bad=broken){has=fn;broken=bad;for(const k in own)own[k].visible=fn(k);heap();},heap(){return FRAIL.filter(k=>heaps[k]?.visible).map(k=>[k,AT[k]]);},
    try(k){for(const q in own)own[q].visible=has(q)||q===k;heap();focus=k;},
    leave(){focus=null;api.stock(has);},
    arrive(k){told=time+20;act(DO[k]?k:'sit');const[x,z]=AT[k];puff(new T.Vector3(x,1,z),30,['#f2b83a','#b5362a','#e6d8b4','#8fa7a0'],5);S.buy();},
    pet(where){zone=where||zone;if(film||hissing||absent||plot)return;if(tempting){tempting=2;return;}if(now==='tray')return;drop();if(sulk>0&&!posing){sulk=0;run=hiss();return;}if(petting<=0&&purrV<.05){if(busy==='ride'){busy='';br.v=0;}now='';run=petted();}petting=.4;},
    // she has found something: g is what it looks like. taken: the player has picked it up
    offer(id){if(gem)g.remove(gem.g);const o=dress(makeFind(id));o.scale.setScalar(.78);g.add(o);gem={id,g:o,p:new T.Vector3(-.2,-1,-8),lie:0};act('bring');},
    carrier,clinic,set cone(v){coned=v;},seek,popAt:[0,-3.6],hide(level,where){drop();run=null;petting=0;const k=seek.hide(level,where);run=seeking();return k;},find(){if(!seek.spot)return;this.popAt=seek.front();puff(tmp.set(C.x,C.y+.7,C.z+.3),20,['#f2b83a','#e6d8b4','#8fa7a0'],4);seek.out();C.y=Math.max(.05,C.y);jumped=1;run=seeking();},
    // a day that is not like the others: how the room is dressed, what is said
    feast(f){deco.show(f?.deco||'');folk.extra=f?.say;},
    // a photograph in the frame on the wall; none: the one that has always hung there
    frame(img){if(!img){if(own1)own1.visible=false;F.photo.traverse(q=>{if(q.userData.k==='art')q.visible=true;});return;}if(!own1){own1=new T.Mesh(new T.PlaneGeometry(1.7,1.7),lit({MAP:new T.Texture(),VLIT:1,vc:0,amb:1.5}));own1.position.set(0,3.75,.082);F.photo.add(own1);}
      const c=document.createElement('canvas');c.width=c.height=512;c.getContext('2d').drawImage(img,0,0,512,512);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;own1.material.uniforms.uMap.value?.dispose?.();own1.material.uniforms.uMap.value=t;own1.visible=true;F.photo.traverse(q=>{if(q.userData.k==='art')q.visible=false;});},
    // a visitor comes in, and what he lays down on the floor
    guest,visit(o){guest.come(o,time);},gemAt(id,x,z){if(gem)g.remove(gem.g);const o=dress(makeFind(id));o.scale.setScalar(.78);g.add(o);gem={id,g:o,p:new T.Vector3(x,.04,z),lie:1};},
    // somebody of the family: a tap on them, on the glass that was brought for you
    folk,headOf:v=>folk.head(v),poke:id=>!film&&sleepy&&folk.poke(id),drink:()=>folk.drink(),
    get gem(){return gem;},taken(){if(!gem)return'';const id=gem.id;puff(gem.g.position,22,['#f2b83a','#fff2b0','#e6d8b4'],3);g.remove(gem.g);gem.lie=0;gem=null;GLOW.visible=false;return id;},
    greet(){if(film||absent||pet.asleep)return false;const b=has('bed')?[AT.bed[0],.18*Q,AT.bed[1]]:[.4,0,-5.4];Object.assign(C,{x:b[0],y:b[1],z:b[2],h:Math.PI-.7,roll:0,pose:'sleep'});act('greet');return true;},
    // ---- moving the furniture. A place is good when nothing else stands there and she can still get to it
    where:()=>Object.fromEntries(Object.keys(MOVES).filter(k=>AT[k].some((v,i)=>Math.abs(v-AT0[k][i])>.01)).map(k=>[k,AT[k].map(v=>Math.round(v*100)/100)])),
    settle(at){for(const k in MOVES)AT[k]=Array.isArray(at?.[k])&&at[k].length===3&&at[k].every(Number.isFinite)?[...at[k]]:[...AT0[k]];for(const k in MOVES)stand(k);for(const k in MOVES)if(at?.[k]&&shown(k)&&!fits2(k)){AT[k]=[...AT0[k]];stand(k);}},
    grabAt(x,z){let best='',bd=1e9;for(const k in MOVES){const o=thing(k);if(!o||!shown(k))continue;const[a,b,r]=AT[k],c=Math.cos(r),s=Math.sin(r),u=(x-a)*c-(z-b)*s,v=(x-a)*s+(z-b)*c,M=MOVES[k],d=Math.max(Math.abs(u)-M.w,Math.abs(v)-M.d);if(d<.3&&d<bd){bd=d;best=k;}}return best;},
    lug(k,x,z,r){const M=MOVES[k];let h=r??AT[k][2];if(M.wall){const L=[[x+W,1.57],[W-x,-1.57],[z+D,0]].sort((a,b)=>a[0]-b[0])[0][1];h=L;if(L===0)z=-D+M.d+.03;else x=(L>0?-1:1)*(W-M.d-.03);}
      const c=Math.abs(Math.cos(h)),s=Math.abs(Math.sin(h)),a=M.w*c+M.d*s,b=M.w*s+M.d*c;AT[k]=[clamp(x,-W+a+.04,W-a-.04),clamp(z,-D+b+.04,1-b),h];stand(k,1);return fits2(k);},
    get movable(){return Object.keys(MOVES).filter(shown);},spot:k=>AT[k],turns:k=>!!MOVES[k].turn,set:k=>stand(k),back(k,was){AT[k]=[...was];stand(k);},
    paint(o){dressRoom(m,o);F.rug.visible=o.rug!=='none';if(o.rug&&o.rug!=='none')F.rug.traverse(q=>{if(q.userData.k==='kilim'){q.material=q.material===mats.kilim?mats.kilim.clone():q.material;q.material.uniforms.uMap={value:rugOf(o.rug)};}});},
    // the slipper: false if this is not the moment for it
    shoe:AT.shoe,get vaseUp(){return vase.visible&&vase.home;},slap(){if(film||absent||posing||pet.asleep||shoeT>=0||grip||hissing||guest.duet)return false;const why=plot?'wreck':tempting||now==='vase'&&vase.home===false||wakeTill?'vase':time<guilty?'late':'';innocent();guilty=-9;if(tempting){tempting=0;}petting=petT=0;drop();if(busy==='ride'){busy='';br.v=0;}if(vase.home&&vase.rotation.z)vase.rotation.z=0;folk.leave();moth.go();shoeT=0;S.whoosh();now='slap';run=slapped(why);return true;},
    area:[.13,.86],
    // ---- things you can pick up and throw
    toy(q){return q==='yarn'?wool:paper;},
    lift(q){q=api.toy(q);grip={q};q.v.set(0,0,0);if(!pet.asleep&&!absent&&C.y<.6)act(function*(){yield*face(bearing(q));while(grip){yield;set('sit',eye(q));}});},
    drag(x,y,z){if(!grip)return;const p=grip.q.p;p.set(clamp(x,-3.6,3.6),clamp(y,.15,3),clamp(z,-7.8,-1.3));grip.q.g.position.copy(p);},
    toss(x,y,z){if(!grip)return;const q=grip.q;grip=null;q.v.set(clamp(x,-7,7),clamp(y,0,5),clamp(z,-7,7));if(pet.asleep||absent)return;act(function*(){yield*watch(q,.25);yield*hunt(q);if(q===paper&&Math.random()<.6)yield*DO.fetch();});},
    get holding(){return grip;},
    // which part of her is under the finger
    zone(cam,nx,ny){let best='head',bd=9;const at=(n,b,x,y,z,w=1)=>{cat.bones[b].localToWorld(tmp.set(x,y,z)).project(cam);const d=Math.hypot((tmp.x-nx)*cam.aspect,tmp.y-ny)*w;if(d<bd){bd=d;best=n;}};at('head','head',0,.42,-.15);at('chin','head',0,-.12,-.3);at('back','hips',0,.3,-.1);at('back','hips',0,.25,.15);at(Math.abs(C.roll)>.4?'belly':'back','chest',0,Math.abs(C.roll)>.4?-.15:.2,.15);at('tail','t3',0,0,0,1.15);at('tail','t5',0,0,0,1.15);return best;},
    // the scoop follows the finger; what it meets goes over the rim into the bag
    scoop(x,z){if(x===undefined){tray.rest();return;}const[a,b,r]=AT.tray,c=Math.cos(r),n=Math.sin(r),u=clamp(((x-a)*c-(z-b)*n)/Q,-.62,.62),v=clamp(((x-a)*n+(z-b)*c)/Q,-.4,.4),s=tray.scoop;x=a+(u*c+v*n)*Q;z=b+(v*c-u*n)*Q;s.position.set(u,.24,v);s.rotation.set(-.25,0,0);if(Math.random()<.25)puff(tmp.set(x,.16,z),1,['#cdbf9f'],.6);const o=tray.take(u,v);if(o){puff(tmp.set(x,.26,z),7,['#a08a62','#cdbf9f','#8f7a55'],2.6);api.onScoop?.();}},
    // is something going on that needs every picture there is? Sitting, sleeping, washing do not
    get lively(){return !!film||FAST.has(C.pose)&&!absent||petting>0||!!grip||!!hand||eating||shoeT>=0||hissing||moth.on||feather.on||carrier.on||posing==='vet'||guest.here||folk.mover?.P.mode==='walk'||Math.hypot(bv.x,bv.z)>.25||Math.hypot(paper.v.x,paper.v.z)>.25||fl.some(f=>f.l>0&&!f.z)||words.some(q=>q.l>0);},
    snug,get plot(){return plot;},get guilty(){return time<guilty;},call(x,z){if(film||petting>0||absent||plot)return;told=time+4;act(function*(){const q=room().roomy(clamp(x,-3.2,3.2),clamp(z,-8,.3),1.05*Q);yield*walk(q.x,q.z,Math.hypot(q.x-C.x,q.z-C.z)>1.8,undefined,1);yield*face(toCam());yield*wait(4,'sit');});},
    spots(){const l=[['eat',{x:AT.bowl[0],z:AT.bowl[1]},.12],['tray',{x:AT.tray[0],z:AT.tray[1]},.2],['look',{x:1.9,z:-8.9},3.4]];for(const k in own)if(own[k].visible&&DO[k])l.push([k,own[k].position,{tree:2,tower:1,tank:1.7,fire:1,post:.65,nip:.4}[k]||.2]);if(has('bed'))l.push(['nap',own.bed.position,.2]);if(folk.couch)l.push(['sofa',{x:COUCH[0],z:COUCH[2]},COUCH[1]+.1]);return l;},telly,TV,
    quiet(){think.visible=false;},
    // for the photograph he turns round and poses, wherever he was going; a moment later he goes on as if nothing had happened
    portrait(){if(absent||C.y>.05||C.roll||pet.asleep||guest.duet||seek.spot||film)return false;const[p,o]=[['sit',{tilt:.3,nod:.1}],['sit',{tilt:-.22,nod:.06,yaw:.15}],['loaf',{eyes:.25,nod:.08}],['sit',{eyes:.55,nod:.12}],['wash',{side:1,face:0,eyes:.6}]][Math.random()*5|0];
      for(let i=0;i<16;i++)cat.pose(p,0,time+i*.1,{dt:.1,...o});holder.rotation.set(0,Math.PI+rnd(-.35,.35),0);holder.updateMatrixWorld(true);return true;},
    // moved out: the room goes on without her. Back again: in through the front, tail up
    set away(v){if(v===absent)return;absent=v;holder.visible=!v;if(!v){Object.assign(C,{x:.2,z:.2,y:0,h:0,roll:0});act(function*(){yield*walk(0,-3.4);yield*face(Math.PI);S.meow();yield*wait(3,'sit');});}},get away(){return absent;},set packed(v){bag.visible=v;},
    // ---- care
    set care(p){const was=pet.asleep;pet=p;if(p.asleep!==was&&!film&&!posing)act('rest');else if(p.ill&&!hurt&&!p.asleep&&!film&&!posing&&petting<=0&&!absent&&!guest.duet&&shoeT<0)act('ache');hurt=p.ill;dirt.forEach((o,i)=>o.visible=p.clean<72-i*7);},
    hold(id){if(eating)return false;putDown();held=food[id];held.visible=true;hand=new T.Vector3();return true;},
    move(cam,nx,ny){if(!hand)return;tmp.set(nx,ny,.5).unproject(cam).sub(cam.position);const k=(C.z+.95*Q-cam.position.z)/tmp.z;hand.copy(cam.position).addScaledVector(tmp,k);if(!held.placed){held.position.copy(hand);held.placed=1;}},
    near(){return hand&&hand.distanceTo(mouth(tmp))<.55*Q;},putDown,get eating(){return eating;},
    feed(id,how,cam){if(eating)return;if(!held){held=food[id];tmp.set(0,-1.1,.5).unproject(cam).sub(cam.position);held.position.copy(cam.position).addScaledVector(tmp,(C.z+1.2*Q-cam.position.z)/tmp.z);}held.placed=0;eating=true;run=eat(id,how);},
    comb(cam,nx,ny,on){comb.visible=!!on;if(!on)return;tmp.set(nx,ny,.5).unproject(cam).sub(cam.position);comb.position.copy(cam.position).addScaledVector(tmp,(C.z+.65*Q-cam.position.z)/tmp.z);combing=.3;},
    tuft(){puff(comb.position,2,['#8f8a86','#a39d98','#c4beb8'],1.8);},
    point(x,z){if(x===undefined){laserOff=Math.max(laserOff,.31);return;}laser={x:clamp(x,-3,3),z:clamp(z,-6.6,-1.5)};laserOff=0;},
    pan(d){pan=clamp(pan+d,-3.4,3.4);},
    play(end){folk.reset(0);film=mischief(()=>{film=null;end();});},
    // real shadows: one sheet for all that stands still, taken again when something is bought or the parcel is opened
    shadows(H,mine,hers,dt){const l=[F.chair,F.table,flat.tv,flat.plant,F.bowl,tray.g,...GOODS.filter(q=>q[0]!=='yarn'&&q[0]!=='robot'&&own[q[0]].visible).map(q=>own[q[0]])];if(gift.visible&&gift.position.x>-5)l.push(gift);if(bag.visible)l.push(bag);if(carrier.on)l.push(carrier.crate);const key=l.map(o=>o.id+':'+o.position.x.toFixed(2)+','+o.position.z.toFixed(2)+','+o.rotation.y.toFixed(1)).join();
      if(key!==sheetKey){sheetKey=key;const A=[0,-3.75,W,5.25];sheet=H.room(sheet,l,LAMPS,...A);if(!sheetM){sheetM=H.sheet(sheet,...A,.027);g.add(sheetM);sheetM.updateMatrixWorld();}}
      mine.w=1.15*K;mine.f=1.5*K;mine.l=2*K;mine.h=1.95*K;const u=mine.m.material.uniforms,bed=C.y>.05;u.uAt.value.set(C.x,C.z,1,0);if(bed)u.uCut.value.set(-.8,.8,-.8,.8);else u.uCut.value.set(-W-C.x,W-C.x,C.z-1.5,C.z+D);if(!absent&&!seek.spot&&C.y<.4)mine.draw(bed?C.y+.01:.004,LAMPS,.9,dt,C.h);else mine.hide();
      if(posing!=='vet'&&(!sleepy||folk.where==='room')){hers.h=2.9*lady.now.tall;hers.w=1.7;hers.l=hers.f=1.05;hers.m.material.uniforms.uCut.value.set(-99,99,-99,99);hers.draw(.004,LAMPS,.75,dt,her.rotation.y);}else hers.hide();},
    // what the parquet mirrors: everything but itself, the rug and what is painted on the floor
    reflect(mirror,scene,camera,w,h){const u=m.floor.uniforms;if(!seenSet){seenSet=1;for(const o of[walls[1],walls[2],F.chair,F.table,flat.tv,flat.plant,flat.radiator,telly.mesh,F.bowl,F.photo,vase,gift,bag,tray.g,...Object.values(own),lady.root,cat.group,g.children.find(q=>q===pane)])o?.traverse?.(q=>{if(q.isMesh&&!q.userData.dim&&q!==ball)q.layers.enable(SEEN);});}
      for(const i in folk.cast){const b=folk.cast[i].m;if(b&&!b.seen){b.seen=1;b.root.traverse(q=>{if(q.isMesh)q.layers.enable(SEEN);});}}u.uRoomK.value=w?.5:0;if(!w)return;mirror.draw(scene,camera,w,h);u.uRoom.value=mirror.rt.texture;u.uRoomM.value.copy(mirror.m);},
    get shift(){return shift;},get tvPic(){return telly.mesh.material.map;},get tv(){return telly.mesh.material.map.version;},get hour(){return hour;},get weather(){return wx;},daylight(){daylight(1);},get sheet(){return sheet;},plain(on){for(const b of plainShades)b.visible=on;if(sheetM)sheetM.visible=!on;if(!on)catShade.visible=herShade.visible=false;},
    skip(end){film=null;shot=null;jump=true;sleepy=true;folk.reset(1);vase0();run=null;C.y=0;Object.assign(C,{x:0,z:-3.4,h:Math.PI});end();},
    // t: seconds; view: '' room, 'cat' close to Muffin (wardrobe)
    draw(dt,now,camera,view){time=now;const port=camera.aspect<.8;life(dt);
      if(film)film.next(dt);else if(!absent){if(!run){run=posing==='crate'?carrier.run():posing==='vet'?clinic.run():posing==='seek'?seeking():posing==='laser'?chase():posing==='wand'?bird():posing==='sand'?guard():posing==='train'?school.run():posing==='move'||posing==='paint'?bide():posing?pose():next();if(C.y>.05&&!pet.asleep&&posing!=='seek'&&posing!=='crate'&&posing!=='vet')run=first(run);}if(run.next(dt).done)run=null;}
      if(!film&&(view||'')!==posing){if(eating){eating=false;if(held){held.visible=false;held.scale.setScalar(1.15*Q);}held=hand=null;}putDown();const was=posing;if(was==='vet'){clinic.show(false);g.visible=true;C.y=0;C.x=0;C.z=-3.4;}if(was==='crate'){carrier.show(false);C.y=0;const q=room().roomy(C.x,Math.min(-3.4,C.z));C.x=q.x;C.z=q.z;C.h=Math.PI;}posing=view||'';C.roll=0;if(posing==='vet'){clinic.show(true);g.visible=false;jump=true;}if(posing){busy='';if(posing!=='seek')seek.out();act(posing==='vet'?clinic.run:posing==='crate'?carrier.run:posing==='seek'?seeking:posing==='laser'?chase:posing==='wand'?bird:posing==='sand'?guard:posing==='train'?school.run:posing==='move'||posing==='paint'?bide:pose);}else{if(seek.spot){const[x,z]=seek.front(),q=room().roomy(x,z);Object.assign(C,{x:q.x,z:q.z,y:0,h:Math.PI});}seek.out();run=null;if(was==='vet'&&!pet.asleep){jump=true;act(comeHome);}}}
      guest.draw(dt,time,camera.position.distanceTo(tmp.set(guest.G.x,.4,guest.G.z))*Math.tan(camera.fov*Math.PI/360)<1.75);
      petting-=dt;combing-=dt;sulk-=dt;petT=petting>0?petT+dt:Math.max(0,petT-dt*.6);laserOff+=dt;{const near=!!view&&view!=='laser'&&view!=='seek'&&view!=='wand'&&view!=='sand'&&view!=='move'&&view!=='paint';if(near)drop();feather.show(view==='wand');ball.visible=!near&&!film&&has('yarn');paper.g.visible=!near&&!film;if(near||film||petting>0&&moth.on)moth.go();bot.visible=!near&&!film&&has('robot');gift.position.x=near?-9:GX;}dot.visible=view==='laser'&&!!laser&&laserOff<.4;if(laser)dot.position.set(laser.x+rnd(-.01,.01),.05,laser.z);if(view!=='comb')comb.visible=false;else comb.rotation.z=Math.sin(time*2)*.05;
      if(hand&&held&&!eating){held.position.lerp(hand,damp(24,dt));held.rotation.y=Math.sin(time*2)*.4;if(C.pose==='sit'){mouth(headAt);C.o={yaw:clamp((held.position.x-headAt.x)*.75/Q,-.75,.75),nod:clamp((held.position.y-headAt.y)*.5/Q,-.5,.45),mood:'wild'};}}else if(held)held.rotation.y=.35;
      if(!film&&pet.cross&&!pet.asleep&&C.pose!=='sleep'&&!C.o.mood)C.o={...C.o,mood:'angry',lash:1};
      if(!film&&!petting&&pet.tired&&C.pose!=='sleep')C.o={...C.o,eyes:Math.max(C.o.eyes||0,.42)};
      if(!film&&(pet.sad||pet.ill)&&!pet.asleep&&petting<=0&&!posing&&(C.pose==='sit'||C.pose==='stand'||C.pose==='walk'))C.o={...C.o,eyes:Math.max(C.o.eyes||0,.36),nod:(C.o.nod||0)-.22};
      {const k=carrier.eye===1?'eye':!film&&!view&&!pet.asleep&&petting<=0&&!absent?pet.want:'';if(k&&k!==thought&&thinkOf(k))thought=k;const on=!!k&&k===thought;think.visible=on;if(on){const s=.95+.04*Math.sin(time*3);think.scale.set(s*.74,s*.74,1);think.position.set(C.x+.44,C.y+1.28+.03*Math.sin(time*2),C.z+.2);}}
      purrV=lerp(purrV,(petting>0||time<purrTill)&&!(pet.cross&&!posing)&&!hissing?1:0,damp(petting>0?4:1.4,dt));purr(purrV*(.55+love*.35));
      holder.visible=!absent&&!C.gone;holder.position.set(C.x,C.y,C.z);holder.rotation.set(0,C.h,0);cat.group.rotation.set(0,0,C.roll*1.75);cat.group.position.set(-Math.sin(clamp(C.roll,-1,1)*1.5)*-.62*K,Math.abs(C.roll)*.42*K,0);cat.group.scale.setScalar(SIZE);cat.fat=pet.fat;cat.uni.uF.value=1;{const f=cat.uni.uPuff;f.value=lerp(f.value,hissing?1.75:pet.cross?1.18:1+love*.12,damp(hissing?14:4,dt));}cat.eyeGlow.copy(hue('#ff8a00')).multiplyScalar(.75);cat.pose(C.pose,C.ph,time,{dt,...C.o});
      if(C.roll){const a=Math.abs(C.roll*1.75),k=ease(Math.min(1,a/.9));cat.group.position.y=0;holder.updateMatrixWorld(true);let lo=9;for(const[b,x,y,z,q]of REST){lo=Math.min(lo,cat.bones[b].localToWorld(tmp.set(x,y,z)).y-q*K);}cat.group.position.y=k*(C.y+.03-lo);} // whatever is lowest, head, back or tail, rests on the floor
      catShade.visible=!absent&&!seek.spot&&C.y<.4;{const o=cat.group.position.x;catShade.position.set(C.x+Math.cos(C.h)*o-Math.sin(C.h)*(C.roll?.12:0),C.y+.035,C.z-Math.sin(C.h)*o-Math.cos(C.h)*(C.roll?.12:0));}catShade.rotation.y=C.h;catShade.scale.set(1.8*K,1,(C.pose==='walk'||C.pose==='run'||C.pose==='eat'?2.7:2.2)*K);
      const wake=!sleepy;if(sleepy&&!film){folk.onLap(time<coming||C.y>.6&&Math.hypot(C.x-LAP[0],C.z-LAP[2])<.5&&holder.visible);folk.draw(dt,time,posing);}else folk.scene(dt,time,()=>{her.visible=true;her.scale.setScalar(1);her.position.set(SEAT.x,wake?0:.02,SEAT.z+(wake?1.4:0));her.rotation.set(0,Math.PI+(wake?.35:0),0);lady.hide=wake?0:9;lady.pose(wake?'leap':'sleep',time);});herShade.visible=wake||folk.where==='room';if(posing==='vet')her.visible=herShade.visible=false;herShade.position.set(her.position.x,.021,her.position.z);
      actor.uSeg.value.identity();actor.uLen.value=8;actor.uS0.value=0;daylight();light(actor,NOW,1);light(m.f,NOW,1);actor.uLamp.value.lerp(hue('#f4f2ee'),.35);mats.halo.color.copy(hue(HOME_THEME.lamp)).multiplyScalar(halo);U.uTime.value=time;U.uKey.value.set(C.x-1.2,3.6,C.z+3.2);
      // camera
      let p,l,f,sh=0,wide=false;if(shot){p=shot.p;l=shot.l;f=shot.f+(port?10:0);}
      else if(focus){const[x,z]=AT[focus],tall={tree:2.0,tower:1,tank:1.5,fire:1.4,post:.7}[focus]||.3,big=tall>1.2?1:.72;p=[x*.55,tall+2.6*big,z+(port?11.5:9)*big];l=[x*.94,tall-(port?.7:.2)*big,z];f=port?34:30;if(focus==='tank'||focus==='fire'){p=[port?2.6:1.6,3.0,z+5.6];l=[-3.3,port?.9:1.3,z-.3];f=port?40:36;}}
      else if(view==='laser'){p=[0,port?10.6:8,port?9.2:7];l=[0,0,port?-3.9:-4];f=port?33:29;}
      else if(view==='move'){p=[0,port?21:15,port?9.4:6.6];l=[0,0,port?-3.8:-4.1];f=port?33:31;}
      else if(view==='seek'){p=[pan,VIEW[port][0],VIEW[port][1]-1];l=[pan,VIEW[port][2]-.25,-5];f=VIEW[port][3];sh=VIEW[port][4]+.055;}
      else if(view==='crate')[p,l,f]=carrier.view(port);
      else if(view==='vet')[p,l,f]=clinic.view(port);
      else if(view==='wand'){p=[0,port?4.6:4.4,port?10.4:8.4];l=[0,.55,-4];f=port?31:27;}
      else if(view==='sand'){const[x,z]=AT.tray;p=[x-.5,port?3.7:3.1,z+(port?2.5:2.4)];l=[x-.06,port?-.12:.06,z];f=port?28:24;}
      else if(view==='train'){p=[0,port?2.0:1.7,port?1.9:1.4];l=[0,port?.16:.35,-3.4];f=port?30:27;}
      else if(view==='paint'){p=[Math.sin(time*.25)*1.2,port?4.2:3.6,port?12:10];l=[0,port?1.6:2.0,-5];f=port?36:32;}
      else if(view){const low=!port&&(view==='feed'||view==='cat');p=[(hand?0:Math.sin(time*.3)*.5),(low?1.5:1.75)*Q+.15,-3.6+(port?5.2:low?6.1:4.2)*Q*1.5];l=[0,(low?-.5:view==='cat'?.48:port?.5:.66)*Q,-3.6];f=port?34.5:28.5;}
      else{wide=true;[p,l,f,sh]=whole(camera.aspect);}
      const k=jump?1:damp(3.4,dt);cp.lerp({x:p[0],y:p[1],z:p[2]},k);cl.lerp({x:l[0],y:l[1],z:l[2]},k);camera.position.copy(cp);if(shot?.s)camera.position.add({x:rnd(-.05,.05),y:rnd(-.05,.05),z:0});camera.lookAt(cl);if(Math.abs(camera.fov-f)>.05){camera.fov=jump?f:lerp(camera.fov,f,k);camera.updateProjectionMatrix();}cam.x=cp.x;lens=Math.tan(camera.fov*Math.PI/360);{const b=folk.mover&&her;if(b&&!wide&&sleepy&&!film&&Math.hypot(cp.x-b.position.x,(cp.y-1.4)*.8,cp.z-b.position.z)<4.4&&cp.z-b.position.z<4.2){b.visible=false;folk.hush();}} // somebody who walks past right in front of a close picture
      flat.lamp.visible=flat.shine.visible=wide||cp.y<TOP+1.2;flat.moulding.visible=cp.y<TOP-.1;shift=jump?sh:lerp(shift,sh,k);jump=false;
    }};
  return api;
}
