// What a cat does with her day besides hunting: washes herself, stretches, kneads, rubs her chin on the furniture, folds
// herself into a loaf, sits on whoever is asleep, pushes things off tables, and uses her tray. Every habit is a small script
// like those in home.js; `k` hands over the tools they are written with.
import * as T from 'three';
import {part,prop} from './world.js';
import {cut} from './light.js';
import {S} from './sound.js';
import {RoundedBoxGeometry} from './rbox.js';
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>x*x*(3-2*x);
const box=(x,y,z,r=.06)=>new RoundedBoxGeometry(x,y,z,2,r),sph=(r,a=10,b=7)=>new T.SphereGeometry(r,cut(a),cut(b)),cyl=(a,b,h,s=16)=>new T.CylinderGeometry(a,b,h,cut(s));
export const FULL=4; // so many visits and she thinks twice

// the tray: enamel green, a rim, sand, a scoop hanging on the side. What lies in the sand are lumps under a little sand
export function makeTray(dress){
  const g=new T.Group(),A='#5f7f74',B='#4c675e';
  g.add(dress(prop({shiny:[part(box(1.5,.34,.07,.03),A,[0,.19,.52]),part(box(1.5,.34,.07,.03),A,[0,.19,-.52]),part(box(.07,.34,1.1,.03),A,[-.74,.19,0]),part(box(.07,.24,1.1,.03),A,[.74,.14,0]),part(box(1.52,.05,1.1,.02),B,[0,.03,0]),
    part(box(1.58,.05,.13,.02),'#e4dfd2',[0,.37,.53]),part(box(1.58,.05,.13,.02),'#e4dfd2',[0,.37,-.53]),part(box(.13,.05,1.16,.02),'#e4dfd2',[-.75,.37,0]),part(box(.13,.05,1.16,.02),'#e4dfd2',[.75,.27,0])]})));
  // sand, not quite level
  const s=new T.PlaneGeometry(1.42,.98,cut(18),cut(12)).rotateX(-Math.PI/2),p=s.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i);p.setY(i,.17+.022*Math.sin(x*7+1)*Math.cos(z*9)+.015*Math.sin(x*17+z*13));}s.computeVertexNormals();
  g.add(dress(prop({fabric:[part(s,'#cdbf9f')]})));
  const spots=[[-.36,-.18],[.2,.2],[-.08,.12],[.42,-.22],[-.5,.24],[.05,-.28]],lumps=spots.map(([x,z],i)=>{const o=dress(prop({fabric:[part(sph(.085),'#a08a62',[0,0,0],[0,i,0],[1.25,.62,1]),part(sph(.06),'#8f7a55',[.08,.01,.04],[0,0,0],[1,.7,1])]}));o.position.set(x,.2,z);o.rotation.y=i*1.7;o.visible=false;g.add(o);return o;});
  const scoop=dress(prop({shiny:[part(box(.3,.025,.3,.01),'#c9a23c',[0,0,0]),part(box(.3,.1,.025,.01),'#c9a23c',[0,.045,.14]),...[-1,1].map(q=>part(box(.025,.1,.3,.01),'#c9a23c',[q*.14,.045,0])),part(cyl(.028,.028,.42,8),'#8a5a34',[0,.1,.34],[1.2,0,0])]}));g.add(scoop);
  const rest=()=>{scoop.position.set(.93,.12,.1);scoop.rotation.set(0,1.2,1.35);};rest();
  // a smell, as in the comics: three wavy threads
  const air=[0,1,2].map(i=>{const pts=[];for(let k=0;k<=14;k++)pts.push(new T.Vector3(Math.sin(k*.85)*.07,k*.055,0));const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),cut(22),.014,5),new T.MeshBasicMaterial({color:'#9fae6a',transparent:true,opacity:0,depthWrite:false}));m.position.set(-.36+i*.36,.35,0);m.renderOrder=5;g.add(m);return m;});
  let n=0;return{g,lumps,scoop,rest,get n(){return n;},
    set(k){n=clamp(k|0,0,lumps.length);lumps.forEach((o,i)=>{o.visible=i<n;if(i<n)o.position.y=.2;});},
    // takes away the lump under the scoop; true if there was one
    take(x,z){for(const o of lumps)if(o.visible&&Math.hypot(o.position.x-x,o.position.z-z)<.2){o.visible=false;n--;return o;}return null;},
    step(t){const k=clamp((n-2)/2,0,1);air.forEach((m,i)=>{const u=(t*.22+i*.33)%1;m.visible=k>0;m.position.y=.32+u*.55;m.material.opacity=k*.55*Math.sin(u*Math.PI);m.scale.set(1+u*.5,1,1);});}};
}

