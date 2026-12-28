// The family when it is awake. One of them is in the room at a time: dozes in the armchair, reads the paper, drinks tea, looks
// at a phone, gets up and goes, and somebody else comes in with something in hand. Like Muffin's day it is written as small
// scripts (generators that are fed the time). What Muffin does with them (lies down on the paper, asks to be stroked) is here too.
import * as T from 'three';
import {part,prop,canvasTex} from './world.js';
import {lit,cut} from './light.js';
import {STRIDE} from './people.js';
import {S} from './sound.js';
import {RoundedBoxGeometry} from './rbox.js';
import {SEAT,TABLE_TOP} from './flat.js';
const PI=Math.PI,TAU=PI*2,rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),lerp=(a,b,t)=>a+(b-a)*t,ease=x=>x*x*(3-2*x),wrap=a=>a-TAU*Math.round(a/TAU);
const box=(x,y,z,r=.01)=>new RoundedBoxGeometry(x,y,z,2,r),cyl=(a,b,h,s=18)=>new T.CylinderGeometry(a,b,h,cut(s)),lathe=(p,n=20)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),cut(n));

export const LINES={
  sleep:['Uyumuyordum, gözümü dinlendiriyordum.','Hı? Ne oldu? Kim geldi?','Beş dakikacık daha.'],
  father:['Kumandayı gören var mı?','Bu kedi beni herkesten çok seviyor.','Balkon kapısını kapatın, ısı kaçıyor.','Enflasyon yine düşmüş, bakkalın haberi yok.','Ben kedi istemem demiştim. İyi ki dinlememişler.'],
  mother:['Yemek yedin mi sen?','O vazo düğün hediyesi, haberin olsun.','Terliğimin tekini gören oldu mu?','Üstüne bir şey al, üşürsün.','Bu kedi benden çok uyuyor.'],
  daughter:['Muffin benim kedim, haberin olsun.','Şuna bakar mısın, resmen somun ekmek.','Bugün kaç kere miyavladı biliyor musun? Kırk iki.','Fotoğrafını çek, bana da at.'],
  tea:['Çayın hazır, soğutma.','Demini yeni aldı, iç hadi.','İki şeker attım, karıştır.'],
  page:['Oğlum, ben orayı okuyordum.','Tam da bulmacanın üstüne yattın.','Yat yat, zaten iyi haber yoktu.','Gazete almış, kediye yatak olmuş.'],
  call:['Pisi pisi! Gel buraya.','Kim en güzel kedi?','Muffin! Gel, seveyim seni.'],
  love:['Oyy, motor çalıştı.','Bu nasıl bir yumuşaklık.','Seni yerim ben.','Göbek kimin göbeği?'],
  hush:['Şşş, uyuyor.','Ay, uyuyor. Uyandırmayalım.'],
  shoo:['Muffin, ayağımın altında dolaşma!','Çekil oğlum, düşeceğim.'],
  tv:['Muffin, çekil önünden, göremiyorum!','Oğlum, sen cam mısın?','Tam da en heyecanlı yerinde.','Kumanda kimdeyse sesini açsın.'],
  cup:['Afiyet olsun.','Bir tane daha doldurayım mı?']};
