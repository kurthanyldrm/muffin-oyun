// At the vet's. A small room of its own, seen only from the front: tiles, a poster, a steel table with the box on it, and somebody
// in a white coat who says what is the matter. The visit is one script (run); what is said goes to the page (tell).
import * as T from 'three';
import {part,prop,canvasTex} from './world.js';
import {lit,cut} from './light.js';
import {S} from './sound.js';
import {RoundedBoxGeometry} from './rbox.js';
import {crateModel} from './carrier.js';
const PI=Math.PI,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>x*x*(3-2*x);
const box=(x,y,z,r=.02)=>new RoundedBoxGeometry(x,y,z,2,r),cyl=(a,b,h,s=16)=>new T.CylinderGeometry(a,b,h,cut(s)),sph=(r,a=12,b=8)=>new T.SphereGeometry(r,cut(a),cut(b));
export const TABLE=1.32; // how high the table is
// the cone: clear plastic, open to the front, with a coloured edge. It hangs on the bone of the head
export function makeCone(){const g=new T.Group(),y=.13,z0=.2,z1=-.44,r0=.36,r1=.68,geo=new T.CylinderGeometry(r1,r0,z0-z1,cut(40),1,true).rotateX(-PI/2).translate(0,y,(z0+z1)/2);
  const c=new Float32Array(geo.attributes.position.count*3),p=geo.attributes.position;for(let i=0;i<p.count;i++){const k=clamp((z0-p.getZ(i))/(z0-z1),0,1),a=Math.atan2(p.getY(i)-y,p.getX(i)),v=.62+.3*k+.16*Math.sin(a*2+.6);c[i*3]=v*.93;c[i*3+1]=v;c[i*3+2]=v*.98;}geo.setAttribute('color',new T.BufferAttribute(c,3));
  const m=new T.Mesh(geo,new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.42,side:T.DoubleSide,depthWrite:false}));m.renderOrder=4;g.add(m);
  g.add(prop({shiny:[part(new T.TorusGeometry(r1,.017,6,cut(44)),'#2a535a',[0,y,z1]),part(new T.TorusGeometry(r0,.024,6,cut(30)),'#ece4d2',[0,y,z0])]}));return g;}
const wallTex=()=>canvasTex(1024,768,(g,W,H)=>{g.fillStyle='#b9c4b6';g.fillRect(0,0,W,H);const y0=H*.59;g.fillStyle='#8f9a90';g.fillRect(0,y0,W,H-y0);
  for(let j=0;y0+j*42<H;j++)for(let i=-1;i<W/64+1;i++){g.fillStyle=['#e7e4d8','#e2dfd2','#ebe8dd'][(i*7+j*5+99)%3];g.fillRect(i*64+(j%2)*32+2,y0+j*42+2,60,38);}g.fillStyle='#2a535a';g.fillRect(0,y0-14,W,14);
  // a poster: what a cat is made of
  g.save();g.translate(W*.53,H*.3);g.scale(.76,.76);g.fillStyle='#17130f22';g.fillRect(5,7,176,232);g.fillStyle='#f3ead6';g.fillRect(0,0,176,232);g.fillStyle='#b3261e';g.fillRect(0,0,176,40);g.fillStyle='#f3ead6';g.font='400 25px S,serif';g.textAlign='center';g.fillText('Kedinin içi',88,29);
  g.fillStyle='#6b6a68';g.beginPath();g.ellipse(88,168,44,42,0,0,7);g.arc(88,102,31,0,7);g.fill();g.beginPath();g.moveTo(60,92);g.lineTo(64,60);g.lineTo(86,74);g.moveTo(116,92);g.lineTo(112,60);g.lineTo(90,74);g.fill();g.fillStyle='#f3ead6';for(const q of[-1,1]){g.beginPath();g.arc(88+q*12,101,4.5,0,7);g.fill();}
  g.fillStyle='#c8574a';g.beginPath();g.ellipse(88,172,24,20,0,0,7);g.fill();g.fillStyle='#f3ead6';g.font='800 15px A,sans-serif';g.fillText('mama',88,177);g.restore();});