export function makeHabits(k){
  const Q=k.Q,{C,set,wait,walk,face,turn,beside,hop,down,toCam,room,cat,drift,puff,purrFor}=k,H={};
  const lick=(t,side)=>{let n=.2;return wait(t,'wash',{side,face:0,eyes:.55},q=>{if(q>n){n+=.57;S.lick();}});};
  function*wash(side,rounds){ // lick the paw, three strokes over the face, again, then the other paw
    for(let i=0;i<rounds;i++){yield*lick(rnd(1,1.7),side);let f=0;yield*wait(rnd(1.4,2.1),undefined,undefined,(q,dt)=>{f=Math.min(1,f+dt*3.4);set('wash',{side,face:ease(f),eyes:.92});});}}
  // the whole toilet, in the order cats keep to: face, flank, and last of all the leg goes up
  H.groom=function*(){const q=room().roomy(clamp(C.x,-1.6,1.4),clamp(C.z,-5,-2.4));if(Math.hypot(q.x-C.x,q.z-C.z)>.3)yield*walk(q.x,q.z);yield*face(toCam()+rnd(-.5,.5));const s=Math.random()<.5?1:-1;
    yield*wash(s,2);if(Math.random()<.6)yield*wash(-s,1);let n=.1;yield*wait(rnd(2.2,3.4),'flank',{side:s,eyes:.5},q=>{if(q>n){n+=.7;S.lick();}});
    if(Math.random()<.65){n=.1;yield*wait(rnd(2.4,3.6),'leg',{side:-s,eyes:.3},q=>{if(q>n){n+=.74;S.lick();}});yield*wait(1.3,'leg',{side:-s,mood:'shock',yaw:0});} // somebody is watching
    k.onWash?.();yield*wait(1.6,'sit',{eyes:.4});};
  // front half down, a yawn, then one hind leg after the other
  H.stretch=function*(){if(C.y>.05)yield*down();let q=0,said=0;while(q<2.3){q+=yield;const u=ease(clamp(q/.6,0,1))*ease(clamp((2.3-q)/.4,0,1)),y=ease(clamp((q-.5)/.4,0,1))*ease(clamp((1.9-q)/.4,0,1));set('stretch',{k:u,hiss:y*.85,eyes:.4+.6*y,nod:.35*y});if(q>.45&&!said){said=1;S.yawn();}}q=0;while(q<1.1){q+=yield;set('stretch',{back:Math.sin(Math.min(1,q/1.1)*Math.PI),nod:.1});}yield*wait(.5,'stand');};
  // paws like in the first weeks of her life: left, right, left, on anything soft
  function*knead(t){let n=0;purrFor(t+1);yield*wait(t,'knead',{eyes:.75,nod:-.12},q=>{if(q>n){n+=.68;S.knead();}});}
  H.knead=function*(){const b=k.has('bed');if(b){const[x,z]=k.at('bed');yield*beside(...k.before('bed',2.1),x,z);yield*hop(x,.18*Q,z);yield*turn(Math.PI-.7);}else{const q=room().roomy(-.4,-3.9);yield*walk(q.x,q.z);yield*face(toCam()+.5);}yield*knead(rnd(4,6));yield*wait(rnd(6,10),'loaf',{eyes:.8});if(b)yield*down();};
  H.loaf=function*(){const q=room().roomy(rnd(-1.4,1),rnd(-4.6,-2.6));yield*walk(q.x,q.z);yield*face(toCam()+rnd(-.7,.7));yield*wait(rnd(8,14),undefined,undefined,q=>set('loaf',{eyes:.45+.4*Math.sin(q*.5),yaw:.25*Math.sin(q*.33)}));yield*wait(.8,'stand');};
  // leaves her scent: cheek first, along the whole side, and the tail hooks round
  H.rub=function*(){const L=[[2.3,-5.6,3.0,-5.9],[.2,-5.95,.75,-6.6],[...k.before('carton',1.5),...k.at('carton')],[...k.before('post',1.1),...k.at('post')]].filter((q,i)=>i<3||k.has('post')),[x,z,tx,tz]=L[Math.random()*L.length|0];yield*beside(x,z,tx,tz);const s=Math.random()<.5?1:-1;yield*turn(C.h+s*1.25);let n=0;purrFor(3);
    yield*wait(2.6,undefined,undefined,(q,dt)=>{const w=Math.sin(q*2.6);const a=C.h,nx=C.x-Math.sin(a)*.2*w*dt*1.6,nz=C.z-Math.cos(a)*.2*w*dt*1.6;if(room().hit(nx,nz,a)<.08){C.x=nx;C.z=nz;C.ph+=Math.abs(w)*dt*.7;}set('walk',{duty:.2,speed:.3,tilt:-s*.42,yaw:-s*.5,turn:-s*.45,eyes:.85});if(q>n){n+=1.1;S.rub();}});drift(C.x,C.y+1.1,C.z+.3);yield*wait(1.1,'sit',{eyes:.6});};
  // onto the lap of whoever sleeps in the armchair
  H.lap=function*(){if(!k.seat())return;const[x,y,z]=k.lap;yield*beside(1.75,-6.1,x,z);yield*wait(.7,'sit',{nod:.25,yaw:-.1});if(!k.seat())return;k.onLap();yield*wait(.4,'sit',{nod:.3});yield*hop(x,y,z,.45);yield*turn(Math.PI-.5);yield*knead(3.4);k.stroke(true);yield*wait(rnd(12,18),'sleep',{});k.stroke(false);yield*wait(1.2,'sit',{eyes:.5});yield*down();yield*H.stretch();};
  // the long end of the sofa, on the throw
  H.sofa=function*(){const[x,y,z]=k.couch;yield*beside(2.35,-5.7,x,z);yield*wait(.6,'sit',{nod:.25});yield*hop(x,y,z,.42);yield*turn(Math.PI-.45);const r=Math.random();if(r<.35){yield*knead(rnd(3,5));yield*wait(rnd(9,15),'sleep',{});}else if(r<.65){yield*wash(1,2);yield*wait(rnd(5,8),'loaf',{eyes:.8});}else yield*wait(rnd(9,14),undefined,undefined,q=>set('loaf',{eyes:.4+.45*Math.sin(q*.5),yaw:.45*Math.sin(q*.35)}));yield*wait(1,'sit',{eyes:.5});yield*down();yield*H.stretch();};
  // television. Birds and fish are worth a paw; anything else is best watched by sitting in front of it
  H.tv=function*(){const x=-1.25,z=-8.32;yield*beside(x+.2,-5.6,x,z);yield*wait(rnd(2,3.5),'sit',{nod:.12,mood:'wild'});if(k.telly.lively&&Math.random()<.6){S.chatter();yield*wait(1.2,'sit',{nod:.1,hiss:.2,mood:'wild'});}yield*beside(x+.1,-7.6,x,z);yield*hop(x,.82,z,.4);yield*turn(k.telly.lively?0:Math.PI-.2);
    if(k.telly.lively){for(let i=0;i<3;i++){yield*wait(rnd(.5,1.1),'creep',{low:.8,wig:.6,mood:'wild',yaw:.3*Math.sin(i*2)});let n=.1;yield*wait(.7,'bat',{beat:12,nod:.15,mood:'wild'},q=>{if(q>n){n+=.3;S.pat();}});}yield*turn(Math.PI-.2);}
    k.watched();yield*wait(rnd(5,8),undefined,undefined,q=>set('sit',{eyes:.2+.2*Math.sin(q),yaw:.3*Math.sin(q*.7)}));yield*down();};
  // whatever is being read has to be lain on
  H.news=function*(){if(!k.reads())return;const[x,y,z]=k.lap;yield*beside(1.75,-6.1,x,z);yield*wait(1,'sit',{nod:.32,yaw:-.1,mood:'wild'});let n=.1;yield*wait(.9,'bat',{beat:10,nod:.25},q=>{if(q>n){n+=.42;S.pat();}});if(!k.reads())return;k.onLap();yield*wait(.4,'sit',{nod:.3,mood:'wild'});yield*hop(x,y+.03,z,.45);yield*turn(Math.PI-.5);yield*wait(1.6,'sit',{nod:.05});k.stroke(true);yield*wait(rnd(11,17),undefined,undefined,q=>set('loaf',{eyes:.5+.45*Math.sin(q*.6),yaw:.2*Math.sin(q*.4)}));k.stroke(false);yield*wait(1,'sit',{eyes:.5});yield*down();yield*H.stretch();};
  // the vase again. She looks at you before every push; a tap on her in time and she thinks better of it
  H.vase=function*(){const v=k.vase;if(!v.visible||!v.home)return;yield*beside(.4,-5.3,.45,-6.6);yield*hop(.52,k.top,-6.62);yield*turn(-1.75);k.tempt(true);
    for(let i=0;i<4;i++){yield*wait(rnd(1,1.5),'sit',{yaw:-1.05,nod:.05,mood:i>1?'wild':''});if(k.caught()){k.tempt(false);yield*wait(.4,'sit',{mood:'shock',yaw:-1});S.meow();yield*wait(2.2,'wash',{side:1,face:0,eyes:.5});yield*down();return;}
      let t=0;const x=v.position.x,z=v.position.z;set('bat',{beat:12,nod:-.05});S.slide1();while(t<.26){t+=yield;const u=ease(Math.min(1,t/.26));v.position.x=x+.115*u;v.position.z=z+.035*u;v.rotation.z=-.15*Math.sin(u*Math.PI);}}
    k.tempt(false);k.smash();yield*wait(1.3,'sit',{mood:'shock',nod:-.3,yaw:-.3});yield*down();yield*walk(-.6,-3.4,1);yield*face(toCam());yield*wait(2.5,'loaf',{eyes:.3});}; // it was not me
  // brings the paper ball and lays it down in front of you
  H.fetch=function*(){const p=k.paper;if(!p.g.visible)return;yield*beside(p.p.x-.12,p.p.z,p.p.x,p.p.z);yield*wait(.35,'eat',{nod:-.35});k.carry(p);const q=room().roomy(clamp(k.eyeX()*.5,-1,1),-2.2);yield*walk(q.x,q.z);yield*face(toCam());yield*wait(.35,'eat',{nod:-.3});k.carry(null);p.p.set(C.x-Math.sin(C.h)*.75*Q,.075,C.z-Math.cos(C.h)*.75*Q);p.v.set(0,0,0);S.meow();k.say('Muffin topu getirdi, bir daha at');yield*wait(5,'sit',{nod:.12,mood:'wild'});};
  // ---- the tray. In, a hole, turn round, the thousand-yard stare, turn again, bury it, out of there as fast as possible
  H.tray=function*(){const t=k.tray,{x,z}=t.g.position;k.onTray?.('go');yield*beside(...k.before('tray',1.5),x,z);yield*wait(.7,'eat',{nod:-.15});
    if(t.n>=FULL){ // not in there
      S.growl();yield*wait(1.2,'stand',{nod:-.35,mood:'angry',lash:1});yield*face(toCam());S.meow();k.onTray?.('no');yield*wait(3.5,'sit',{mood:'angry',lash:1,nod:.08});return;}
    const h0=k.at('tray')[2]+1.57;yield*hop(x,.17*Q,z,.34);yield*turn(h0);const dig=function*(s,side){let n=0;yield*wait(s,'dig',{side,nod:-.1},q=>{if(q>n){n+=.43;S.dig();puff(new T.Vector3(C.x-Math.sin(C.h)*.35*Q,.16,C.z-Math.cos(C.h)*.35*Q),2,['#cdbf9f','#e0d5b8'],1);}});};
    yield*dig(1.7,1);yield*turn(h0+Math.PI);yield*wait(.5,'stand');yield*wait(3,undefined,undefined,q=>set('squat',{push:q>.5&&q<2.4?1:0,eyes:.12,nod:.12,yaw:.12*Math.sin(q*2)}));t.set(t.n+1);k.onTray?.('done');yield*turn(h0);yield*wait(.5,'eat',{nod:-.3});yield*dig(1.5,1);yield*dig(.9,-1);
    {const q=room().near(...k.before('tray',1.45),(a,b)=>Math.atan2(x-a,z-b));yield*hop(q.x,0,q.z,.36);}if(Math.random()<.6&&k.fast)yield*k.fast();};
  // ---- somebody is back: from wherever she is to the front as fast as her legs go, a word or two, once round, and over
  H.greet=function*(){yield*wait(.5,'sit',{mood:'shock'});S.brrt();const q=room().roomy(clamp(k.eyeX()*.5,-1,1),-2.3);yield*walk(q.x,q.z,1);yield*face(toCam());S.meow();yield*wait(1.1,'sit',{nod:.16,mood:'wild'});purrFor(7);drift(C.x,C.y+1.15,C.z+.3);
    {const s=Math.random()<.5?1:-1;let a=0;while(a<Math.PI*2){const dt=yield;a+=dt*3.1;C.h+=s*dt*3.1;C.ph+=dt*1.1;set('walk',{duty:.2,speed:.4,tilt:-s*.3,yaw:-s*.35,turn:-s*.3,eyes:.7});}}
    yield*face(toCam());drift(C.x-.2,C.y+1.1,C.z+.3);yield*k.flop(3.2,1);S.meow();yield*wait(1.6,'sit',{eyes:.4,nod:.1});};
  // ---- something in her mouth, laid down in front of you with great ceremony. It stays there until it is taken
  H.bring=function*(){const it=k.gift();if(!it)return;const b=[-.2,-7.3];if(Math.hypot(C.x-b[0],C.z-b[1])>1.5){yield*beside(b[0],b[1],b[0],b[1]-1);yield*wait(.8,'eat',{nod:-.35});}k.carry(it);const q=room().roomy(clamp(k.eyeX()*.5,-1,1),-2.2);yield*walk(q.x,q.z);yield*face(toCam());yield*wait(.5,'eat',{nod:-.3});k.carry(null);it.p.set(C.x-Math.sin(C.h)*.85*Q,.04,C.z-Math.cos(C.h)*.85*Q);it.lie=1;S.meow();k.onBring?.();
    for(let i=0;i<9&&it.lie;i++){yield*wait(2.4,'sit',{nod:-.12+.24*(i&1),mood:'wild'});if(i===4)S.meow();}yield*wait(.8,'sit',{eyes:.5});};
  return H;
}
// ---- learning. She offers things she could do; whoever clicks at the right moment tells her which one is worth a bite. That is
// how cats really learn: a sound that says 'this, right now', and then the food
export const TRICKS=[['sit','Otur'],['paw','Pati'],['spin','Dön'],['down','Yat'],['say','Konuş'],['five','Çak']],LEARNT=100;
const SHOW={sit:['sit',{nod:.14}],paw:['paw',{high:0}],down:['loaf',{eyes:.15,nod:.1}],say:['sit',{hiss:.55,nod:.3}],five:['paw',{high:1}]};
export function makeSchool(k){
  const{C,set,wait,face,turn,walk,toCam,room}=k;let offer='',ask='',goal='sit',skill=()=>0,got=0;
  function*show(id,t=1.35){offer=id;if(id==='spin'){let a=0;while(a<Math.PI*2){const dt=yield;const w=7.2*dt;a+=w;C.h+=w;C.ph+=w*.42;set('walk',{duty:.2,speed:.6,turn:1,yaw:.5});if(got)break;}C.h-=a;C.h+=0;}
    else{const[p,o]=SHOW[id];if(id==='say')S.meow();let q=0;while(q<t&&!got){q+=yield;set(p,{...o,mood:'wild'});}}
    offer='';}
  const treat=function*(){got=0;k.munch();yield*wait(.7,undefined,undefined,q=>set('sit',{nod:-.12+.16*Math.sin(q*18),eyes:.3}));};
  return{get offer(){return offer;},set goal(v){goal=v;},get goal(){return goal;},set skill(f){skill=f;},ask(id){ask=id;},
    // the click: right or wrong, she stops what she is doing
    click(){const r=!!offer&&offer===goal;if(offer||r)got=r?1:2;return r;},
    // t: she has done it on command and wants what she was promised
    *run(){yield*walk(0,-3.4,0,Math.PI,1);let last='';for(;;){
        if(ask){const id=ask;ask='';yield*face(toCam());yield*show(id,1.9);got=0;k.onDone?.(id);yield*treat();continue;}
        const s=skill(goal)/LEARNT;yield*wait(.55+Math.random()*.9,'sit',{yaw:.35*Math.sin(Math.random()*6),nod:.05});if(ask)continue;
        const others=TRICKS.map(q=>q[0]).filter(q=>q!==goal&&q!==last&&!(q==='sit')),id=Math.random()<.42+.4*s||last!==goal&&Math.random()<.35?goal:others[Math.random()*others.length|0];last=id;
        if(id==='sit'){yield*wait(.5,'stand');}yield*show(id);
        if(got===1)yield*treat();else if(got===2){got=0;yield*wait(1.1,'sit',{tilt:.4,yaw:.2,mood:'shock'});}}},
    // shows one of them of her own accord
    *perform(id){yield*show(id,1.8);got=0;yield*wait(1.3,'sit',{nod:.12,eyes:.3});}};
}