const HEADS=[['KEDİLER','HAKLI ÇIKTI'],['KÖRFEZDE','BALIK BOL'],['KOLTUK','DAVASI BİTTİ'],['BUGÜN','UYKU VAR']];
// a paper that does not exist, for people who have a cat
const pageTex=n=>canvasTex(512,340,(g,W,H)=>{let s=11+n;const R=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#e9e2cf';g.fillRect(0,0,W,H);g.fillStyle='rgba(120,100,60,.16)';g.fillRect(W/2-3,0,6,H);
  const lines=(x,y,w,h)=>{g.fillStyle='#7d776a';for(let q=y;q<y+h;q+=7)g.fillRect(x,q,w*(q+7>=y+h?.6:.92+R()*.08),2.4);},x=W/2+16,w=W/2-32;
  g.fillStyle='#b5362a';g.font='400 40px S,serif';g.textAlign='center';g.fillText('Mırıltı',x+w/2,46);g.fillStyle='#17130f';g.fillRect(x,58,w,2);g.font='800 31px A,sans-serif';const[a,b]=HEADS[n%HEADS.length];g.fillText(a,x+w/2,92,w);g.fillText(b,x+w/2,123,w);
  g.fillStyle='#8a8f92';g.fillRect(x,136,w*.56,104);g.fillStyle='#3c4144';const cx=x+w*.28;g.beginPath();g.ellipse(cx,206,34,30,0,0,7);g.arc(cx,176,22,0,7);g.fill();g.beginPath();g.moveTo(cx-21,172);g.lineTo(cx-17,146);g.lineTo(cx-3,158);g.moveTo(cx+21,172);g.lineTo(cx+17,146);g.lineTo(cx+3,158);g.fill();g.fillStyle='#e9e2cf';g.beginPath();g.arc(cx-8,175,3.4,0,7);g.arc(cx+8,175,3.4,0,7);g.fill();
  lines(x+w*.62,138,w*.38,104);lines(x,254,w*.46,70);lines(x+w*.54,254,w*.46,70);
  for(let c=0;c<2;c++)lines(18+c*(w/2+4),24,w/2-8,150);g.fillStyle='#17130f';for(let i=0;i<7;i++)for(let j=0;j<7;j++){g.strokeStyle='#17130f';g.lineWidth=1.4;g.strokeRect(20+i*16,196+j*17,16,17);if(R()<.24)g.fillRect(20+i*16,196+j*17,16,17);}lines(150,198,w-134,118);});
