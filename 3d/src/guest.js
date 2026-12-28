// A second cat in the room: somebody else's Muffin, sent by a link. He finds his own way with the same map of the room, and
// some things the two of them do together: noses first, then chases, a boxing match, a nap side by side.
import * as T from 'three';
import {part} from './world.js';
import {lit} from './light.js';
import {S} from './sound.js';
const PI=Math.PI,TAU=PI*2,rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),wrap=a=>a-TAU*Math.round(a/TAU),pick=a=>a[Math.random()*a.length|0];
export function makeGuest(k){
  const{C,nav,room,Q,SIZE,STRIDE,scene}=k;let cat=null,holder=null,shade=null,run=null,time=0,here=false,since=0,going=false,purr=0,duet='',hats=null;
  const G={x:0,z:2,y:0,h:0,ph:0,pose:'sit',o:{},fat:0};const my=Object.create(nav);my.discs=[];
  const map=()=>{room();my.discs=[...nav.discs.filter(q=>q!==me),[C.x,C.z,C.y>.05?0:.24]];return my;},me=[0,0,.3];
  const set=(p,o={})=>{G.pose=p;G.o=o;};
  function*wait(t,p,o,each){if(p)set(p,o);let q=0;while(q<t){const dt=yield;q+=dt;each?.(q,dt);}}
  function*turn(h,w=3.4){for(let i=0;i<120;i++){const a=wrap(h-G.h);if(Math.abs(a)<.05)break;const dt=yield;set('walk',{duty:.2,speed:.4});G.ph+=dt*w*.32;G.h+=clamp(a,-w*dt,w*dt);}G.h=h;}
  function*walk(x,z,fast,h,exact){const n=map();if(!exact){const q=n.near(x,z,h);x=q.x;z=q.z;}const way=yield*n.path(G.x,G.z,G.h,x,z,h);
    for(const[a,b,back]of way)for(let g=0;g<500;g++){const dx=a-G.x,dz=b-G.z,d=Math.hypot(dx,dz);if(d<.05)break;const t=Math.atan2(-dx,-dz)+(back?PI:0),e=wrap(t-G.h);if(Math.abs(e)>(fast?1.2:.8)&&d>.07){yield*turn(t,fast?8:3.4);continue;}
      const dt=yield;G.h+=clamp(e,-(fast?9:5)*dt,(fast?9:5)*dt);const v=(back?.5:fast?3.7:.9)*Math.max(.25,Math.cos(e)),s=Math.min(d,v*dt);G.x+=dx/d*s;G.z+=dz/d*s;G.ph+=back?-s/STRIDE:s/(fast?3*Q:STRIDE);set(fast&&!back?'run':'walk',{duty:.2,speed:.4});}
    if(h!==undefined)yield*turn(h);}
  const cam=()=>PI+rnd(-.5,.5),to=q=>Math.atan2(G.x-q.x,G.z-q.z);
  // ---- on his own
  const SOLO={
    *sit(){const q=map().roomy(rnd(-1.8,1.6),rnd(-4.8,-2.4));yield*walk(q.x,q.z);yield*turn(cam());yield*wait(rnd(4,7),'sit',{yaw:rnd(-.3,.3)});},
    *loaf(){const q=map().roomy(rnd(-1.6,1.2),rnd(-4.8,-2.8));yield*walk(q.x,q.z);yield*turn(cam());yield*wait(rnd(6,10),undefined,undefined,q=>set('loaf',{eyes:.45+.4*Math.sin(q*.5)}));},
    *wash(){yield*turn(cam());let f=0;yield*wait(rnd(4,6),undefined,undefined,(q,dt)=>{f=Math.min(1,f+dt);set('wash',{side:1,face:.5+.5*Math.sin(q*1.4),eyes:.7});});},
    *look(){const q=map().near(rnd(-1.4,-.4),-5.4);yield*walk(q.x,q.z);yield*turn(Math.atan2(G.x+1.25,G.z+8.6));yield*wait(rnd(4,7),'sit',{nod:.12,mood:'wild'});}};
  // ---- the two of them. host is run in his script, guest in ours; each waits for the other to be there
  const pair=(x,z,d=.98)=>{const q=room().roomy(x,z,1);return[{x:q.x-d/2,z:q.z,h:-PI/2},{x:q.x+d/2,z:q.z,h:PI/2}];}; // facing each other across the point
  function*meet(name,x,z,mine,his,d){if(!k.free())return false;const[a,b]=pair(x,z,d);let there=false,off=false;k.act(function*(){k.name(name);yield*k.walk(a.x,a.z,0,a.h,1);there=true;while(!G.there&&!off)yield*k.wait(.2,'sit',{mood:'wild'});if(!off)yield*his(a,()=>off);});
    G.there=false;duet=name;yield*walk(b.x,b.z,0,b.h,1);G.there=true;let t=0;while(!there&&t<9){t+=yield;set('sit',{mood:'wild'});if(k.doing()!==name){off=true;break;}}if(!there){off=true;duet='';return false;}yield*mine(b);duet='';return true;}
  const DUO={
    // noses: how cats say good day
    *nose(){return yield*meet('nose',-.2,-3.4,function*(b){yield*wait(.5,'stand',{nod:0});yield*wait(1.9,'stand',{nod:-.05,yaw:0,eyes:.2,mood:'wild'});S.brrt();k.heart(G.x-.45,.75,G.z+.1);yield*wait(1.2,'sit',{eyes:.5,tilt:.2});},function*(){yield*k.wait(.5,'stand');yield*k.wait(1.9,'stand',{nod:-.05,eyes:.2,mood:'wild'});yield*k.wait(1.2,'sit',{eyes:.5,tilt:-.2});},1.06);},
    *bout(){return yield*meet('bout',.1,-3.3,function*(){for(let i=0;i<3;i++){yield*wait(.7,'sit',{mood:'wild',nod:.05});yield*wait(.6,'bat',{beat:12,nod:.05,mood:'wild'});S.pat();}yield*wait(.7,'arch',{hiss:.2,mood:'angry'});yield*wait(1.4,'sit',{mood:'shock'});},function*(){for(let i=0;i<3;i++){yield*k.wait(.35,'sit',{mood:'wild'});yield*k.wait(.6,'bat',{beat:13,nod:.05,mood:'wild'});S.pat();yield*k.wait(.35,'sit',{mood:'wild'});}S.meow();yield*k.wait(.7,'sit',{mood:'shock'});yield*k.wait(1.4,'sit',{nod:.1});},.98);},
    // round and round the rug, first one behind, then the other
    *chase(){if(!k.free())return false;const L=[];let a=rnd(0,6);for(let i=0;i<7;i++){a+=rnd(1.2,2.1);L.push([clamp(Math.sin(a)*2,-2.2,2),clamp(-4+Math.cos(a)*1.5,-5.6,-2.5)]);}const first=Math.random()<.5;duet='chase';S.brrt();
      k.act(function*(){k.name('chase');if(!first)yield*k.wait(.55,'creep',{low:1,wig:1,mood:'wild'});for(const[x,z]of L){const q=room().near(x,z);yield*k.walk(q.x,q.z,1);}yield*k.wait(2,'sit',{mood:'wild'});});
      if(first)yield*wait(.55,'creep',{low:1,wig:1,mood:'wild'});for(const[x,z]of L){const q=map().near(x+rnd(-.4,.4),z+rnd(-.4,.4));yield*walk(q.x,q.z,1);}S.meow();yield*wait(2,'sit',{mood:'wild'});duet='';return true;},
    *nap(){return yield*meet('nap2',-.1,-4.1,function*(){yield*turn(PI-.5);yield*wait(rnd(10,14),'sleep',{});yield*wait(1,'sit',{eyes:.5});},function*(){yield*k.turn(PI+.5);yield*k.wait(rnd(11,15),'sleep',{});yield*k.wait(1,'sit',{eyes:.5});},.86);}};
  function*first(){yield*walk(.5,-2.2,0,undefined,1);yield*turn(PI*.9);S.meow();yield*wait(1.2,'sit',{mood:'wild',nod:.12});for(let i=0;i<4&&!(yield*DUO.nose());i++)yield*wait(1.5,'sit',{mood:'wild'});
    const q=map().roomy(.2,-2.7,.7);yield*walk(q.x,q.z);yield*turn(PI);yield*wait(.5,'eat',{nod:-.3});k.gift(G.x-Math.sin(G.h)*.5,G.z-Math.cos(G.h)*.5);yield*wait(2.4,'sit',{nod:.12,mood:'wild'});yield*life();}
  function*life(){let last='';for(;;){const t=pick(['chase','bout','nap','sit','loaf','wash','look','chase','sit'].filter(q=>q!==last));last=t;if(DUO[t]){if(!(yield*DUO[t]()))yield*SOLO.sit();}else yield*SOLO[t]();}}
  function*stroked(){let n=0;yield*turn(PI);while(purr>0){const dt=yield;if((n-=dt)<0){n=.5;k.heart(G.x,G.y+.72,G.z+.2);}set('sit',{eyes:.9,tilt:.3*Math.sin(time*1.6),nod:.12});}yield*life();}
  function*away(done){going=true;yield*turn(cam());S.meow();yield*wait(.9,'sit',{nod:.16,mood:'wild'});yield*walk(.6,.5,0,undefined,1);yield*turn(PI);for(let i=0;i<50;i++){const dt=yield;G.z+=1.1*dt;G.ph+=1.1*dt/STRIDE;set('walk',{duty:.2,speed:.4});}here=false;going=false;holder.visible=false;shade.visible=false;done?.();}
  return{G,get here(){return here;},get going(){return going;},get duet(){return duet;},get for(){return here?time-since:0;},disc:()=>here&&G.z<.9?(me[0]=G.x,me[1]=G.z,me):null,
    come(o,now){if(!cat){cat=k.make();holder=new T.Group();holder.add(cat.group);k.parent.add(holder);shade=k.shade();
        const m=new T.Mesh(new T.TorusGeometry(.25,.04,10,26),lit({color:'#2a6b74',gloss:.25,rim:.04,amb:1.4}));m.scale.set(1.04,1.04,1.2);m.rotation.x=.95;const cp=cat.bones.chest;m.position.set(0,.11,-.26);cp.add(m);hats=k.hats();for(const id in hats){hats[id].visible=false;cat.bones.head.add(hats[id]);}}
      for(const id in hats)hats[id].visible=id===o.hat;Object.assign(G,{x:.6,z:1.6,y:0,h:0,ph:0,fat:o.fat||0});holder.visible=true;here=true;going=false;since=now;duet='';run=first();},
    leave(done){if(here&&!going)run=away(done);},gone(){here=going=false;duet='';if(holder){holder.visible=false;shade.visible=false;}},
    pet(){if(!here||going)return false;if(purr<=0&&!duet)run=stroked();purr=.8;return true;},
    draw(dt,t,near){time=t;if(!here)return;purr-=dt;if(run?.next(dt).done)run=life();holder.position.set(G.x,G.y,G.z);holder.rotation.set(0,G.h,0);cat.group.scale.setScalar(SIZE);cat.fat=G.fat;cat.uni.uF.value=1;cat.look(true,near?6:4);cat.eyeGlow.copy(k.eye);cat.pose(G.pose,G.ph,t,{dt,...G.o});cat.tone(k.actor);shade.visible=true;shade.position.set(G.x,.034,G.z);shade.rotation.y=G.h;}};
}
