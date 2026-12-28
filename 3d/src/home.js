// Muffin's living room, shown in place of a menu. Muffin lives here: every activity is a small
// script (a generator that is fed the time), picked at random from what the room has to offer.
import * as T from 'three';
import {segMats,roomShell,HOME_THEME,light,part,prop,yarn,mats,pillowGeo,hue} from './world.js';
import {actor,G as U,cut} from './light.js';
import {RoundedBoxGeometry} from './rbox.js';
import {S,purr} from './sound.js';
import {makeFood,makeComb} from './food.js';
import {ICON} from './pet.js';
import {Nav} from './nav.js';

const W=4,D=9; // half width, depth
const rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,damp=(k,dt)=>1-Math.exp(-k*dt),TAU=Math.PI*2,wrap=a=>a-TAU*Math.round(a/TAU),ease=x=>x*x*(3-2*x);
const cyl=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,cut(s)),sph=(r,a=16,b=10)=>new T.SphereGeometry(r,cut(a),cut(b)),box=(x,y,z,r=.06)=>new RoundedBoxGeometry(x,y,z,2,r),tor=(r,t,a=10,b=28)=>new T.TorusGeometry(r,t,cut(a),cut(b)),cone=(r,h,s=16)=>new T.ConeGeometry(r,h,cut(s));
// id, name, price, what Muffin does with it
export const GOODS=[['yarn','Yün yumağı',700,'Peşinden koşar'],['bed','Pufuduk yatak',1800,'Kıvrılıp uyur'],['post','Tırmalama direği',3200,'Koltuk kurtuldu'],['nip','Kedi otu',5000,'Kendini yerden yere atar'],['tree','Yılbaşı ağacı',7000,'Süslerine pati atar'],['tower','Tırmanma kulesi',10000,'Tepesinden seni izler'],['tank','Akvaryum',14000,'Balıkları gözüne kestirir'],['robot','Robot süpürge',19000,'Üstüne biner, gezer'],['fire','Şömine',26000,'Önünde ısınır']];

function furniture(){
  const F={},wd='#7a4a2c',wl='#a86a3f',gold='#d9a441';
  F.chair=prop({fabric:[part(box(2.1,.55,1.7,.2),'#c8455f',[0,.5,0]),part(box(1.5,.3,1.4,.14),'#e0637a',[0,.82,-.08]),part(box(2.1,2.1,.5,.22),'#b83b55',[0,1.35,.72]),...[-1,1].map(s=>part(box(.42,1.1,1.6,.2),'#c8455f',[s*.95,.72,-.02])),part(box(.9,.7,.22,.1),'#ffcf5e',[-.2,1.2,.42],[-.2,.1,.2])],prop:[-1,1].flatMap(s=>[-.6,.6].map(z=>part(cyl(.07,.05,.26,8),wd,[s*.85,.13,z])))});
  F.table=prop({prop:[part(cyl(.72,.72,.09,32),wl,[0,.98,0]),part(cyl(.09,.12,.9,12),wd,[0,.5,0]),part(cyl(.4,.46,.09,24),wd,[0,.05,0])],fabric:[part(cyl(.5,.5,.02,32),'#fff1dc',[0,1.035,0])]});
  F.vase=prop({shiny:[part(sph(.24,20,14),'#3f7fd0',[0,.24,0],[0,0,0],[1,1.05,1]),part(cyl(.11,.13,.26,16),'#3f7fd0',[0,.52,0]),part(tor(.115,.025),'#ffd24a',[0,.65,0],[1.57,0,0])],fabric:Array.from({length:7},(_,i)=>part(sph(.1,10,8),i%2?'#ff8fab':'#ffe08a',[Math.cos(i*2.4)*(.06+i*.028),.98+(i%3)*.08,Math.sin(i*2.4)*(.06+i*.028)])).concat(Array.from({length:5},(_,i)=>part(cyl(.012,.012,.36,5),'#4c8a52',[Math.cos(i*2.4)*.06,.8,Math.sin(i*2.4)*.06])))});
  F.rug=prop({fabric:[part(cyl(2.5,2.5,.03,56),'#8b2942',[0,.012,0]),part(cyl(2.2,2.2,.034,56),'#e8c98a',[0,.013,0]),part(cyl(2.08,2.08,.038,56),'#a63a55',[0,.014,0]),...Array.from({length:12},(_,i)=>part(cyl(.17,.17,.042,16),'#e8c98a',[Math.cos(i*.5236)*1.62,.015,Math.sin(i*.5236)*1.62])),part(cyl(.75,.75,.042,40),'#e8c98a',[0,.015,0]),part(cyl(.62,.62,.046,40),'#8b2942',[0,.015,0])]});
  F.bowl=prop({shiny:[part(cyl(.34,.42,.2,26),'#ff5f93',[-.42,.1,0]),part(cyl(.34,.42,.2,26),'#4aa8ff',[.42,.1,0]),part(cyl(.29,.29,.02,24),'#9fdcff',[.42,.19,0])],fabric:[part(sph(.29,16,8),'#a8683a',[-.42,.17,0],[0,0,0],[1,.35,1])]});
  F.carton=prop({fabric:[part(box(1.5,.05,1.2,.01),'#a9743f',[0,.03,0]),...[-1,1].map(s=>part(box(.05,.66,1.2,.01),'#c98f55',[s*.75,.34,0])),...[-1,1].map(s=>part(box(1.5,.66,.05,.01),s>0?'#d9a066':'#b98049',[0,.34,s*.6])),part(box(.5,.04,1.15,.01),'#d9a066',[1.0,.66,0],[0,0,-.35]),part(box(.5,.04,1.15,.01),'#d9a066',[-1.0,.66,0],[0,0,.35]),part(box(1.45,.04,.42,.01),'#d9a066',[0,.62,.8],[.5,0,0]),part(box(.5,.2,.02,.01),'#8a5a2c',[0,.36,.635])]});
  F.photo=(()=>{const w=1.7,g=new T.PlaneGeometry(w,w),u=g.attributes.uv;for(let k=0;k<4;k++)u.setX(k,u.getX(k)*.496+.002);return prop({art:[part(g,'#ffffff',[0,3.75,.1],[0,0,0],1,1.25)],shiny:[...[-1,1].map(s=>part(box(w+.42,.2,.14,.05),gold,[0,3.75+s*(w/2+.1),.08])),...[-1,1].map(s=>part(box(.2,w+.3,.14,.05),gold,[s*(w/2+.1),3.75,.08]))]});})();
  // ---- bought
  F.bed=prop({fabric:[part(tor(.86,.26,14,34),'#8f7fe0',[0,.26,0],[1.57,0,0],[1,1,1]),part(cyl(.86,.86,.16,34),'#fff1dc',[0,.12,0]),...Array.from({length:6},(_,i)=>part(sph(.07,8,6),'#ffcf5e',[Math.cos(i*1.047)*.86,.5,Math.sin(i*1.047)*.86]))]});
  F.post=prop({fabric:[part(cyl(.75,.8,.14,30),'#6d6bd6',[0,.07,0]),...Array.from({length:13},(_,i)=>part(tor(.2,.055,8,18),i%2?'#d9b27a':'#c79a5e',[0,.22+i*.13,0],[1.57,0,0])),part(cyl(.45,.45,.14,24),'#8f7fe0',[0,2.0,0]),part(sph(.13),'#ff8fab',[.32,1.55,.1])],prop:[part(cyl(.18,.18,1.9,14),'#b98049',[0,1,0]),part(cyl(.01,.01,.4,5),'#fff',[.32,1.8,.1])]});
  F.nip=prop({prop:[part(cyl(.38,.29,.5,20),'#ff9f4a',[0,.25,0]),part(tor(.38,.045),'#ffb86f',[0,.5,0],[1.57,0,0]),part(cyl(.34,.34,.04,18),'#4a2f22',[0,.49,0])],fabric:Array.from({length:22},(_,i)=>{const a=i*2.4,q=.05+i*.012;return part(sph(.17,8,5),i%3?'#7fd06a':'#4fa648',[Math.cos(a)*q,.62+(i%6)*.13,Math.sin(a)*q],[Math.sin(a)*.8,0,-Math.cos(a)*.8],[.32,1.15,.12]);})});
  F.tree=prop({fabric:[part(cyl(.17,.22,.7,10),wd,[0,.35,0]),...[[1.25,1.5,1.25],[1.02,1.4,2.15],[.76,1.3,3.0],[.45,.95,3.75]].map(q=>part(cone(q[0],q[1],18),'#2f8a58',[0,q[2],0])),part(cyl(1.05,1.15,.06,30),'#d8344e',[0,.04,0])],shiny:Array.from({length:16},(_,i)=>part(sph(.105,12,9),['#ff5f6d','#ffd24a','#6fb8ff','#ff8fc0'][i%4],[Math.cos(i*2.4)*(1.02-i*.052),.95+i*.17,Math.sin(i*2.4)*(1.02-i*.052)])),glow:[part(sph(.17,8,6),'#ffe27a',[0,4.3,0],[0,0,0],1,2.4),...Array.from({length:22},(_,i)=>part(sph(.045,6,5),['#ffd9a0','#ff9f9f','#9fd8ff','#b8ffb0'][i%4],[Math.cos(i*2.0+1)*(1.1-i*.043),.8+i*.14,Math.sin(i*2.0+1)*(1.1-i*.043)],[0,0,0],1,2.2))]});
  F.tower=prop({fabric:[part(box(1.8,.16,1.6,.06),'#6d6bd6',[0,.08,0]),part(box(1.25,.14,1.15,.06),'#8f7fe0',[-.2,1.35,.12]),part(box(1.25,.16,1.15,.06),'#8f7fe0',[.15,2.55,0]),part(tor(.52,.12,10,26),'#fff1dc',[.15,2.68,0],[1.57,0,0]),part(box(1.0,.85,.95,.1),'#b9aef5',[.2,.58,-.2]),part(cyl(.27,.27,.06,20),'#2a2140',[.2,.58,.29],[1.57,0,0])],prop:[...[[-.6,.7,.4,1.2],[.55,1.8,-.35,1.4],[-.35,1.95,.2,1.1]].map(q=>part(cyl(.12,.12,q[3],12),'#d9b27a',[q[0],q[1],q[2]]))]});
  F.tank=prop({prop:[part(box(2.2,1.15,.9,.05),wd,[0,.58,0]),...[-.52,.52].map(x=>part(box(.92,.9,.05,.02),wl,[x,.58,.45]))],shiny:[part(box(2.24,.08,.94,.02),'#262440',[0,1.2,0]),part(box(2.24,.12,.94,.02),'#262440',[0,2.36,0]),...[-1,1].map(s=>part(sph(.05),gold,[s*.12,.62,.5]))],glow:[part(box(2.1,1.06,.7,.02),'#1f7fb8',[0,1.78,-.05],[0,0,0],1,1.0),part(box(2.08,.12,.72,.02),'#e8c98a',[0,1.3,-.03],[0,0,0],1,1.0),...[-.8,-.55,.75].flatMap((x,i)=>[0,1,2].map(k=>part(sph(.09,8,5),'#3fbf7a',[x+k*.07,1.45+k*.13+i*.04,.32],[0,0,k*.4-.3],[.3,1.6,.3],1.1)))]});
  F.fire=prop({prop:[part(box(3,.22,.75,.04),'#efe4cf',[0,2.25,.36]),...[-1,1].map(s=>part(box(.55,2.2,.55,.05),'#d9c9ad',[s*1.08,1.1,.28])),part(box(1.7,.5,.5,.04),'#d9c9ad',[0,1.92,.28]),part(box(3,.14,1.1,.04),'#a8563f',[0,.07,.55]),part(box(1.7,1.75,.1,.01),'#170c0c',[0,.95,.08]),...[0,1].map(i=>part(cyl(.11,.11,1.1,10),'#5a3524',[0,.26+i*.16,.38+i*.06],[0,i*.5-.25,1.57]))],shiny:[-.9,.9].map(x=>part(cyl(.05,.09,.4,12),gold,[x,2.56,.36])),fabric:[-1.15,-.4,.35].map((x,i)=>part(box(.28,.5,.1,.05),['#d8344e','#2f8a58','#d8344e'][i],[x,1.98,.74])),glow:[-.9,.9].map(x=>part(sph(.055,8,6),'#ffd27a',[x,2.84,.36],[0,0,0],[1,1.7,1],2.2))});
  F.robot=prop({shiny:[part(cyl(.72,.76,.24,34),'#f3f1f7',[0,.2,0]),part(cyl(.6,.63,.1,34),'#cfcbe0',[0,.34,0])],glow:[part(box(.55,.07,.08,.03),'#4aeaa0',[0,.22,-.72],[0,0,0],1,1.8)]});
  // packed and ready to go: she means it
  F.bag=prop({shiny:[part(box(1.05,.72,.42,.07),'#c8553d',[0,.42,0]),...[-.3,.3].map(x=>part(box(.1,.74,.44,.02),'#7a4a2c',[x,.42,0])),part(tor(.15,.035,8,18),'#7a4a2c',[0,.82,0]),...[-.42,.42].map(x=>part(sph(.05),'#ffd24a',[x,.7,.22]))],fabric:[part(box(.5,.05,.02,.01),'#fff1dc',[0,.5,.22]),part(sph(.09,10,8),'#6fb8ff',[.44,.8,.05],[0,0,0],[1.6,.4,1])]});
  F.gift=prop({shiny:[part(box(.9,.66,.9,.05),'#e0344e',[0,.33,0]),part(box(.98,.18,.98,.04),'#ff5f6d',[0,.72,0])],fabric:[part(box(.18,.86,.96,.02),'#ffd24a',[0,.42,0]),part(box(1.0,.86,.18,.02),'#ffd24a',[0,.42,0]),...[-1,1].map(s=>part(tor(.17,.05,8,18),'#ffd24a',[s*.17,.95,0],[0,.4,s*.4]))]});
  return F;
}
// where things stand and where Muffin stands to use them: x, z, turn / x, z, heading
const AT={chair:[2.75,-6.7,Math.PI-.62],table:[.75,-6.6,0],rug:[0,-3.9,0],bowl:[3.3,-3.6,-1.57],carton:[2.3,-1.9,-.4],photo:[-1.35,-D+.02,0],
  yarn:[-.6,-2.2,0],bed:[-2.3,-6.2,0],post:[-3.2,-2.2,0],nip:[-3.3,-.7,0],tree:[-3.15,-8.15,0],tower:[3.0,.1,-.5],tank:[-3.5,-4.2,1.57],robot:[1.3,-4.6,0],fire:[-1.35,-D+.02,0]};

