// The box in which Muffin goes to the vet, and the art of getting him into it. Three steps, all of them his idea of fun:
// 1. he has seen it and is off. While he looks at you he is faster than any hand; when he pretends to wash he can be caught.
// 2. held over the box he plants four paws on its rim. Tapped loose, each of them comes back after a moment, so all four
//    have to be off at the same time; and while he hisses (red rings) it is better to keep the fingers away.
// 3. inside, his head comes out again and again. The lid only shuts while it is down, and then there are two latches.
// The room plays it as one long script (run); the page is told what happens (tell) and passes on what is touched (tap).
import * as T from 'three';
import {part,prop} from './world.js';
import {cut} from './light.js';
import {S} from './sound.js';
import {RoundedBoxGeometry} from './rbox.js';
const PI=Math.PI,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>x*x*(3-2*x),damp=(k,dt)=>1-Math.exp(-k*dt);
const box=(x,y,z,r=.02)=>new RoundedBoxGeometry(x,y,z,2,r),cyl=(a,b,h,s=12)=>new T.CylinderGeometry(a,b,h,cut(s)),sph=(r,a=12,b=8)=>new T.SphereGeometry(r,cut(a),cut(b));
// in his own measure: half the width and half the length inside, how high
export const WI=.5,LE=.95,HI=1.08;
const SHELL='#2a535a',DEEP='#1f4046',CREAM='#ece4d2',WIRE='#c9c1ae',RED='#b3261e';
export function crateModel(dress){const g=new T.Group(),t=.07,X=WI+t/2,Z=LE+t/2;
  const slots=(n,x,y,z,ry)=>Array.from({length:n},(_,i)=>part(box(.055,.34,.02,.008),'#14292d',ry?[x,y,z+(i-(n-1)/2)*.17]:[x+(i-(n-1)/2)*.17,y,z],[0,ry?PI/2:0,0]));
  g.add(dress(prop({shiny:[part(box(WI*2+t*2,.08,LE*2+t*2,.03),DEEP,[0,.05,0]),...[-1,1].flatMap(q=>[part(box(t,HI-.06,LE*2+t*2,.03),SHELL,[q*X,.06+(HI-.06)/2,0]),part(box(WI*2+t*2,HI-.06,t,.03),SHELL,[0,.06+(HI-.06)/2,q*Z]),
      part(box(.03,.09,LE*2+.1,.012),DEEP,[q*(X+.035),.36,0]),part(box(WI*2+.1,.09,.03,.012),DEEP,[0,.36,q*(Z+.035)])]),
      ...[-1,1].flatMap(q=>slots(7,q*(X+.034),.68,0,1)),
      // the rim he holds on to
      ...[-1,1].flatMap(q=>[part(box(.13,.07,LE*2+.24,.03),CREAM,[q*X,HI,0]),part(box(WI*2+.24,.07,.13,.03),CREAM,[0,HI,q*Z])]),
      // a paw on the front, so that nobody takes the wrong one
      ...[[0,.66,.115,.095],[-.13,.8,.05,.058],[-.045,.86,.05,.058],[.045,.86,.05,.058],[.13,.8,.05,.058]].map(([x,y,a,b])=>part(sph(1),CREAM,[x,y,Z+.036],[0,0,0],[a,b,.012]))],
    fabric:[part(box(WI*2-.04,.09,LE*2-.04,.04),'#c08a28',[0,.12,0]),...[-.5,-.17,.17,.5].map(z=>part(box(WI*2-.03,.02,.07,.008),CREAM,[0,.163,z]))]})));
  // the lid: a frame with wire in it, and a handle. It hangs on the far side
  const lid=new T.Group();lid.position.set(0,HI+.04,-Z);lid.add(dress(prop({shiny:[...[-1,1].map(q=>part(box(.09,.05,LE*2+.16,.02),CREAM,[q*X,.02,Z])),part(box(WI*2+.16,.05,.09,.02),CREAM,[0,.02,.02]),part(box(WI*2+.16,.05,.09,.02),CREAM,[0,.02,Z*2]),
    ...Array.from({length:6},(_,i)=>part(cyl(.014,.014,LE*2,8),WIRE,[-WI+.07+i*(WI*2-.14)/5,.025,Z],[PI/2,0,0])),...Array.from({length:5},(_,i)=>part(cyl(.013,.013,WI*2,8),WIRE,[0,.04,Z*2*(i+1)/6],[0,0,PI/2])),
      part(new T.TorusGeometry(.2,.032,8,cut(22),PI),RED,[0,.05,Z],[0,PI/2,0]),...[-1,1].map(q=>part(cyl(.05,.06,.05),RED,[0,.05,Z+q*.2]))]})));g.add(lid);
  const latch=[-1,1].map(q=>{const o=new T.Group();o.position.set(q*.33,HI-.1,Z+.05);o.add(dress(prop({shiny:[part(box(.15,.26,.045,.018),RED,[0,.1,.02]),part(box(.1,.05,.03,.01),CREAM,[0,.16,.05])]})));g.add(o);return o;});
  g.lid=lid;g.latch=latch;g.open=(k,a=0,b=0)=>{lid.rotation.x=-1.86*k;latch[0].rotation.x=1.35*(1-a);latch[1].rotation.x=1.35*(1-b);};g.open(1);return g;}