const PW=1.42,PH=.94;
export function makeFolk(k){
  const{g,dress,lady,her,C,nav,room,puff,cat}=k,off=(d,s=0)=>[SEAT.x-Math.sin(SEAT.h)*d+Math.cos(SEAT.h)*s,SEAT.z-Math.cos(SEAT.h)*d-Math.sin(SEAT.h)*s],FRONT=off(1.38);
  const P={x:SEAT.x,y:SEAT.y,z:SEAT.z,h:SEAT.h,mode:'sleep',o:{},on:true,seat:true,hold:'',v:0};let run=null,time=0,lap=false,cup=0,nudged=0,wish='',quiet=0,view='',here=false,later=null;
  // ---- what they carry. The paper: two leaves with a fold in the middle
  const leaf=q=>{const n=6,geo=new T.PlaneGeometry(PW/2,PH,n,1),p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+PW/4,t=x/(PW/2);p.setXYZ(i,q*x,p.getY(i),-.13*t+.1*Math.sin(t*PI));u.setX(i,.5+q*t/2);}if(q<0){const ix=geo.index.array;for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];}geo.computeVertexNormals();return part(geo,'#ffffff');};
  let news=null;const paper=new T.Group(),fold=dress(prop({fabric:[part(box(.5,.62,.05),'#e2dac4'),part(box(.44,.09,.056),'#b5362a',[0,.22,0]),...[0,1,2,3,4].map(i=>part(box(.42,.022,.056),'#8a8476',[0,.1-i*.075,0]))]}));
  const pages=()=>{if(news)return;news=lit({MAP:pageTex(Math.random()*4|0),VLIT:1,vc:1,amb:1.3});news.side=T.DoubleSide;const o=prop({fabric:[leaf(1),leaf(-1)]});o.traverse(q=>{if(q.isMesh)q.material=news;});o.rotation.y=PI;paper.add(o);};
  // tea in a tulip glass, on a saucer with a red rim
  const glass=()=>{const o=dress(prop({shiny:[part(lathe([[0,0],[.17,.01],[.25,.045],[.24,.055],[.16,.025],[0,.02]]),'#efe9dc'),part(new T.TorusGeometry(.243,.013,6,cut(24)),'#b5362a',[0,.05,0],[PI/2,0,0]),part(lathe([[.0,.03],[.085,.035],[.1,.07],[.088,.13],[.07,.2],[.08,.28],[.105,.33],[.1,.335],[.07,.28]]),'#cdd8d3'),part(cyl(.012,.012,.3,6),'#c9c2b0',[.045,.24,.02],[.2,0,-.35])]})),tea=dress(prop({shiny:[part(lathe([[0,.05],[.094,.052],[.105,.072],[.093,.132],[.075,.2],[.084,.262],[0,.264]]),'#8a2c0e')]}));tea.children.forEach(q=>q.renderOrder=0);o.add(tea);o.tea=tea;return o;};
  const mine=glass(),yours=glass(),phone=dress(prop({shiny:[part(box(.17,.32,.03,.012),'#1c1a18')],glow:[part(new T.PlaneGeometry(.145,.28),'#a9c4cf',[0,0,.017],[0,0,0],1,.8)]}));
  // steam over a full glass
  const steam=[0,1].map(i=>{const pts=[];for(let j=0;j<=12;j++)pts.push(new T.Vector3(Math.sin(j*.9+i*2)*.035,j*.036,0));const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.011,5),new T.MeshBasicMaterial({color:'#efe9dc',transparent:true,opacity:0,depthWrite:false}));m.renderOrder=5;yours.add(m);m.position.set(i*.06-.03,.36,0);return m;});
  for(const o of[paper,fold,mine,yours,phone]){o.visible=false;g.add(o);}const CUP=[.46,TABLE_TOP+.004,-6.14];
  const hs=[new T.Vector3(),new T.Vector3()],q3=new T.Vector3(),at=(v,x,y,z)=>{const t=lady.now.tall,c=Math.cos(P.h),s=Math.sin(P.h);return v.set(P.x+(x*c+z*s)*t,P.y+y*t,P.z+(-x*s+z*c)*t);};
  // ---- finding a way for somebody on two legs: the floor in squares, as far from the furniture as can be
  const SQ=.2,W=Math.round((nav.x1-nav.x0)/SQ),H=Math.round((nav.z1-nav.z0)/SQ),X=i=>nav.x0+(i+.5)*SQ,Z=j=>nav.z0+(j+.5)*SQ,ix=x=>clamp(Math.floor((x-nav.x0)/SQ),0,W-1),jz=z=>clamp(Math.floor((z-nav.z0)/SQ),0,H-1);
  const free=(x,z)=>Math.min(nav.d[clamp(Math.floor((z-nav.z0)/.1),0,nav.h-1)*nav.w+clamp(Math.floor((x-nav.x0)/.1),0,nav.w-1)],x-nav.x0,nav.x1-x,z-nav.z0,C.y<.3&&holder()?Math.hypot(x-C.x,z-C.z)-.34:9),holder=()=>!k.away();
  function field(x,z){room();const cost=new Float32Array(W*H).fill(1e9),from=new Int32Array(W*H).fill(-1),w=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const f=free(X(i),Z(j));w[j*W+i]=f<.18?40:f<.42?1+(.42-f)*24:1+Math.max(0,.75-f)*1.2;}
    const heap=[],push=(s,f)=>{let i=heap.length;heap.push([f,s]);while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<heap.length&&heap[c][0]<heap[m][0])m=c;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return t;};
    const s0=jz(z)*W+ix(x);cost[s0]=0;push(s0,0);while(heap.length){const[f,s]=pop();if(f>cost[s]+1e-4)continue;const i=s%W,j=(s-i)/W;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a,v=j+b;if(!a&&!b||u<0||v<0||u>=W||v>=H)continue;const t=v*W+u,c=f+Math.hypot(a,b)*SQ*w[t];if(c<cost[t]-1e-5){cost[t]=c;from[t]=s;push(t,c);}}}
    return{cost,trace(s){const l=[];for(let c=s;c>=0;c=from[c])l.push([X(c%W),Z((c-c%W)/W)]);return l;}};} // from there back to where the field began
  const tight=l=>{const see=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/.1)),need=.32;for(let i=0;i<=n;i++)if(free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)<need-.02)return false;return true;},o=[l[0]];let i=0;while(i<l.length-1){let j=l.length-1;while(j>i+1&&!see(l[i],l[j]))j--;o.push(l[j]);i=j;}return o;};
  // the way in and out: past the camera, at the side rather than right in front of it
  function door(x,z){const f=field(x,z);let best=-1,bc=1e9;for(let i=2;i<W-2;i++){const s=(H-1)*W+i,c=f.cost[s]+Math.max(0,2-Math.abs(X(i)))*1.6;if(c<bc){bc=c;best=s;}}const l=tight(f.trace(best));const[a]=l[0],s=Math.sign(a)||1;return[[a+s*1.3,4.6],...l.slice(0,-1),[x,z]];}
  const way=(x,z)=>{const f=field(x,z),l=tight(f.trace(jz(P.z)*W+ix(P.x)));l[0]=[P.x,P.z];l[l.length-1]=[x,z];return l;};
  // ---- moving about
  function*wait(t,each){let q=0;while(q<t){const dt=yield;q+=dt;each?.(q,dt);}}
  function*turn(h){for(let i=0;i<150;i++){const a=wrap(h-P.h);if(Math.abs(a)<.04)break;const dt=yield;P.h+=clamp(a,-3.2*dt,3.2*dt);set('walk',{step:dt*.55*Math.min(1,Math.abs(a)*3)});}P.h=h;}
  function set(m,o={}){P.mode=m;P.o=o;}
  function*go(l,h){P.v=0;for(let i=1;i<l.length;i++){const[x,z]=l[i];let stuck=0,told=false;for(let n=0;n<900;n++){const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<.07)break;const dt=yield,a=wrap(Math.atan2(-dx,-dz)-P.h);P.h+=clamp(a,-4*dt,4*dt);
        const cx=C.x-P.x,cz=C.z-P.z,cd=Math.hypot(cx,cz),cross=holder()&&C.y<.3&&cd<.95&&(cx*dx+cz*dz)/(cd*d+.001)>.45&&stuck<2.6;if(cross){stuck+=dt;if(stuck>.35&&!told){told=true;if(k.shoo(P)&&Math.random()<.5)say(pick(LINES.shoo));}}
        const last=i===l.length-1,v=cross?0:1.5*Math.max(.15,Math.cos(clamp(a,-1.4,1.4)))*(last?Math.min(1,.35+d*.9):1);P.v=lerp(P.v,v,1-Math.exp(-7*dt));const s=Math.min(d,P.v*dt);P.x+=dx/d*s;P.z+=dz/d*s;k.nudge(P);
        if(P.v<.12)set('stand',{nod:cross?-.3:0,T:.3});else set('walk',{step:s/STRIDE/lady.now.tall});}}
    if(h!==undefined)yield*turn(h);}
  function*rise(){const o=P.hold;P.seat=false;let q=0;S.rub();while(q<.75){q+=yield;const u=ease(Math.min(1,q/.75));P.x=lerp(SEAT.x,FRONT[0],u);P.z=lerp(SEAT.z,FRONT[1],u);P.y=SEAT.y*(1-u);set('stand',{T:.7,bow:.35*Math.sin(u*PI)});}P.hold=o;}
  function*settle(mode){yield*turn(SEAT.h);let q=0;while(q<.8){q+=yield;const u=ease(Math.min(1,q/.8));P.x=lerp(FRONT[0],SEAT.x,u);P.z=lerp(FRONT[1],SEAT.z,u);P.y=SEAT.y*u;set(q<.12?'stand':mode,{T:.65});}S.rub();P.seat=true;Object.assign(P,SEAT);}
  let extra=[];const say=t=>k.talk(t),chat=()=>extra.length&&Math.random()<.6?pick(extra):pick(LINES[lady.who]);
  // ---- what is done in the armchair. Muffin on the lap comes before everything else
  const stroke=()=>{const w=Math.sin(time*2.6);cat.bones.chest.localToWorld(hs[0].set(0,.34,-.05+.12*w));cat.bones.hips.localToWorld(hs[1].set(0,.36,.05+.16*Math.sin(time*2.6+1)));return hs;};
  function*lapped(){let told=0;while(lap){yield;set('lap',{T:.4,grab:stroke(),nod:-.42,tilt:.08*Math.sin(time*.8),face:Math.sin(time*.7)>-.2?1:3});if(P.hold==='paper'&&!told&&time-lap>1.2){told=1;say(pick(LINES.page));}}}
  function*doze(t){let q=0;while(q<t&&!wish){const dt=yield;q+=dt;set('sleep',{T:.6});}}
  function*read(t){pages();P.hold='paper';let q=0,turnAt=rnd(5,8);while((q<t||lap)&&wish!=='up'){if(lap){yield*lapped();S.rub();}const dt=yield;q+=dt;P.leaf=0;if((turnAt-=dt)<0){P.leaf=Math.sin(clamp(-turnAt/.7,0,1)*PI);if(turnAt+dt>=0)S.rub();if(turnAt<-.7)turnAt=rnd(6,10);}
      set('read',{T:.5,nod:-.2,yaw:.16*Math.sin(q*1.3)*(1-P.leaf),tap:q%9>6,grab:hs});if(wish==='look'){yield*look('read');}}P.hold='fold';}
  function*tea(t){P.hold='tea';let q=0,sip=rnd(2,4);P.sip=0;mine.tea.visible=true;let left=5;while((q<t||lap)&&wish!=='up'){if(lap)yield*lapped();const dt=yield;q+=dt;if(left&&(sip-=dt)<0){const u=-sip;P.sip=ease(clamp(u/.7,0,1))*ease(clamp((2.3-u)/.6,0,1));if(u>=.7&&u-dt<.7)S.sip();if(u>2.3){sip=rnd(4,7);P.sip=0;left--;mine.tea.scale.y=.25+.16*left;if(!left)mine.tea.visible=false;}}
      set('tea',{T:.5,nod:-.1+.28*P.sip,yaw:.3*Math.sin(q*.4)*(1-P.sip),grab:hs,face:P.sip>.7?1:3});if(wish==='look')yield*look('tea');}mine.tea.scale.y=1;}
  function*scroll(t){P.hold='phone';let q=0;while((q<t||lap)&&wish!=='up'){if(lap)yield*lapped();const dt=yield;q+=dt;set('phone',{T:.5,nod:-.3,tilt:.06*Math.sin(q*.5),grab:hs,tap:q%7>5,face:q%13>10?1:3});if(q%19<dt&&q>4){S.shutter();puff(at(q3,.0,1.47,-.62).clone(),4,['#fff'],.6);}if(wish==='look')yield*look('phone');}}
  // tapped on the shoulder: looks up and has something to say
  function*look(m){wish='';say(chat());yield*wait(2.6,()=>set(m,{T:.35,nod:.1,yaw:-.25+.08*Math.sin(time*2),grab:hs}));}
  const busy=t=>({father:read,mother:tea,daughter:scroll})[lady.who](t);
  // ---- somebody leaves, somebody comes
  function*out(){yield*rise();yield*go(door(P.x,P.z).reverse());P.on=false;P.hold='';}
  function*enter(id){lady.call(id);lap=false;const to=id==='mother'?TABLE:id==='daughter'?null:FRONT;let l=door(...(to||FRONT));P.hold={father:'fold',mother:'tray',daughter:''}[id];Object.assign(P,{x:l[0][0],z:l[0][1],y:0,h:Math.atan2(l[0][0]-l[1][0],l[0][1]-l[1][1]),on:true,seat:false});
    if(id==='mother'){yield*go(l,TABLE[2]);const a=hs[1].clone();let q=0;while(q<.9){q+=yield;const u=ease(Math.min(1,q/.8));P.put=u;set('stand',{T:.3,bow:.62*Math.sin(Math.min(1,u*1.1)*PI*.6),nod:-.3,grab:hs});}P.put=0;P.hold='tea1';yours.tea.visible=true;cup=1;S.cup();say(pick(LINES.tea));yield*wait(.7,()=>set('stand',{T:.4,grab:[hs[0],null]}));yield*go(way(...FRONT));}
    else if(id==='daughter'){const s=k.spot(),side=nav.gap(s.x-.86,s.z,1)>nav.gap(s.x+.86,s.z,1)?-1:1;if(!k.asleep()&&!k.away()&&!view&&nav.gap(s.x+side*.86,s.z,1)>.38){yield*go(door(s.x+side*.86,s.z),side*PI/2);yield*love(s,side);}else if(k.asleep())later=[time+3,pick(LINES.hush)];yield*go(way(...FRONT));}
    else yield*go(l);}
  const TABLE=[.52,-5.32,0];
  // on her knees beside Muffin
  function*love(s,side){let q=0;yield*wait(.7,()=>set('kneel',{T:.6}));say(pick(LINES.call));here=false;let asked=0;
    while(q<11&&!here){if(k.free()&&q>asked){asked=q+6;k.invite(s,side);}q+=yield;const w=Math.max(0,Math.sin(q*9));hs[side>0?0:1].set(s.x+side*.24,.05+.08*w,s.z+.1);if(w<.02&&q%.7<.02)S.pat();set('kneel',{T:.3,bow:.12,nod:.05,grab:side>0?[hs[0],null]:[null,hs[1]],face:1});if(view)break;}
    if(here){q=0;let n=3;while(here&&q<22&&!view){const dt=yield;q+=dt;if((n-=dt)<0){n=rnd(6,9);say(pick(LINES.love));}const w=Math.sin(time*2.7),roll=Math.abs(C.roll)>.3;if(roll){cat.bones.chest.localToWorld(hs[0].set(0,-.2,.1+.12*w));cat.bones.hips.localToWorld(hs[1].set(0,-.24,-.05-.1*w));}else{cat.bones.head.localToWorld(hs[0].set(0,.36+.02*w,-.22+.13*w));cat.bones.hips.localToWorld(hs[1].set(0,.32,-.12+.2*w));}
        if(side<0)[hs[0].x,hs[1].x,hs[0].y,hs[1].y,hs[0].z,hs[1].z]=[hs[1].x,hs[0].x,hs[1].y,hs[0].y,hs[1].z,hs[0].z];set('kneel',{T:.35,bow:.38+.03*w,nod:-.1,tilt:.1*Math.sin(q*.9),grab:hs,face:q%8<5?1:3});}k.parted();}
    yield*wait(.6,()=>set('stand',{T:.55}));}
  // ---- the whole day long
  const night=()=>{const h=k.hour();return h>=23.5||h<7;};let first=true;
  function*day(){for(;;){
      if(wish==='up')wish='';
      if(night()&&Math.random()<.85||Math.random()<(first?.3:.25)){yield*doze(night()?rnd(50,90):rnd(14,24));if(wish){const w=wish;wish='';if(w==='look'){say(pick(LINES.sleep));yield*wait(2.4,()=>set('phone',{T:.4,nod:.05,yaw:-.25,face:3}));}}else if(night())continue;}
      yield*busy(first?rnd(16,24):rnd(26,40));first=false;if(night())continue;
      while(view||k.busy())yield*busy(4);
      yield*out();yield*wait(rnd(1.5,2.5));const id=pick(['mother','father','daughter'].filter(q=>q!==lady.who));lady.prepare(id,k.R);yield*wait(rnd(2,5));while(view)yield;
      yield*enter(id);const m={father:'read',mother:'tea',daughter:'phone'}[id];yield*settle(m);}}
  return{P,LINES,say:l=>say(pick(l)),
    // back in the armchair and fast asleep, as at the start of a run; awake: up to something already, as when you come home
    reset(awake){Object.assign(P,SEAT,{on:true,seat:true,hold:'',mode:'sleep',o:{},v:0});lap=false;here=false;wish='';view='';later=null;first=true;for(const o of[paper,fold,mine,yours,phone])o.visible=false;cup=0;run=awake?day():null;},
    get asleep(){return P.on&&P.seat&&P.mode==='sleep';},get sits(){return P.on&&P.seat&&!wish;},get reads(){return P.on&&P.seat&&P.mode==='read';},get where(){return!P.on?'':P.seat?'seat':'room';},
    // Muffin is on the lap now, or has left it
    onLap(v){if(!v)lap=false;else if(!lap)lap=time||1;},arrive(){here=true;},leave(){here=false;},
    poke(){if(!P.on||wish||P.hold==='tray')return false;if(P.seat)wish='look';else say(chat());return true;},set extra(l){extra=l||[];},
    drink(){if(cup!==1)return false;cup=2;yours.tea.visible=false;S.sip();say(pick(LINES.cup));return true;},get cup(){return cup;},CUP,
    script(f){run=f({P,set,wait,go,way,door,out,enter,settle,rise,read,tea,scroll,doze,love,FRONT});},
    head(v){return at(v,0,P.seat?2.29:P.mode==='kneel'?2.0:2.62,-.05);},
    draw(dt,t,v){time=t;view=v;lady.hide=9;her.scale.setScalar(1);if(later&&t>later[0]){if(P.on)say(later[1]);later=null;}if((v==='move'||v==='paint')&&P.on&&!P.seat){this.reset(1);view=v;}if(run)run.next(dt);her.visible=P.on;yours.visible=cup>0;if(cup)yours.position.set(...CUP);steam.forEach((m,i)=>{m.visible=cup===1;const u=(t*.3+i*.5)%1;m.position.y=.32+u*.22;m.material.opacity=.34*Math.sin(u*PI);});
      const r=P.on&&P.hold,s=lady.now.tall;her.position.set(P.x,P.y,P.z);her.rotation.set(0,P.h,0);
      paper.visible=r==='paper';fold.visible=r==='fold';mine.visible=r==='tray'||r==='tea'||r==='tea1';phone.visible=r==='phone';if(r==='tray')yours.visible=true;
      if(r==='paper'){const flat=P.flat=lerp(P.flat||0,lap?1:0,1-Math.exp(-7*dt));at(paper.position,0,lerp(1.5,1.19,flat),lerp(-.74,-.62,flat));if(flat>.5)paper.position.y=P.y+.775;paper.rotation.set(0,0,0);paper.rotation.order='YXZ';paper.rotation.set(lerp(-.42,-1.5,flat),P.h,.05*Math.sin(t*1.1)+(P.leaf||0)*.12);paper.scale.setScalar(1+.0*s);paper.updateMatrixWorld();if(P.mode==='read'){paper.localToWorld(hs[0].set(-PW*.47,-.12,.03));paper.localToWorld(hs[1].set(PW*.47-(P.leaf||0)*.5,-.12+(P.leaf||0)*.22,.03));}}
      else if(r==='fold'){at(fold.position,-.36*(s>1.05?1.25:1),1.12,-.16);fold.rotation.set(-.25,P.h+.5,.1);at(hs[0],-.38*(s>1.05?1.25:1),1.32,-.2);if(P.mode==='walk')P.o.grab=[hs[0],null];}
      else if(r==='tray'||r==='tea1'){const b=.02*Math.sin(t*6);at(mine.position,-.27,1.5+b,-.56);hs[0].copy(mine.position).add(q3.set(0,-.03,0));if(r==='tray'){at(yours.position,.27,1.5-b,-.56);if(P.put)yours.position.lerp(q3.set(...CUP),P.put);hs[1].copy(yours.position).add(q3.set(0,.02,0));}yours.rotation.y=mine.rotation.y=P.h;P.o.grab=[hs[0],r==='tray'?hs[1]:P.o.grab?.[1]||null];}
      else if(r&&P.mode==='lap'){if(r==='tea'){at(mine.position,.95/s,.56/s,-.1);mine.rotation.set(0,P.h,0);}else{at(phone.position,.95/s,.57/s,-.1);phone.rotation.set(-PI/2,0,P.h);}} // put aside, both hands are needed
      else if(r==='tea'){const u=P.sip||0;at(mine.position,lerp(.14,.02,u),lerp(1.19,1.73,u),lerp(-.52,-.5,u));mine.rotation.set(0,P.h,0);mine.rotateX(u*.55);hs[1].copy(mine.position).add(q3.set(0,.1,0));at(hs[0],-.2,1.12,-.5);}
      else if(r==='phone'){at(phone.position,.04,1.43,-.58);phone.rotation.order='YXZ';phone.rotation.set(-.5,P.h,0);at(hs[1],.12,1.35,-.56);at(hs[0],-.09,1.33,-.55);}
      if(P.on)lady.pose(P.mode,t,0,P.o);}};
}