export function makeHome({scene,cat,holder,lady,her,catShade,herShade,puff,wall}){
  const g=new T.Group();scene.add(g);g.visible=false;const m=segMats(0);light(m.f,HOME_THEME,1);m.f.uLen.value=8;m.f.uS0.value=0;g.add(...roomShell(m,HOME_THEME,W,D));
  const dress=o=>{o.traverse(q=>{const k=q.userData.k;if(k==='art')q.material=m.art;else if(k&&m.item[k])q.material=m.item[k];});return o;},F=furniture(),put=(k,o=F[k])=>{const[x,z,r]=AT[k];o.position.set(x,0,z);o.rotation.y=r;g.add(dress(o));return o;};
  const shade=(x,z,w,d,y=.02)=>{const b=new T.Mesh(catShade.geometry,catShade.material);b.scale.set(w,1,d);b.position.set(x,y,z);b.renderOrder=1;g.add(b);return b;};
  for(const k of['rug','chair','table','bowl','carton','photo'])put(k);const bowl=F.bowl;shade(2.75,-6.7,3.3,2.9);shade(.75,-6.6,1.9,1.9);shade(2.3,-1.9,2.6,2.1);shade(3.3,-3.6,1,1.7);
  const vase=dress(F.vase);g.add(vase);const vase0=()=>{vase.visible=true;vase.position.set(1.0,1.04,-6.5);vase.rotation.set(0,0,0);};vase0();
  {const w=wall.window.clone();w.position.set(1.9,0,-D+.02);w.children[w.children.length-1].visible=false;g.add(dress(w));}
  const flake=new T.InstancedMesh(new T.CircleGeometry(.035,8),new T.MeshBasicMaterial({color:'#fff'}),34);flake.frustumCulled=false;g.add(flake);const FM=new T.Matrix4();
  {const s=wall.sconce.clone();s.position.set(-W+.02,0,-5.5);s.rotation.y=Math.PI/2;g.add(dress(s));const h=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute([-W+.6,3.6,-5.5],3)),mats.halo);h.renderOrder=3;g.add(h);}
  // owned things
  const own={};for(const[k]of GOODS)if(k!=='yarn'&&k!=='robot'){const o=own[k]=new T.Group();g.add(o);const q=dress(F[k]),[x,z,r]=AT[k];o.position.set(x,0,z);o.rotation.y=r;o.add(q);if(k==='tree')q.scale.setScalar(.85);const w={bed:[2.9,2.9],post:[2.1,2.1],nip:[1.2,1.2],tree:[3,3],tower:[2.6,2.4],tank:[2.9,1.7],fire:[0,0]}[k];if(w[0]){const b=new T.Mesh(catShade.geometry,catShade.material);b.scale.set(w[0],1,w[1]);b.position.y=.022;b.renderOrder=1;o.add(b);}}
  const ball=own.yarn=prop({prop:yarn(.34,'#ff5f93')});dress(ball);g.add(ball);const bv=new T.Vector3();const ball0=()=>{ball.position.set(AT.yarn[0],.34,AT.yarn[1]);bv.set(0,0,0);};ball0();const ballShade=shade(0,0,.9,.9);
  const bot=own.robot=dress(F.robot);g.add(bot);const botShade=shade(0,0,2,2);const br={x:AT.robot[0],z:AT.robot[1],h:0,t:0,v:0};
  const gift=dress(F.gift);gift.position.set(-1.5,0,-1.5);gift.visible=false;g.add(gift);
  const bag=dress(F.bag);bag.position.set(-.35,0,-1.55);bag.rotation.y=.35;bag.visible=false;g.add(bag);let absent=false;
  // flames, fish
  const flames=[0,1,2,3,4].map(i=>{const f=new T.Mesh(new T.LatheGeometry([[0,0],[.13,.05],[.17,.18],[.13,.38],[.05,.62],[0,.8]].map(p=>new T.Vector2(p[0]*(1+.25*(i%2)),p[1])),12),new T.MeshBasicMaterial({color:new T.Color(['#ff5a0a','#ff9a1a','#ff3d08','#ffc02a','#ff6a10'][i]).multiplyScalar(.85),transparent:true,opacity:.92}));f.position.set((i-2)*.2,.34,.42+(i%2)*.07);own.fire.add(f);return f;});
  const glow=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.halo.map,color:'#ff8a3a',transparent:true,opacity:.5,blending:T.AdditiveBlending,depthWrite:false}));glow.scale.set(5,4,1);glow.position.set(0,1,.95);glow.renderOrder=3;own.fire.add(glow);const spill=glow.clone();spill.material=glow.material.clone();spill.rotation.x=-1.57;spill.scale.set(5.5,5,1);spill.position.set(0,.03,2);own.fire.add(spill);
  const fish=[0,1,2].map(i=>{const f=prop({glow:[part(sph(.1,12,8),['#ff8a2a','#ffd24a','#ff6fa0'][i],[0,0,0],[0,0,0],[1.5,1,.6],1.5),part(cone(.09,.16,8),['#ff6a1a','#ffb02a','#ff4f88'][i],[-.2,0,0],[0,0,-1.57],[1,1,.4],1.4)]});f.position.set(0,1.6+i*.2,.36);own.tank.add(f);return f;});
  // hearts and Zs
  const hs=new T.Shape();hs.moveTo(0,-.5);hs.bezierCurveTo(-.9,.1,-.55,.75,0,.32);hs.bezierCurveTo(.55,.75,.9,.1,0,-.5);const HG=new T.ShapeGeometry(hs),HM=new T.MeshBasicMaterial({color:'#ff6f9f',side:T.DoubleSide,transparent:true});
  const zt=document.createElement('canvas');zt.width=zt.height=64;{const c=zt.getContext('2d');c.font='800 54px B,sans-serif';c.textAlign='center';c.fillStyle='#fff';c.fillText('Z',32,50);}const ZM=new T.MeshBasicMaterial({map:new T.CanvasTexture(zt),transparent:true,depthWrite:false}),ZG=new T.PlaneGeometry(1,1);
  const fl=Array.from({length:22},()=>{const q=new T.Mesh(HG,HM);q.visible=false;q.renderOrder=5;g.add(q);return{q,l:0,v:0,z:0,s:1};});let fi=0;
  const drift=(x,y,z,zed,s)=>{const f=fl[fi++%fl.length];f.q.geometry=zed?ZG:HG;f.q.material=zed?ZM:HM;f.q.position.set(x+rnd(-.3,.3)*(zed?.3:1),y,z);f.l=1;f.v=rnd(-.3,.3);f.z=zed;f.s=s||(zed?.34:.26)*rnd(.8,1.2);f.q.visible=true;};

  // nam nam nam, in letters
  const nt=document.createElement('canvas');nt.width=192;nt.height=80;{const c=nt.getContext('2d');c.font='800 60px B,sans-serif';c.textAlign='center';c.lineJoin='round';c.lineWidth=12;c.strokeStyle='#5b2347';c.strokeText('nam',96,58);c.fillStyle='#ffe08a';c.fillText('nam',96,58);}const NT=new T.CanvasTexture(nt);NT.colorSpace=T.SRGBColorSpace;
  const words=[0,1,2,3,4,5].map(()=>{const q=new T.Sprite(new T.SpriteMaterial({map:NT,transparent:true,depthWrite:false,depthTest:false}));q.visible=false;q.renderOrder=6;q.l=0;g.add(q);return q;});let wi=0;
  const namnam=()=>{const q=words[wi++%6],s=wi%2?1:-1;q.position.set(C.x+s*rnd(.55,.95),C.y+rnd(1.25,1.8),C.z+.45);q.l=1;q.v=s*rnd(.15,.4);q.material.rotation=-s*rnd(.05,.3);q.visible=true;};

  // food in the hand, the comb, the laser dot and the thought over Muffin's head
  const food=makeFood();for(const k in food){dress(food[k]);food[k].visible=false;food[k].scale.setScalar(1.15);g.add(food[k]);}
  const comb=dress(makeComb());comb.visible=false;g.add(comb);
  const dot=new T.Group();{const a=new T.Mesh(new T.CircleGeometry(.075,18),new T.MeshBasicMaterial({color:new T.Color('#ff3a3a').multiplyScalar(1.8)})),b=new T.Mesh(new T.PlaneGeometry(1,1),new T.MeshBasicMaterial({map:mats.halo.map,color:'#ff2020',transparent:true,opacity:.75,blending:T.AdditiveBlending,depthWrite:false}));a.rotation.x=b.rotation.x=-1.57;a.position.y=.004;a.renderOrder=3;b.renderOrder=2;dot.add(a,b);dot.visible=false;g.add(dot);}
  const bt=document.createElement('canvas');bt.width=bt.height=192;const BT=new T.CanvasTexture(bt);BT.colorSpace=T.SRGBColorSpace;const think=new T.Sprite(new T.SpriteMaterial({map:BT,transparent:true,depthWrite:false,depthTest:false}));think.visible=false;think.renderOrder=7;g.add(think);let thought='';
  const pics={};for(const k in ICON){const i=new Image();i.src='data:image/svg+xml,'+encodeURIComponent(ICON[k].replace('width="24" height="24"','width="96" height="96"'));pics[k]=i;}
  const thinkOf=k=>{const i=pics[k];if(!i.complete||!i.naturalWidth)return false;const c=bt.getContext('2d');c.clearRect(0,0,192,192);c.fillStyle='#fff6e8';for(const[x,y,q]of[[96,80,74],[62,162,13],[46,183,7]]){c.beginPath();c.arc(x,y,q,0,7);c.fill();}c.drawImage(i,52,36,88,88);BT.needsUpdate=true;return true;};
  // bits of fluff and leaf that collect in the coat until somebody combs it
  const dirt=[['hips',.26,.72,.3,0],['chest',-.2,.74,-.12,1],['hips',-.3,.55,.42,1],['chest',.27,.6,-.2,0],['head',-.27,1.05,-.72,0],['hips',.05,.84,.36,1],['head',.2,1.12,-.7,1],['chest',.12,.36,-.42,0],['hips',.3,.42,.12,1]].map(([b,x,y,z,k])=>{const o=prop({fabric:k?[part(sph(.07,8,5),'#c98a3a',[0,0,0],[.5,.4,.3],[.95,.12,.5]),part(cyl(.006,.006,.07,5),'#7a4a2c',[.1,0,0],[0,0,1.4])]:[part(sph(.032,8,6),'#a39c93',[0,0,0],[0,0,.5],[1.5,.7,1]),part(sph(.022,8,6),'#b8b0a4',[.035,.018,.01])]});let q=cat.bones[b],v=new T.Vector3();for(let n=q;n&&n.isBone;n=n.parent)v.add(n.position);o.position.set(x,y,z).sub(v);o.visible=false;q.add(o);return o;});
  let pet={asleep:false,clean:100,fat:0,want:'',tired:false},held=null,hand=null,eating=false,laser=null,laserOff=9,combing=0,petT=0,sulk=0,hissing=0;const headAt=new T.Vector3(),tmp=new T.Vector3();

  // ---- Muffin
  const C={x:0,z:-3.2,y:0,h:Math.PI,ph:0,pose:'sit',o:{},roll:0,vy:0};let run=null,petting=0,love=0,has=()=>false,busy='',focus=null,far=0,purrV=0;const STRIDE=.78;
  const set=(p,o={})=>{C.pose=p;C.o=o;};
  function*wait(t,p,o,each){if(p)set(p,o);let q=0;while(q<t){const dt=yield;q+=dt;each?.(q,dt);}}
  // ---- finding her way: everything that stands on the floor, as it is modelled
  const nav=new Nav(-W+.05,W-.05,-D+.05,.9);{const v=new T.Vector3(),tris=o=>{const l=[];o.updateWorldMatrix(true,true);o.traverse(q=>{const p=q.isMesh&&q.geometry.attributes.position;if(!p||q.material===catShade.material||q.material.transparent)return;const ix=q.geometry.index,n=ix?ix.count:p.count;for(let i=0;i<n;i++){v.fromBufferAttribute(p,ix?ix.getX(i):i).applyMatrix4(q.matrixWorld);l.push(v.x,v.y,v.z);}});return new Float32Array(l);};
    for(const k of['chair','table','bowl','carton'])nav.add(k,tris(F[k]));for(const k in own)if(k!=='yarn'&&k!=='robot')nav.add(k,tris(own[k]));}
  const FEET=[2.15,-5.9,.3]; // of the woman asleep in the chair
  function room(){nav.use(['chair','table','bowl','carton',...Object.keys(own).filter(k=>nav.things[k]&&own[k].visible)]);nav.discs=[FEET];if(gift.visible&&gift.position.x>-5)nav.discs.push([gift.position.x,gift.position.z,.62]);if(bag.visible)nav.discs.push([bag.position.x,bag.position.z,.5]);if(bot.visible&&busy!=='ride')nav.discs.push([br.x,br.z,.76]);return nav;}
  // turn on the spot, the way round that is free; where there is no room for it, find some first
  function*face(h){const n=room();if(C.y<.05&&Math.abs(wrap(h-C.h))>.3&&!n.sweep(C.x,C.z,C.h,h)){const q=n.roomy(C.x,C.z);if(Math.hypot(q.x-C.x,q.z-C.z)>.15)yield*walk(q.x,q.z,0,h,1);}yield*turn(h);}
  function*turn(h,to=.05,w=3.4){const s=C.y<.05&&room().sweep(C.x,C.z,C.h,h)||Math.sign(wrap(h-C.h))||1;for(let i=0;i<120;i++){let a=wrap(h-C.h);if(Math.abs(a)<to)break;if(Math.abs(a)>.4&&Math.sign(a)!==s)a+=s*TAU;const dt=yield;set('walk',{duty:.2,speed:.4});C.ph+=dt*w*.32;C.h+=clamp(a,-w*dt,w*dt);}if(to<=.05)C.h=h;}
  // walk there and end up facing h. exact: go to this very spot, next to something or not; otherwise the nearest one with room for her
  function*walk(x,z,fast,h,exact){const n=room();if(!exact){const q=n.near(x,z,h);x=q.x;z=q.z;}
    const way=yield*n.path(C.x,C.z,C.h,x,z,h);for(let i=0;i<way.length;i++){const[a,b,back]=way[i],last=i===way.length-1;
      for(let guard=0;guard<600;guard++){const dx=a-C.x,dz=b-C.z,d=Math.hypot(dx,dz);if(d<(last?.05:.1))break;const g=Math.atan2(-dx,-dz)+(back?Math.PI:0);if(Math.abs(wrap(g-C.h))>(fast?1.2:.8)&&d>.1){yield*turn(g,fast?.7:.35,fast?8:3.4);continue;}
        const dt=yield,q=wrap(g-C.h);if(C.y<.05&&Math.abs(q)>.12&&n.hit(C.x+dx/d*.12,C.z+dz/d*.12,C.h)>.03){yield*turn(g,.1,fast?8:3.4);continue;} // tight here: turn first, then go
        C.h+=clamp(q,-(fast?9:5)*dt,(fast?9:5)*dt);const v=(back?.7:fast?4.6-1.7*pet.fat:1.25-.45*pet.fat)*Math.max(.25,Math.cos(q)),s=Math.min(d,v*dt);C.x+=dx/d*s;C.z+=dz/d*s;C.ph+=back?-s/STRIDE:s/(fast?3:STRIDE);set(fast&&!back?'run':'walk',{duty:.2,speed:.4});}}
    if(h!==undefined)yield*turn(h);}
  const to=(x,z)=>(a,b)=>Math.atan2(a-x,b-z); // facing that point
  function*beside(x,z,tx,tz){const q=room().near(x,z,to(tx,tz));yield*walk(q.x,q.z,0,q.h,1);} // take up position in front of something
  function*hop(x,y,z,T0=.42){const a={x:C.x,y:C.y,z:C.z},h=Math.atan2(-(x-a.x),-(z-a.z));if(Math.hypot(x-a.x,z-a.z)>.2)yield*face(h);T0=Math.max(T0,Math.hypot(x-a.x,z-a.z)/6);const top=Math.max(a.y,y)+.45;let t=0;S.jump();while(t<T0){t+=yield;const u=Math.min(1,t/T0);C.x=lerp(a.x,x,u);C.z=lerp(a.z,z,u);C.y=(1-u)*(1-u)*a.y+2*u*(1-u)*(2*top-(a.y+y)/2)+u*u*y;set('air',{vy:1-2*u});}C.y=y;S.paw();}
  function*down(){if(C.y>.05){const q=room().near(clamp(C.x*.55,-2,2),clamp(C.z+(C.z<-5?1.5:-.9),-7,-1.8),(a,b)=>Math.atan2(C.x-a,C.z-b));yield*hop(q.x,0,q.z);}C.roll=0;}
  const toCam=()=>Math.PI+clamp((cam.x-C.x)*.06,-.5,.5);
  const DO={
    *sit(){const q=room().roomy(rnd(-1.8,1.6),rnd(-5,-2.2));yield*walk(q.x,q.z);yield*face(toCam());yield*wait(rnd(4,7),'sit');},
    *groom(){yield*face(toCam()+rnd(-.6,.6));yield*wait(rnd(3,5),'bat',{beat:5,reach:.2,nod:-.28,yaw:-.25,eyes:.75});yield*wait(1.5,'sit');},
    *look(){yield*beside(.3,-4.6,.35,-6.75);yield*hop(.35,1.03,-6.75);yield*turn(-.6);yield*wait(rnd(5,8),'sit',{nod:.2});yield*wait(1.2,'sit',{yaw:.5});yield*down();},
    *eat(){yield*walk(2.2,-4.02,0,-1.57,1);let b=0;yield*wait(4.5,'eat',{},(q)=>{C.o={nod:-.62+.1*Math.sin(q*13)};if(q>b){b+=.45;S.munch();namnam();}});yield*wait(1.4,'sit',{eyes:.6});},
    *box(){yield*beside(.5,-2.5,2.3,-1.9);yield*hop(2.3,.06,-1.9);C.h=Math.PI-.2;yield*wait(rnd(6,10),'sleep',{});yield*wait(3,'sit');yield*down();},
    *nap(){if(has('bed')){yield*beside(-1,-4.4,-2.3,-6.2);yield*hop(-2.3,.18,-6.2);yield*turn(Math.PI-.7);}else if(has('fire')){yield*walk(-1.0,-6.6,0,Math.PI-.8);}else{const q=room().roomy(0,-3.9);yield*walk(q.x,q.z,0,Math.PI-.6);}let z=1;yield*wait(rnd(12,18),'sleep',{},q=>{if(q>z){z+=1.3;drift(C.x-.35,C.y+1,C.z+.4,1);}});yield*wait(1.6,'sit',{eyes:.5});yield*down();},
    *yarn(){for(let i=0;i<4;i++){const p=ball.position;let n=0;while(Math.hypot(p.x-C.x,p.z-C.z)>.85&&n++<40){const a=Math.atan2(p.x-C.x,p.z-C.z),d=Math.hypot(p.x-C.x,p.z-C.z);const go=walk(p.x-Math.sin(a)*.72,p.z-Math.cos(a)*.72,d>1.6),e=Math.min(12,d*20);for(let k=0;k<e;k++){const dt=yield;if(go.next(dt).done)break;}}
        const h=Math.atan2(-(p.x-C.x),-(p.z-C.z));yield*turn(h);yield*wait(.5,'bat',{beat:9,nod:-.2});S.pat();const w=rnd(-.7,.7),v=rnd(2.6,4.2);bv.set(-Math.sin(h+w)*v,0,-Math.cos(h+w)*v);yield*wait(.35);}yield*wait(2,'sit');},
    *post(){yield*walk(-2.42,-2.2,0,1.57,1);let n=0;yield*wait(3.8,'rear',{},q=>{if(q>n){n+=.55;S.scratch();}});yield*wait(1,'stand');},
    *nip(){yield*beside(-2.1,-.7,-3.3,-.7);yield*wait(1.3,'eat',{nod:-.2});{const q=room().roomy(-1,-2.8,1.4);yield*walk(q.x,q.z,0,2.6,1);}yield*flop(5,1);yield*wait(1.5,'sit',{eyes:.4,tilt:.3});},
    *tree(){yield*beside(-1.2,-7.3,-3.15,-8.15);let n=.4;yield*wait(3.6,'bat',{beat:8,nod:.25},q=>{own.tree.rotation.z=Math.sin(q*9)*.02;if(q>n){n+=.8;S.pick(2+Math.random()*5|0);}});own.tree.rotation.z=0;yield*wait(1.5,'sit');},
    *tower(){yield*beside(1.1,-.2,2.75,0);yield*hop(2.75,1.42,0);yield*wait(.35,'stand');yield*hop(3.1,2.66,.05);C.h=Math.PI-.5;yield*wait(3,'sit');yield*wait(rnd(6,10),'sleep',{});yield*wait(1.6,'sit');yield*hop(2.75,1.42,0);yield*down();},
    *tank(){yield*walk(-1.8,-4.2,0,1.57);yield*wait(3,'sit',{nod:.12});for(let i=0;i<2;i++){yield*wait(1,'bat',{beat:10,nod:.2});yield*wait(1.4,'sit',{nod:.12,yaw:(i-.5)*.5});}},
    *robot(){br.v=0;br.t=20;yield*beside(br.x*.4,br.z+1.4,br.x,br.z);busy='ride';yield*hop(br.x,.4,br.z,.34);let t=0;S.gold();C.h=br.h;set('sit');while(t<16){const dt=yield;t+=dt;br.v=1.25;C.x=br.x;C.z=br.z;C.y=.4;C.h=br.h;C.o={yaw:.35*Math.sin(t*.7)};}busy='';br.v=0;yield*down();},
    *fire(){yield*beside(-.9,-7.0,-1.35,-8.8);yield*wait(3,'sit');yield*face(Math.PI-.9);yield*wait(rnd(8,12),'sleep');},
  };
  DO.bed=DO.nap;
  // lights out: stays in bed until morning
  DO.rest=function*(){const b=has('bed')?[-2.3,.18,-6.2,Math.PI-.7]:has('fire')?[-1.3,0,-6.6,Math.PI-.8]:[0,0,-3.9,Math.PI-.6];if(Math.hypot(C.x-b[0],C.z-b[2])>.3){yield*down();if(b[1]){yield*beside(-.7,-4.3,b[0],b[2]);yield*hop(b[0],b[1],b[2]);}else{const q=room().roomy(b[0],b[2]);yield*walk(q.x,q.z);}}yield*turn(b[3]);let z=.6;while(pet.asleep){const dt=yield;set('sleep');if((z-=dt)<0){z=1.7;drift(C.x-.35,C.y+1,C.z+.4,1);}}
    yield*wait(1.1,'sit',{eyes:.5});S.meow();yield*down();yield*wait(1.5,'eat',{nod:-.1});};
  // asks for what is missing
  DO.beg=function*(){if(pet.want==='food'){ // slaps the empty bowl about, then looks at whoever is responsible
      yield*walk(2.1,-4.02,0,-1.57,1);yield*wait(.8,'stand',{nod:-.4});let n=.15;yield*wait(1.5,'bat',{beat:11,nod:-.35},q=>{if(q>n){n+=.55;S.pat();}bowl.rotation.z=Math.sin(q*22)*.13*Math.max(0,1-q%.55*2);bowl.position.y=Math.abs(bowl.rotation.z)*.4;});bowl.rotation.z=bowl.position.y=0;
      {const q=room().roomy(.3,-3.7);yield*walk(q.x,q.z);}yield*face(toCam());S.growl();yield*wait(rnd(5,8),'sit',{nod:.06});return;}else{const q=room().roomy(rnd(-1,.8),-3.1);yield*walk(q.x,q.z);}yield*face(toCam());S.meow();yield*wait(rnd(5,8),'sit',{nod:.14,mood:'wild'});};
  // on the side, paws in the air
  // over she goes: shoulder first, along the side, onto the back; there she squirms, kneads the air and shows her belly
  const BACK=1.655,REST=[['head',0,.14,-.16,.42],['chest',0,0,-.05,.38],['hips',0,0,.02,.41],['t3',0,0,0,.1],['t5',0,.1,-.03,.09]];
  function*over(s,on){let q=on?0:1;while(on?q<1:q>0){q=clamp(q+(yield)*(on?1.5:1.9)*(on?1:-1),0,1);C.roll=ease(q)*BACK*s;set('belly',{eyes:.6,curl:ease(q),twist:s*.6*Math.sin(q*Math.PI)*(on?1:-1)});}if(!on)C.roll=0;}
  function*squirm(s,until){let q=0,kick=4.5;for(;;){const dt=yield;q+=dt;if(until(q))return;if((kick-=dt)<-.75)kick=rnd(5,8);const k=kick<0&&petting>0?1:0;if(k&&kick+dt>=0){S.scratch();S.meow();}
      C.roll=s*(BACK+(k?.04:.17)*Math.sin(q*2.6));const warn=petting>0&&petT>limit()-3;set('belly',{eyes:k||warn?.05:.5+.4*Math.sin(q*.9),mood:k?'wild':warn?'angry':'',lash:warn,curl:1,kick:k,nod:-.85,yaw:s*-.4,tilt:.12*Math.sin(q*1.7)});}}
  function*flop(t,s=1){yield*over(s,1);yield*squirm(s,q=>q>t);yield*over(s,0);}
  function next(){if(pet.asleep)return DO.rest();if(pet.want&&Math.random()<(pet.cross?.65:.45)&&next.last!=='beg'){next.last='beg';return DO.beg();}const l=['sit','groom','look',pet.cross?'sit':'eat','box','nap','sit'];for(const k in DO)if(has(k)&&DO[k])l.push(k,k);let k;do k=pick(l);while(k===next.last);next.last=k;return DO[k]();}
  function*first(gen){yield*down();yield*gen;}
  function act(k){hissing=0;bowl.rotation.z=bowl.position.y=0;if(busy==='ride'){busy='';br.v=0;}run=first(typeof k==='string'?DO[k]():k());}
  // ---- close up, sitting for the camera: waits, follows the food with her eyes, eats
  function*pose(){yield*walk(0,-3.6,0,Math.PI,1);for(;;)yield*wait(5,'sit');}
  const crumb=(k,n)=>puff(held.position,n,CR[k]||['#c98545','#a8683a'],1.7),CR={milk:['#fff','#dff0ff'],cuke:['#8fcf7a','#4d9a45'],cake:['#ffd9a0','#ff8fab','#fff'],salmon:['#ff8f6b','#ffd9c7'],shrimp:['#ff8a5c','#ffc2a0'],fish:['#6f8fc9','#e8f1ff']};
  function*eat(id,how){const o=held=food[id];eating=true;hand=null;o.visible=true;let t=0;const a=o.position.clone();
    if(how==='scare'){ // the one thing no cat can stand
      const f={x:C.x+.55,z:C.z+.95};while(t<.3){t+=yield;const u=ease(Math.min(1,t/.3));o.position.set(lerp(a.x,f.x,u),lerp(a.y,.16,u),lerp(a.z,f.z,u));}yield*wait(.75,'sit',{nod:-.35,yaw:.35});S.alarm();S.meow();t=0;const z0=C.z;while(t<.75){t+=yield;const u=Math.min(1,t/.75);C.y=1.35*4*u*(1-u);C.z=z0-2.1*u;C.h=Math.PI+Math.sin(u*9)*.25;set('air',{vy:1-2*u,mood:'shock'});}C.y=0;C.h=Math.PI;S.paw();yield*wait(1.7,'stand',{mood:'shock'});puff(o.position,16,CR.cuke,3);o.visible=false;held=null;eating=false;yield*pose();}
    const bites=id==='cake'?6:4;for(let i=0;i<bites;i++){let q=0;while(q<.34){q+=yield;const m=mouth(tmp);m.z+=.16-.05*Math.sin(q*9);m.y-=.05;o.position.lerp(m,.3);o.scale.setScalar(1.15*(1-(i+Math.min(1,q/.34)*.5)/(bites+.6)));set('sit',{nod:-.12+.16*Math.sin(q*18),eyes:.25});}S.munch();crumb(id,4);if(i<bites-1){let w=0;while(w<.14)w+=yield;}namnam();}
    o.visible=false;o.scale.setScalar(1.15);held=null;eating=false;for(let i=0;i<(how==='bored'?1:id==='cake'||how==='stuffed'?11:4);i++)drift(C.x,C.y+1.2,C.z+.4);if(id==='cake')puff(tmp.clone(),40,['#ffd24a','#ff8fab','#8edcc6','#fff'],6);S.near();
    yield*wait(1.3,'bat',{beat:5,reach:.2,nod:-.28,yaw:-.25,eyes:.8});yield*pose();}
  const mouth=v=>cat.bones.head.localToWorld(v.set(0,.04,-.5));
  // ---- the red dot
  function*chase(){let calm=0;for(;;){if(!laser||laserOff>2.5){const dt=yield;calm+=dt;set('sit',{mood:'wild',yaw:.4*Math.sin(time*1.4)});continue;}calm=0;const d=Math.hypot(laser.x-C.x,laser.z-C.z);
      if(d<1.25){yield*turn(Math.atan2(-(laser.x-C.x),-(laser.z-C.z)),.3,9);yield*wait(.16,'eat',{nod:.1,mood:'wild'});const x=laser.x,z=laser.z,k=Math.max(0,1-.55/Math.max(.01,Math.hypot(x-C.x,z-C.z)));let j=k;{const n=room();while(j>0&&n.hit(C.x+(x-C.x)*j,C.z+(z-C.z)*j,C.h)>.03)j-=.1;j=Math.max(0,j);}yield*hop(C.x+(x-C.x)*j,0,C.z+(z-C.z)*j,.3);const hit=laser&&laserOff<.3&&Math.hypot(laser.x-x,laser.z-z)<.75;if(hit){S.pat();S.pick(3+Math.random()*4|0);puff(new T.Vector3(x,.1,z),7,['#ff6a5a','#ffd24a'],2.4);api.onCatch?.();}yield*wait(.42,'bat',{beat:14,nod:-.45,mood:'wild'});}
      else{const lx=laser.x,lz=laser.z,x0=C.x,z0=C.z,go=walk(lx,lz,1);let i=0,done=false;while(i++<60&&laser&&Math.hypot(laser.x-lx,laser.z-lz)<.35&&Math.hypot(lx-C.x,lz-C.z)>1.15){const dt=yield;if(go.next(dt).done){done=true;break;}C.o.mood='wild';}
        if(done&&Math.hypot(C.x-x0,C.z-z0)<.2){yield*turn(Math.atan2(-(lx-C.x),-(lz-C.z)),.3);yield*wait(.35,'bat',{beat:12,nod:-.3,mood:'wild'});}else if(i<2)yield;}}}
  // enough is enough: a hiss, and then her back
  const limit=()=>pet.cross?1.5:10;
  function*hiss(){hissing=1;petting=0;petT=0;back0();yield*down();{const t=C.x>0?1:-1;yield*face(toCam()+.75*t);C.side=t;}S.hiss();api.onHiss?.(pet.cross);puff(tmp.set(C.x,C.y+.9,C.z),8,['#8d93a8','#a3a7ba'],2.6);yield*wait(1.25,'arch',{},q=>{C.o={hiss:Math.min(1,q*7)*Math.min(1,(1.25-q)*6),mood:'angry',lash:1,nod:.12,yaw:-.62*C.side};});
    hissing=0;sulk=8;{const q=room().roomy(clamp(C.x+(C.x>0?-.7:.7),-1.6,1.6),clamp(C.z-1.5,-5.2,-3.6));yield*walk(q.x,q.z,0,.25);}yield*wait(6,'sit',{},q=>{const l=q%3>2.1?1:0;C.o={mood:'angry',lash:1,yaw:l*.75,nod:-.02};});}
  const back0=()=>{love=0;};
  function*petted(){ // enjoys it more the longer it goes on, and ends up on her back
    const lying=C.pose==='sleep';if(!lying&&C.y<.05&&C.pose!=='sit'&&!posing)yield*face(toCam());let next=0,q0=0,back=0;
    while(petting>0||purrV>.05){const dt=yield;if(!posing&&!lying&&petT>limit()){yield*hiss();return;}if(pet.cross&&!posing&&!lying){set('sit',{lash:1,mood:'angry',yaw:.3*Math.sin(time*9),nod:-.05});continue;}love=clamp(love+(petting>0?dt*.3:-dt*.2),0,1.3);if(petting>0&&(next-=dt)<0){next=.42-love*.16;drift(C.x,C.y+1.15,C.z+.35);}
      if(combing>0)set('sit',{eyes:.92,tilt:.3*Math.sin(time*1.6),nod:.2,yaw:.25*Math.sin(time*1.1)});
      else if(!lying&&!posing&&C.y<.05&&(q0+=dt)>.95){ // a second of stroking is all it takes
        const right=C.x>-.2,s=right?1:-1,{x:cx,z:cz}=room().roomy(clamp(C.x,-.6,.4),clamp(C.z,-4.4,-3.2),1.35);S.meow();if(Math.hypot(cx-C.x,cz-C.z)>.25)yield*walk(cx,cz,0,undefined,1); // out on the rug, where nothing is in the way
        yield*face(right?2.6:-2.6);yield*over(s,1);
        yield*squirm(s,()=>{love=clamp(love+(petting>0?.01:-.004),0,1.3);if(petting>0&&Math.random()<.05)drift(C.x,C.y+.9,C.z+.35);back=petting>0?0:back+1/60;return back>1.5||petT>limit();});yield*over(s,0);if(petT>limit()){yield*hiss();return;}yield*wait(.7,'stand',{eyes:.3});yield*face(toCam());q0=-9;}
      else set(lying?'sleep':'sit',{eyes:.92,tilt:.28*Math.sin(time*1.6),nod:.16,yaw:.2*Math.sin(time*1.1)});}
    yield*wait(1.2,lying?'sleep':'sit');}

  // ---- the room by itself
  let time=0,snore=1.5,sleepy=true;const cam={x:0},cp=new T.Vector3(0,5,8),cl=new T.Vector3(0,.9,-4.5);let jump=true,pan=0,shot=null;
  function life(dt){room();
    if(Math.abs(C.roll)>.05||petting>0){const far=(p,q)=>{const dx=p.x-C.x,dz=p.z-C.z,d=Math.hypot(dx,dz)||1;if(d<q){const x=p.x+(dx/d||1)*2.4*dt,z=p.z+dz/d*2.4*dt,k=p===br?.8:.4;if(nav.gap(x,z,1)>=k||nav.gap(x,z,1)>nav.gap(p.x,p.z,1)){p.x=x;p.z=z;}}};far(br,2.1);far(ball.position,1.9);} // room to roll
    // yarn ball
    {const p=ball.position;p.addScaledVector(bv,dt);bv.multiplyScalar(1-1.5*dt);if(C.y<.05&&(C.pose==='walk'||C.pose==='run')){const dx=p.x-C.x+Math.sin(C.h)*.4,dz=p.z-C.z+Math.cos(C.h)*.4,d=Math.hypot(dx,dz)||1;if(d<.95&&bv.length()<1.4)bv.x+=dx/d*9*dt,bv.z+=dz/d*9*dt;} // nudged along by her nose
      {const g=nav.gap(p.x,p.z,1);if(g<.8){const e=.06,gx=nav.gap(p.x+e*2,p.z,1)-nav.gap(p.x-e*2,p.z,1),gz=nav.gap(p.x,p.z+e*2,1)-nav.gap(p.x,p.z-e*2,1),l=Math.hypot(gx,gz);if(l>.01){const nx=gx/l,nz=gz/l,v=bv.x*nx+bv.z*nz;if(g<.38){p.x+=nx*(.38-g);p.z+=nz*(.38-g);if(v<0){bv.x-=1.6*v*nx;bv.z-=1.6*v*nz;}}else bv.x+=nx*dt*1.2,bv.z+=nz*dt*1.2;}}if(p.z>-1.2){p.z=-1.2;bv.z=-Math.abs(bv.z)*.6;}}ball.rotation.x+=bv.z*dt/.34;ball.rotation.z-=bv.x*dt/.34;ballShade.visible=ball.visible;ballShade.position.set(p.x,.03,p.z);}
    // the robot wanders, and turns when it comes near anything
    if(bot.visible){br.t-=dt;if(busy!=='ride'&&br.t<0){br.v=br.v?0:.7;br.t=br.v?rnd(4,9):rnd(3,7);}const ride=busy==='ride',nx=br.x-Math.sin(br.h)*br.v*dt,nz=br.z-Math.cos(br.h)*br.v*dt,need=ride?1.0:.85,g0=nav.gap(br.x,br.z,1),g1=nav.gap(nx,nz,1),c0=Math.hypot(br.x-C.x,br.z-C.z),c1=Math.hypot(nx-C.x,nz-C.z),far=ride||c1>2.1||c1>c0;
      if(nav.gap(nx-Math.sin(br.h)*.45,nz-Math.cos(br.h)*.45,1)<need||nz>-1.9||!far)br.h+=dt*2.2;if((g1>=need||g1>g0)&&(nz<=-1.8||nz<br.z)&&far){br.x=nx;br.z=nz;}bot.position.set(br.x,0,br.z);bot.rotation.y=br.h;}botShade.visible=bot.visible;botShade.position.set(br.x,.031,br.z);
    if(own.fire.visible){flames.forEach((f,i)=>{f.scale.set(1+.2*Math.sin(time*9+i*2),1+.35*Math.sin(time*11+i*1.7)+.15*Math.sin(time*23+i),1);f.rotation.z=.12*Math.sin(time*7+i);});const k=.42+.07*Math.sin(time*8)+.05*Math.sin(time*19);glow.material.opacity=k;spill.material.opacity=k*.8;}
    if(own.tank.visible)fish.forEach((f,i)=>{const a=time*(.5+i*.13)+i*2.1;f.position.x=Math.sin(a)*.82;f.position.y=1.6+i*.19+Math.sin(time*1.4+i)*.05;f.rotation.y=Math.cos(a)>0?0:Math.PI;f.children[0].rotation.y=Math.sin(time*9+i)*.12;});
    for(let i=0;i<34;i++){const u=(i*.618+Math.sin(time*.5+i)*.03)%1,v=(i*.377+time*(.09+.05*(i%3)))%1;FM.makeTranslation(1.9+(u-.5)*2.2,4.8-v*2.7,-D+.09);flake.setMatrixAt(i,FM);}flake.instanceMatrix.needsUpdate=true;
    if(gift.visible){gift.scale.setScalar(1+.05*Math.sin(time*5));gift.rotation.y=.3+.12*Math.sin(time*2.5);}
    for(const f of fl)if(f.l>0){f.l-=dt*(f.z?.42:.75);f.q.position.y+=dt*(f.z?.6:.9);f.q.position.x+=dt*(f.v+Math.sin(time*3+f.v*9)*.3);f.q.scale.setScalar(f.s*Math.min(1,cp.distanceTo(f.q.position)/4.2)*(f.z?1.4-f.l*.7:Math.min(1,(1-f.l)*6))*Math.min(1,f.l*3));if(f.l<=0)f.q.visible=false;}
    for(const q of words)if(q.l>0){q.l-=dt*1.25;q.position.y+=dt*.75;q.position.x+=q.v*dt;const k=.42*Math.min(1,(1-q.l)*9);q.scale.set(k*2.4,k,1);q.material.opacity=Math.min(1,q.l*3);if(q.l<=0)q.visible=false;}
    if(sleepy&&(snore-=dt)<0){snore=3.2;S.snore();drift(2.2,2.7,-6.1,1,.45);}
  }
  // ---- the opening scene: a push, another push, and off it goes
  let film=null,posing='';
  function*mischief(end){
    sleepy=true;vase0();Object.assign(C,{x:.5,y:1.03,z:-6.75,h:-1.95,roll:0});set('sit');shot={p:[-.3,2.4,-2.3],l:[1.05,1.3,-6.7],f:42};jump=true;
    yield*wait(.55,'sit',{yaw:-.1});
    for(let i=0;i<3;i++){set('bat',{beat:12,nod:-.05});let t=0;const x=vase.position.x,z=vase.position.z;S.slide1();while(t<.26){t+=yield;const u=ease(Math.min(1,t/.26));vase.position.x=x+.13*u;vase.position.z=z+.045*u;vase.rotation.z=-.16*Math.sin(u*Math.PI);}yield*wait(i===1?.42:.2,'sit',{yaw:i===1?1.25:0,nod:i===1?.1:-.1});} // a look at the camera before the last one
    let t=0;while(t<.44){t+=yield;const u=t/.44;vase.position.x+=.018;vase.position.y=1.04-1.04*u*u;vase.rotation.z=-2.2*u;C.o={nod:-.35,yaw:-.1};}
    vase.visible=false;S.crash();puff(new T.Vector3(vase.position.x,.3,vase.position.z),26,['#3f7fd0','#8fc0ff','#ff8fab','#ffe08a'],4.2);
    yield*wait(.38,'sit',{mood:'shock'});sleepy=false;S.shout();shot={p:[.1,2.2,-2.2],l:[1.95,1.7,-5.7],f:44,s:1};jump=true;yield*wait(.85,'sit',{mood:'shock'});
    shot={p:[-1.6,1.5,-2.2],l:[.6,1.0,-6],f:52};jump=true;C.h=Math.PI-.7;yield*hop(-.4,0,-4.8,.3);S.meow();let q=0;while(q<.55){const dt=yield;q+=dt;C.h=lerp(C.h,Math.PI-.25,.2);C.x-=Math.sin(C.h)*7*dt;C.z-=Math.cos(C.h)*7*dt;C.ph+=7*dt/3.3;set('run',{duty:.17,speed:1,mood:'shock'});}
    end();}
  const putDown=()=>{if(eating)return;if(held){held.visible=false;held.placed=0;}held=hand=null;};
  const api={g,C,GOODS,DO,act,nav,br,get film(){return film;},get petting(){return petting>0;},get hissing(){return !!hissing;},get sleepy(){return sleepy;},ball,bot,gift,
    show(on){g.visible=on;if(on){vase0();sleepy=true;love=0;C.roll=0;C.y=0;jump=true;pan=0;shot=null;film=null;posing='';hissing=sulk=petT=0;putDown();dot.visible=comb.visible=false;if(!run)Object.assign(C,{x:0,z:-3,h:Math.PI});run=null;}else{purr(0);purrV=0;film=null;shot=null;}},
    stock(fn){has=fn;for(const k in own)own[k].visible=fn(k);},
    try(k){for(const q in own)own[q].visible=has(q)||q===k;focus=k;},
    leave(){focus=null;api.stock(has);},
    arrive(k){act(DO[k]?k:'sit');const[x,z]=AT[k];puff(new T.Vector3(x,1,z),30,['#ffd24a','#ff8fab','#8edcc6','#fff'],5);S.buy();},
    pet(){if(film||hissing||absent)return;if(sulk>0&&!posing){sulk=0;run=hiss();return;}if(petting<=0&&purrV<.05){if(busy==='ride'){busy='';br.v=0;}run=petted();}petting=.4;},
    call(x,z){if(film||petting>0||absent)return;act(function*(){const q=room().roomy(clamp(x,-3.2,3.2),clamp(z,-8,-1.7),1.05);yield*walk(q.x,q.z,Math.hypot(q.x-C.x,q.z-C.z)>2.2,undefined,1);yield*face(toCam());yield*wait(4,'sit');});},
    spots(){const l=[['eat',{x:3.3,z:-3.6},.2],['box',{x:2.3,z:-1.9},.4],['look',{x:1.9,z:-8.9},3.4]];for(const k in own)if(own[k].visible&&DO[k])l.push([k,own[k].position,{tree:2,tower:1.6,tank:1.7,fire:1,post:1,nip:.6}[k]||.3]);if(has('bed'))l.push(['nap',own.bed.position,.3]);return l;},
    quiet(){think.visible=false;},
    // moved out: the room goes on without her. Back again: in through the front, tail up
    set away(v){if(v===absent)return;absent=v;holder.visible=!v;if(!v){Object.assign(C,{x:.2,z:.2,y:0,h:0,roll:0});act(function*(){yield*walk(0,-3.4);yield*face(Math.PI);S.meow();yield*wait(3,'sit');});}},get away(){return absent;},set packed(v){bag.visible=v;},
    // ---- care
    set care(p){const was=pet.asleep;pet=p;if(p.asleep!==was&&!film&&!posing)act('rest');dirt.forEach((o,i)=>o.visible=p.clean<72-i*7);},
    hold(id){if(eating)return false;putDown();held=food[id];held.visible=true;hand=new T.Vector3();return true;},
    move(cam,nx,ny){if(!hand)return;tmp.set(nx,ny,.5).unproject(cam).sub(cam.position);const k=(C.z+.95-cam.position.z)/tmp.z;hand.copy(cam.position).addScaledVector(tmp,k);if(!held.placed){held.position.copy(hand);held.placed=1;}},
    near(){return hand&&hand.distanceTo(mouth(tmp))<.55;},putDown,get eating(){return eating;},
    feed(id,how,cam){if(eating)return;if(!held){held=food[id];tmp.set(0,-1.1,.5).unproject(cam).sub(cam.position);held.position.copy(cam.position).addScaledVector(tmp,(C.z+1.2-cam.position.z)/tmp.z);}held.placed=0;eating=true;run=eat(id,how);},
    comb(cam,nx,ny,on){comb.visible=!!on;if(!on)return;tmp.set(nx,ny,.5).unproject(cam).sub(cam.position);comb.position.copy(cam.position).addScaledVector(tmp,(C.z+.75-cam.position.z)/tmp.z);combing=.3;},
    tuft(){puff(comb.position,2,['#8d93a8','#a3a7ba','#c4c8d8'],1.8);},
    point(x,z){if(x===undefined){laserOff=Math.max(laserOff,.31);return;}laser={x:clamp(x,-3,3),z:clamp(z,-6.6,-1.5)};laserOff=0;},
    pan(d){pan=clamp(pan+d,-3.4,3.4);},
    play(end){film=mischief(()=>{film=null;end();});},
    skip(end){film=null;shot=null;jump=true;sleepy=true;vase0();run=null;C.y=0;Object.assign(C,{x:0,z:-3.4,h:Math.PI});end();},
    // t: seconds; view: '' room, 'cat' close to Muffin (wardrobe)
    draw(dt,now,camera,view){time=now;const port=camera.aspect<.8;life(dt);
      if(film)film.next(dt);else if(!absent){if(!run)run=posing==='laser'?chase():posing?pose():next();if(run.next(dt).done)run=null;}
      if(!film&&(view||'')!==posing){if(eating){eating=false;if(held){held.visible=false;held.scale.setScalar(1.15);}held=hand=null;}putDown();posing=view||'';C.roll=0;if(posing){busy='';act(posing==='laser'?chase:pose);}else run=null;}
      petting-=dt;combing-=dt;sulk-=dt;petT=petting>0?petT+dt:Math.max(0,petT-dt*.6);laserOff+=dt;{const near=!!view&&view!=='laser';ball.visible=!near&&!film&&has('yarn');bot.visible=!near&&!film&&has('robot');gift.position.x=near?-9:-1.5;}dot.visible=view==='laser'&&!!laser&&laserOff<.4;if(laser)dot.position.set(laser.x+rnd(-.01,.01),.05,laser.z);if(view!=='comb')comb.visible=false;else comb.rotation.z=Math.sin(time*2)*.05;
      if(hand&&held&&!eating){held.position.lerp(hand,damp(24,dt));held.rotation.y=Math.sin(time*2)*.4;if(C.pose==='sit'){mouth(headAt);C.o={yaw:clamp((held.position.x-headAt.x)*.75,-.75,.75),nod:clamp((held.position.y-headAt.y)*.5,-.5,.45),mood:'wild'};}}else if(held)held.rotation.y=.35;
      if(!film&&pet.cross&&!pet.asleep&&C.pose!=='sleep'&&!C.o.mood)C.o={...C.o,mood:'angry',lash:1};
      if(!film&&!petting&&pet.tired&&C.pose!=='sleep')C.o={...C.o,eyes:Math.max(C.o.eyes||0,.42)};
      {const k=!film&&!view&&!pet.asleep&&petting<=0&&!absent?pet.want:'';if(k&&k!==thought&&thinkOf(k))thought=k;const on=!!k&&k===thought;think.visible=on;if(on){const s=.95+.04*Math.sin(time*3);think.scale.set(s,s,1);think.position.set(C.x+.72,C.y+2.12+.04*Math.sin(time*2),C.z+.3);}}
      purrV=lerp(purrV,petting>0&&!(pet.cross&&!posing)&&!hissing?1:0,damp(petting>0?4:1.4,dt));purr(purrV*(.55+love*.35));
      holder.position.set(C.x,C.y,C.z);holder.rotation.set(0,C.h,0);cat.group.rotation.set(0,0,C.roll*1.75);cat.group.position.set(-Math.sin(clamp(C.roll,-1,1)*1.5)*-.62,Math.abs(C.roll)*.42,0);cat.group.scale.setScalar(1.25);cat.fat=pet.fat;cat.uni.uF.value=1;{const f=cat.uni.uPuff;f.value=lerp(f.value,hissing?1.75:pet.cross?1.18:1+love*.12,damp(hissing?14:4,dt));}cat.eyeGlow.copy(hue('#ff8a00')).multiplyScalar(.75);cat.pose(C.pose,C.ph,time,{dt,...C.o});
      if(C.roll){const a=Math.abs(C.roll*1.75),k=ease(Math.min(1,a/.9));cat.group.position.y=0;holder.updateMatrixWorld(true);let lo=9;for(const[b,x,y,z,q]of REST){lo=Math.min(lo,cat.bones[b].localToWorld(tmp.set(x,y,z)).y-q);}cat.group.position.y=k*(C.y+.03-lo);} // whatever is lowest, head, back or tail, rests on the floor
      catShade.visible=!absent&&(C.y<.5||C.pose==='sleep'&&C.y<.6);{const o=cat.group.position.x;catShade.position.set(C.x+Math.cos(C.h)*o-Math.sin(C.h)*(C.roll?.12:0),C.y+.035,C.z-Math.sin(C.h)*o-Math.cos(C.h)*(C.roll?.12:0));}catShade.rotation.y=C.h;catShade.scale.set(1.8,1,C.pose==='walk'||C.pose==='run'||C.pose==='eat'?2.7:2.2);
      const wake=!sleepy;her.visible=true;her.scale.setScalar(1);her.position.set(2.75-(wake?.8:.0),wake?0:.02,-6.7+(wake?1.1:.02));her.rotation.set(0,Math.PI-.62,0);lady.hide=wake?0:9;lady.pose(wake?'leap':'sleep',time);herShade.visible=wake;herShade.position.set(her.position.x,.021,her.position.z);
      actor.uSeg.value.identity();actor.uLen.value=8;actor.uS0.value=0;light(actor,HOME_THEME,1);actor.uLamp.value.lerp(hue('#e6ecff'),.35);mats.halo.color.copy(hue(HOME_THEME.lamp));U.uTime.value=time;U.uKey.value.set(C.x-1.2,3.6,C.z+3.2);
      // camera
      let p,l,f;if(shot){p=shot.p;l=shot.l;f=shot.f+(port?12:0);}
      else if(focus){const[x,z]=AT[focus],tall={tree:2.2,tower:1.7,tank:1.5,fire:1.6,post:1.1}[focus]||.6;p=[x*.55,tall+2.4,z+(port?8:6.4)];l=[x*.94,tall-(port?.9:.3),z];f=port?50:44;if(focus==='tank'){p=[port?1.6:.4,3.0,-2.4];l=[-3.2,port?1.0:1.4,-5.1];}}
      else if(view==='laser'){p=[0,port?7.4:5.6,port?5.2:3.6];l=[0,.2,port?-3.9:-4];f=port?56:48;}
      else if(view){const low=!port&&(view==='feed'||view==='cat');p=[(hand?0:Math.sin(time*.3)*.6),low?1.5:1.75,-3.6+(port?6:low?7:4.8)];l=[0,low?-.55:view==='cat'?.6:port?.62:.8,-3.6];f=port?50:42;}
      else{const k=petting>0||purrV>.3||hissing?1:0;far=lerp(far,k,damp(2.2,dt));far>.02&&k&&(pan*=1-damp(3,dt));const tx=clamp(C.x*(C.y>1?.9:port?.85:.45)+pan,-3.2,3.2),lie=Math.min(1,Math.abs(C.roll)); // stroking: Muffin herself is what the camera looks at
       p=[lerp(tx*.85,C.x*.94,far),lerp(port?4.9:4.1,C.y+2.7+lie*1.5,far),lerp(port?6.6:5.4,C.z+(port?5.5:4.5),far)];l=[lerp(tx,C.x-Math.sin(C.h)*.6*lie-(port?.2:0),far),lerp((port?1.15:1.2)+(C.y>1?C.y*.5:0),C.y+(port?.45:.7)-lie*.25,far),lerp(-5,C.z,far)];f=port?lerp(52,44,far):44;}
      const k=jump?1:damp(3.4,dt);cp.lerp({x:p[0],y:p[1],z:p[2]},k);cl.lerp({x:l[0],y:l[1],z:l[2]},k);camera.position.copy(cp);if(shot?.s)camera.position.add({x:rnd(-.05,.05),y:rnd(-.05,.05),z:0});camera.lookAt(cl);if(Math.abs(camera.fov-f)>.05){camera.fov=jump?f:lerp(camera.fov,f,k);camera.updateProjectionMatrix();}cam.x=cp.x;jump=false;
    }};
  return api;
}