export function makeClinic({scene,dress,SIZE,C,set,wait,lady,cat,shadeOf,tell}){
  let G=null,vet=null,crate=null,needle=null,cone=null,coneIn=0;const hs=[new T.Vector3(),new T.Vector3()],p3=new T.Vector3(),n3=new T.Vector3(),q4=new T.Quaternion();let time=0,said='',hands=0,skip=false;
  const Z=-3.7;
  function build(){if(G)return;G=new T.Group();G.visible=false;scene.add(G);
    const wall=new T.Mesh(new T.PlaneGeometry(9.6,7.2,cut(20),cut(14)),lit({MAP:wallTex(),VLIT:1,vc:0,amb:1.5}));wall.position.set(.2,3.05,Z-2.5);G.add(wall);
    const STEEL='#b7bcb8',DARK='#8a918d';G.add(dress(prop({prop:[part(box(12,.1,7,.02),'#7f8a84',[0,-.05,Z]),part(box(1.5,.14,1.0,.03),'#2a535a',[0,.07,Z]),],
      shiny:[part(cyl(.15,.2,1.16),DARK,[0,.68,Z]),part(box(3.3,.09,1.5,.03),STEEL,[0,TABLE-.05,Z]),part(box(3.34,.05,.05,.015),DARK,[0,TABLE-.02,Z+.75]),part(box(3.3,.07,.05,.015),STEEL,[0,TABLE,Z-.74])],fabric:[part(box(1.75,.03,1.12,.012),'#d8cba8',[.55,TABLE+.005,Z+.03]),...[-.6,-.2,.2,.6].map(x=>part(box(.07,.032,1.12,.01),'#7f9a90',[.55+x,TABLE+.008,Z+.03]))]})));
    // a shelf with what stands on such shelves
    const Y=3.02,X=-1.45,B=Z-2.28;G.add(dress(prop({prop:[part(box(1.7,.07,.42,.01),'#7b4d2c',[X,Y,B]),...[-.6,.6].map(x=>part(box(.05,.2,.3,.01),'#4e2c17',[X+x,Y-.13,B])),part(box(.34,.44,.26,.02),'#ece4d2',[X+.52,Y+.26,B]),part(box(.35,.12,.27,.01),'#b3261e',[X+.52,Y+.3,B])],
      shiny:[...[[-.62,.4,.13,'#8a5230'],[-.3,.34,.12,'#5f7f74'],[.02,.46,.11,'#c08a28']].flatMap(([x,h,r,c])=>[part(cyl(r,r,h),c,[X+x,Y+.035+h/2,B]),part(cyl(r*.72,r*.8,.08),'#ece4d2',[X+x,Y+.07+h,B])]),part(box(.02,.16,.02,.004),'#ece4d2',[X-.62,Y+.25,B+.135])]})));
    crate=crateModel(dress);crate.scale.setScalar(SIZE*.92);crate.position.set(-1.12,TABLE,Z-.05);crate.rotation.y=.42;crate.open(1);G.add(crate);
    needle=dress(prop({shiny:[part(cyl(.028,.028,.2,10),'#d6e0dc',[0,0,0]),part(cyl(.03,.03,.03,10),'#2a535a',[0,.11,0]),part(cyl(.008,.008,.12,6),'#8a918d',[0,.17,0]),part(cyl(.03,.03,.014,10),'#ece4d2',[0,.23,0]),part(cyl(.005,.003,.12,5),'#8a918d',[0,-.16,0])]}));needle.visible=false;G.add(needle);
    const s=shadeOf(.95,1.0);s.material.opacity*=.6;s.position.set(.55,TABLE+.03,Z+.02);G.add(s);const s2=shadeOf(1.25,1.6);s2.material.opacity*=.7;s2.position.set(-1.12,TABLE+.012,Z-.05);G.add(s2);
    vet=lady.prepare('vet');vet.root.visible=true;G.add(vet.root);vet.root.position.set(-.3,0,Z-1.12);vet.root.rotation.y=PI-.18;}
  const say=(k,t)=>{said=t;tell(k,t);};
  // a hand on his coat: along the back, or under the belly
  const touch=(i,track,x,u,up,dt)=>{cat.group.updateWorldMatrix(true,true);cat.feel(track,x,u,p3,n3);p3.addScaledVector(n3,.075+up);hs[i].lerp(p3,1-Math.exp(-12*dt));};
  const AT={x:.58,z:Z+.05};
  // one thing after the other; a tap on the picture goes on to the next
  function*beat(t,p,each){let q=0;set(p,{});skip=false;while(q<t&&!skip){const dt=yield;q+=dt;each(q,dt);}skip=false;}
  const rest=(i,dt)=>{p3.set(-.3+(i?-1:1)*.36,TABLE+.09,Z-.66);hs[i].lerp(p3,1-Math.exp(-9*dt));};
  function*run(){build();cone??=makeCone();coneIn=0;C.x=AT.x;C.z=AT.z;C.y=TABLE+.025;C.h=PI-.35;C.roll=0;needle.visible=false;hands=1;for(const i of[0,1])rest(i,9);
    say('hello','Kim gelmiş! Muffin, neyin var senin?');
    yield*beat(2.8,'sit',(t,dt)=>{C.o={mood:'shock',nod:.12,yaw:.35*Math.sin(t*1.6)};touch(0,'crown',-.3,.5+.4*Math.sin(t*3),.02+.03*Math.max(0,Math.sin(t*3+1.6)),dt);rest(1,dt);});
    say('look','Karnı sert. Kum kabı temizlenmeyince tuvaletini tutmuş.');
    yield*beat(3.6,'stand',(t,dt)=>{C.o={mood:t%2<1.2?'shock':'angry',nod:.05,yaw:-.4+.2*Math.sin(t*2),lash:1};touch(0,'spine',-.8,.5+.35*Math.sin(t*2.4),0,dt);rest(1,dt);});
    say('jab','Küçücük bir iğne, hiç acımayacak.');needle.visible=true;let done=false;
    yield*beat(2.7,'stand',(t,dt)=>{const u=ease(clamp((t-.5)/.8,0,1))*(1-ease(clamp((t-1.75)/.5,0,1)));C.o={mood:t>1.2?'shock':'wild',nod:t>1.2?.35:.0,yaw:-.5*u,lash:1};cat.group.updateWorldMatrix(true,true);cat.feel('spine',-.4,.75,p3,n3);p3.addScaledVector(n3,.27+.4*(1-u));hs[0].lerp(p3,1-Math.exp(-14*dt));rest(1,dt);if(t>1.3&&!done){done=true;S.protest();tell('ouch');}});needle.visible=false;
    say('cone','Karnını yalamasın diye birkaç saat huni takacak.');let on=false;
    yield*beat(3,'sit',(t,dt)=>{coneIn=ease(clamp((t-.4)/.7,0,1));if(t>.9&&!on){on=true;S.bump();S.brrt();}C.o={mood:t>.9?'angry':'wild',nod:-.05,yaw:t>1.4?.6*Math.sin((t-1.4)*2.6):0,tilt:t>1.4?.15*Math.sin((t-1.4)*2.6):0,lash:1};if(t>1.3)rest(0,dt);else{const k=1-coneIn;p3.set(-.62-.1*k,.16,-.2-.9*k);cat.bones.head.localToWorld(p3);p3.x=Math.min(p3.x,C.x-.25);hs[0].lerp(p3,1-Math.exp(-12*dt));}rest(1,dt);});
    coneIn=1;say('bill','');for(;;){const dt=yield;set('sit',{mood:'angry',nod:-.12+.04*Math.sin(time*2),yaw:.5*Math.sin(time*.9)});rest(0,dt);rest(1,dt);}}
  return{run,TABLE,skip(){skip=true;},get cone(){return coneIn;},
    show(v){if(v)build();if(G)G.visible=v;if(!v){coneIn=0;}},
    view(port){return[[.03,port?2.6:2.4,Z+(port?6.2:4.9)],[.03,port?1.78:1.85,Z-.5],port?38:32];},
    step(t,dt){time=t;if(!G?.visible)return;const L=vet,talk=Math.sin(t*7)*.03;L.pose('stand',t,0,{T:.35,bow:.16,nod:-.16+talk,yaw:-.22+.08*Math.sin(t*.8),face:said&&t%5>3.4?1:3,grab:hands?hs:undefined,high:-.2});
      if(needle.visible){L.palm(-1,needle.position);const a=p3.copy(needle.position);cat.feel('spine',-.4,.75,a,n3);q4.setFromUnitVectors(new T.Vector3(0,1,0),n3.copy(needle.position).sub(a).normalize());needle.quaternion.copy(q4);needle.position.addScaledVector(n3,-.06);}}};
}