export function makeCarrier({g,dress,SIZE,Q,C,set,wait,walk,hop,turn,face,room,toCam,puff,cat,has,tell}){
  const crate=crateModel(dress);crate.scale.setScalar(SIZE);crate.visible=false;g.add(crate);const X=.02,Z=-2.35;crate.position.set(X,0,Z);
  // rings round what can be touched, and the treat
  const GO=new T.Color('#f2b83a'),NO=new T.Color('#d8301f'),ringM=new T.MeshBasicMaterial({color:'#f2b83a',transparent:true,depthTest:false}),rings=Array.from({length:4},()=>{const m=new T.Mesh(new T.TorusGeometry(.12,.014,6,cut(28)),ringM);m.renderOrder=6;m.visible=false;m.rotation.x=-.75;g.add(m);return m;});
  const bite=dress(prop({fabric:[part(sph(.06),'#a8683a',[0,.03,0],[0,0,0],[1.5,.6,1]),part(sph(.05),'#c98545',[.05,.06,.03],[0,0,0],[1.4,.6,1]),part(sph(.05),'#8a5230',[-.05,.055,-.03],[0,.6,0],[1.4,.6,1])]}));bite.visible=false;g.add(bite);
  const LEGS=['fl','fr','hl','hr'],SIDE={fl:-1,fr:1,hl:-1,hr:1},HOME={fl:-.5,fr:-.5,hl:.5,hr:.5},NEW={fl:[-.56,-.2],fr:[-.56,-.2],hl:[.3,.66],hr:[.3,.66]};
  // CZ: where his middle is when he stands over the box; RIM: how high he stands on it
  const CZ=Z-.02,IN=Z-.07,RIM=(HI-.3)*SIZE,s={phase:'',eye:0,hit:'',lid:1,lidTo:1,latch:[0,0],off:0,left:0,up:0,paws:{}};let time=0,on=false;
  const reset=()=>{Object.assign(s,{phase:'',eye:0,hit:'',lid:1,lidTo:1,latch:[0,0],off:0,left:0,up:0,fails:0,hiss:0,claw:false,bonks:0,treats:2,misses:0});for(const k of LEGS)s.paws[k]={on:true,u:0,t:0,z:HOME[k]};};reset();
  const show=v=>{on=v;crate.visible=v;crate.position.set(X,0,Z);crate.rotation.y=0;if(!v){bite.visible=false;for(const r of rings)r.visible=false;reset();}};
  // goes on with something until it is over or somebody has reached for him: gives back what it was
  function*until(gen){for(;;){if(s.hit){const h=s.hit;s.hit='';return h;}const dt=yield;if(gen.next(dt).done)return'';}}
  const spot=()=>{const n=room();let best=null,bs=-1;for(let i=0;i<14;i++){const q=n.roomy(rnd(-1.4,1.3),rnd(-5.3,-3.2)),d=Math.hypot(q.x-C.x,q.z-C.z),c=Math.hypot(q.x-X,q.z-Z);if(Math.abs(q.x)>1.6||q.z>-3||q.z<-5.6||c<.95)continue;const v=Math.min(d,2.6)+.3*Math.min(c,2)+rnd(0,.5);if(v>bs){bs=v;best=q;}}return best||{x:0,z:-4.4};};
  // ---- one: catch him
  function*flee(){s.phase='run';s.hit='';let tease=s.fails||s.misses>1?0:1;if(C.y>.05){const q=room().roomy(X+(Math.random()<.5?-1:1)*1.25,Z-1.3);S.meow();yield*hop(q.x,0,q.z,.4);}
    for(;;){s.eye=0;tell('run');const p=spot();let h=yield*until((function*(){yield*walk(p.x,p.z,1);})());if(h==='treat'){yield*lured();if(s.got){s.got=false;return;}continue;}if(h){yield*dodge();continue;}
      for(let n=tease?1:2+(Math.random()<.4?1:0);n>0;n--){ // eyes on you, then not
        s.eye=1;tell('watch');h=yield*until((function*(){yield*turn(toCam(),.3,9);yield*wait(rnd(.75,1.45),'sit',{},()=>{C.o={mood:'wild',lash:1,nod:.08,low:.4};});})());if(h==='treat'){yield*lured();if(s.got){s.got=false;return;}n=0;break;}if(h){yield*dodge();n=0;break;}
        if(tease){tease=0;break;} /* the first time he only looks, and is off again */
        s.eye=2;tell('now');const side=Math.random()<.5?1:-1,how=pick(['wash','away','flank']),T0=.95-.07*level+.3*Math.min(3,s.fails+s.misses*.34);h=yield*until(wait(T0,how==='away'?'sit':how,{},t=>{C.o=how==='away'?{yaw:1.15*side,nod:.12}:how==='wash'?{side,face:t%1.4>.7?1:0,eyes:.6}:{side,eyes:.6};}));
        if(h==='treat'){yield*lured();if(s.got){s.got=false;return;}n=0;break;}if(h)return;}}}
  function*dodge(){s.misses++;s.eye=0;tell('miss');S.brrt();const a=C.h+(Math.random()<.5?1:-1)*1.3,q=room().roomy(clamp(C.x-Math.sin(a)*.9,-1.7,1.7),clamp(C.z-Math.cos(a)*.9,-6,-3.3));yield*hop(q.x,0,q.z,.26);}
  // he knows quite well what it means, but it is a treat
  function*lured(){s.eye=2;tell('treat');const q=room().roomy(clamp(C.x*.4,-.9,.9),-3.9),h=Math.atan2(C.x-q.x,C.z-q.z);bite.position.set(q.x-Math.sin(h)*.5*Q,.02,q.z-Math.cos(h)*.5*Q);bite.visible=true;S.pat();
    const g1=yield*until((function*(){yield*wait(.3,'sit',{mood:'wild'});yield*walk(q.x,q.z,0,Math.atan2(q.x-bite.position.x,q.z-bite.position.z),1);for(let i=0;i<4;i++){S.munch();yield*wait(.62,'eat',{},t=>{C.o={nod:-.35+.09*Math.sin(t*16),eyes:.5};});}})());bite.visible=false;if(g1){s.got=true;return;}tell('ate');}
  // ---- two: four paws on the rim
  const onRim=()=>LEGS.filter(k=>s.paws[k].on),at={};
  function pose(dt,extra){const yh=C.y/SIZE;let l=0,p=0;for(const k of LEGS){const q=s.paws[k];q.u=lerp(q.u,q.on?0:1,damp(q.on?13:17,dt));q.zz=lerp(q.zz??q.z,q.z,damp(14,dt));const w=Math.sin(time*15+HOME[k]*5+SIDE[k]);l+=q.u*SIDE[k];p+=q.u*Math.sign(HOME[k]);
      at[k]=[SIDE[k]*lerp(WI+.05,.23+.05*w,q.u),lerp(HI+.05,HI-.34+.06*w,q.u)-yh+.14*Math.sin(q.u*PI),lerp(q.zz,HOME[k]*.8+.07*w,q.u)];}
    set('rim',{at,lean:-l*.13,pitch:-p*.07,...extra});}
  // he is as good as in, and catches hold once more
  function*slip(){let v=0,t=0;while(t<.2){const dt=yield;t+=dt;v+=7*dt;C.y=Math.max(RIM-.4*SIZE,C.y-v*dt);pose(dt,{mood:'shock',nod:.2});}s.hit='';for(const k of LEGS)Object.assign(s.paws[k],{on:true,t:0,z:rnd(...NEW[k])});S.scratch();S.protest();tell('again');}
  function*wedge(){s.phase='rim';s.eye=0;s.off=0;s.hiss=0;s.claw=false;for(const k of LEGS)Object.assign(s.paws[k],{on:true,u:0,t:0,z:HOME[k],zz:HOME[k]});s.lidTo=1;s.left=1;
    if(C.y<RIM){yield*turn(toCam(),.4,9);}S.protest();yield*hop(X,RIM,CZ,.5);C.h=PI;S.scratch();tell('rim');s.hit='';let t=0,mew=2.4;const LIM=15+5*Math.min(2,s.fails),EASY=.45*Math.min(3,s.fails);let hold=1.65-.08*level+EASY,spit=rnd(.9,1.5),grit=s.fails>1?0:1;
    while(t<LIM){const dt=yield;t+=dt;s.left=1-t/LIM;s.hit='';
      // a hiss now and then: whoever goes on touching him gets a claw. Nothing else happens meanwhile
      if((spit-=dt)<0){if(!s.hiss){s.hiss=dt;S.hiss();tell('hiss');}else if((s.hiss+=dt)>.95){s.hiss=0;spit=rnd(1.9,3);tell('calm');}}
      if(s.claw){s.claw=false;for(const k of LEGS)Object.assign(s.paws[k],{on:true,t:0});t+=1.5;S.growl();tell('claw');}
      for(const k of LEGS){const q=s.paws[k];if(q.on&&!s.hiss&&(q.w=(q.w??rnd(.6,2))-dt)<0){q.w=rnd(.9,2);q.z=clamp(q.z+rnd(-.22,.22),...NEW[k]);}if(!q.on&&!s.hiss&&(q.t+=dt)>hold){q.on=true;q.z=rnd(...NEW[k]);S.scratch();tell('back');}}
      s.off=4-onRim().length;C.x=lerp(C.x,X,damp(9,dt));C.z=CZ;C.y=lerp(C.y,RIM-.085*s.off*SIZE,damp(9,dt));if((mew-=dt)<0){mew=rnd(2.2,3.6);pick([S.meow,S.growl,S.protest])();}
      pose(dt,{mood:t%5<2.6?'shock':'angry',nod:-.08+.12*Math.sin(time*2.1),yaw:.28*Math.sin(time*1.7),lash:1,...(s.hiss?{mood:'angry',hiss:Math.min(1,s.hiss*8)*Math.min(1,(.95-s.hiss)*8),yaw:.1,nod:.05}:{})});if(s.off===4){if(!grit)break;grit--;yield*slip();hold=1.4-.06*level+EASY;t=Math.min(t,LIM-10);}}
    
    if(s.off<4){s.fails++;s.phase='run';tell('loose');return false;}
    let v=0;S.whoosh?.();while(C.y>.13*SIZE){const dt=yield;v+=9*dt;C.y=Math.max(.13*SIZE,C.y-v*dt);C.z=lerp(C.z,IN,damp(12,dt));pose(dt,{mood:'shock'});}C.z=IN;S.bump();return true;}
  // ---- three: the lid
  function*shut(){s.phase='lid';s.left=0;s.bonks=0;s.up=0;s.hit='';s.latch=[0,0];tell('in');let up=true,t=.7;
    for(;;){const dt=yield;if((t-=dt)<0){up=!up;t=up?rnd(.55,1.1):rnd(.65,1.0)+.15*Math.min(3,s.fails+s.bonks);if(up){if(Math.random()<.5)S.meow();}}
      s.up=lerp(s.up,up?1:0,damp(up?13:16,dt));C.y=(.13+.42*s.up)*SIZE;C.h=PI;set('loaf',{tuck:1,mood:up?'wild':'',nod:up?.12:-.3,yaw:up?.5*Math.sin(time*3.4):0,eyes:up?0:.3});
      if(s.hit==='shut'){s.hit='';if(s.up<.4){yield*down();if(yield*latches())return true;up=true;t=.8;s.bonks++;}else{s.lidTo=.36;S.bump();S.meow();s.bonks++;tell('head');yield*wait(.16,undefined,undefined,()=>{});s.lidTo=1;}if(s.bonks>2){s.fails++;return false;}}}}
  function*down(){s.lidTo=0;yield*wait(.2,'loaf',{tuck:1,nod:-.35,eyes:.2},(q,dt)=>{s.up=lerp(s.up,0,damp(16,dt));C.y=(.13+.42*s.up)*SIZE;});S.click();s.up=0;C.y=.13*SIZE;}
  function*latches(){s.phase='latch';s.latch=[0,0];tell('latch');let t=0;const LIM=2.1+.6*Math.min(2,s.fails+s.bonks);while(t<LIM){const dt=yield;t+=dt;s.left=1-t/LIM;s.hit='';s.lidTo=.05+.05*Math.abs(Math.sin(time*11))*(s.latch[0]+s.latch[1]?.4:1);set('loaf',{tuck:1,nod:-.2+.1*Math.sin(time*9),yaw:.3*Math.sin(time*5),mood:'angry'});if(s.latch[0]&&s.latch[1]){s.lidTo=0;return true;}}
    s.phase='lid';s.left=0;s.latch=[0,0];s.lidTo=1;S.bump();tell('burst');return false;}
  let level=0; // he learns: every time he has been to the vet he is a little quicker
  const api={crate,s,set level(v){level=clamp(v,0,3);},get on(){return on;},get X(){return crate.position.x;},get Z(){return crate.position.z;},show,
    // back from the vet it stands further back, out of the way
    home(){show(true);s.phase='home';crate.position.set(.7,0,-4.75);crate.rotation.y=-.45;},get eye(){return on&&s.phase==='run'?s.eye:0;},get near(){return on&&s.phase!=='run'&&s.phase!=='home';},
    *run(){show(true);reset();s.phase='run';yield*turn(Math.atan2(C.x-X,C.z-Z),.3,7);tell('seen');S.meow();yield*wait(.9,'sit',{mood:'shock',nod:.1});
      for(;;){yield*flee();tell('got');puff(new T.Vector3(C.x,.4,C.z),10,['#8f8a86','#a39d98','#f3ead6'],2.4);let in_=yield*wedge();while(in_&&!(yield*shut())){tell('out');S.protest();in_=yield*wedge();}if(in_)break;}
      s.phase='done';s.eye=0;tell('done');for(;;)yield*wait(3,'loaf',{tuck:1,eyes:.3,nod:-.15,mood:'sad'});},
    treat(){if(s.phase!=='run'||s.treats<1||s.eye===2&&bite.visible)return false;s.treats--;s.hit='treat';return true;},
    lid(){if(s.phase==='lid')s.hit='shut';},
    // d(x,y,z): how far from the finger a point of the room is on the screen
    tap(d){if(s.phase==='run'){if(Math.min(d(C.x,.25,C.z),d(C.x,.55,C.z),d(C.x-Math.sin(C.h)*.35,.45,C.z-Math.cos(C.h)*.35))<46){s.hit=s.eye===2?'got':'miss';return true;}return false;}
      if(s.phase==='rim'){let b='',m=52;for(const k of onRim()){const q=d(...point(k));if(q<m){m=q;b=k;}}if(!b)return false;if(s.hiss>.3){s.claw=true;return true;}const q=s.paws[b];q.on=false;q.t=0;S.pat();tell('paw',4-onRim().length);return true;}
      if(s.phase==='lid'){s.hit='shut';return true;}
      if(s.phase==='latch'){let b=-1,m=60;[0,1].forEach(i=>{const q=s.latch[i]?1e9:d(...clasp(i));if(q<m){m=q;b=i;}});if(b<0)return false;s.latch[b]=1;S.click();tell('click',s.latch[0]+s.latch[1]);return true;}return false;},
    // what can be touched now, in the room
    marks:()=>s.phase==='rim'?onRim().map(point):s.phase==='latch'?[0,1].filter(i=>!s.latch[i]).map(clasp):[],
    // from which side it is looked at: his whole playground, then the box
    view(port){return s.phase==='run'||!s.phase?[[0,port?4.9:4.7,port?9.6:8.4],[0,port?.35:.0,-4],port?33:30]:[[X,port?2.75:2.7,Z+(port?3.5:4)],[X,port?.6:.4,Z+.02],port?33:29];},
    step(t,dt){time=t;if(!on)return;s.lid=lerp(s.lid,s.lidTo,damp(s.lidTo<s.lid?26:14,dt));s.la=lerp(s.la??0,s.latch[0],damp(20,dt));s.lb=lerp(s.lb??0,s.latch[1],damp(20,dt));crate.open(s.lid,s.la,s.lb);const p=1+.12*Math.sin(t*9);ringM.color.copy(s.phase==='rim'&&s.hiss?NO:GO);ringM.opacity=.72+.28*Math.sin(t*9);
      rings.forEach((r,i)=>{const k=LEGS[i],v=s.phase==='rim'?s.paws[k].on&&C.y>RIM*.7:s.phase==='latch'&&i<2?!s.latch[i]:false;r.visible=v;if(v){r.position.set(...(s.phase==='rim'?point(k):clasp(i)));r.scale.setScalar(p*(s.phase==='rim'?1:1.05));}});}};
  // a paw on the rim, a latch: where they are in the room. He looks at the camera, so his left is on the right
  const point=k=>[X-SIDE[k]*(WI+.05)*SIZE,(HI+.09)*SIZE,CZ-(s.paws[k].zz??s.paws[k].z)*SIZE],clasp=i=>[X+(i?1:-1)*.33*SIZE,(HI+.02)*SIZE,Z+(LE+.16)*SIZE];
  return api;}
