// The family when it is awake. One, two or three of them are in the room: they doze, read the paper, drink tea, look at a phone,
// talk to each other, get up and go, and somebody else comes in with something in hand. Like Muffin's day it is written as small
// scripts (generators that are fed the time), one for each person and one that decides who comes and who goes. Only one is on
// their feet at a time. What Muffin does with them (lies down on the paper, asks to be stroked) is here too.
import * as T from 'three';
import {part,prop,canvasTex} from './world.js';
import {lit,cut,OPT} from './light.js';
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
// what they say to each other: who, what
const TALKS=[
  [['father','Çay var mı?'],['mother','Ayağın var mı? Mutfakta.']],
  [['mother','Kediyi sen mi besledin?'],['father','Hayır. Yani bir kere. İki.']],
  [['father','Kumanda nerede?'],['mother','Üstünde oturuyorsun.']],
  [['mother','Bu kedi şişmanladı sanki.'],['father','Ona şişman deme, duyuyor.']],
  [['mother','Bırak şu telefonu biraz.'],['daughter','Muffin\'in fotoğrafına bakıyorum ama.']],
  [['daughter','Anne, Muffin bana göz kırptı!'],['mother','Uykusu gelmiştir, abartma.']],
  [['mother','Odanı topladın mı?'],['daughter','Muffin toplayacaktı.']],
  [['daughter','Baba, Muffin kilo mu aldı?'],['father','Kemikleri iri onun.']],
  [['father','Bu kediyi eve kim getirdi?'],['daughter','En çok seven sen oldun ama.']],
  [['daughter','Gazetede ne var baba?'],['father','Muffin yine manşette.']],
  [['father','Bu akşam ne yiyoruz?'],['mother','Ne bulursak.'],['daughter','Muffin balık istiyormuş.']],
  [['mother','Kim oynadı bu vazoyla?'],['father','Ben değilim.'],['daughter','Muffin de değilmiş.']]];
const HEADS=[['KEDİLER','HAKLI ÇIKTI'],['KÖRFEZDE','BALIK BOL'],['KOLTUK','DAVASI BİTTİ'],['BUGÜN','UYKU VAR']];
// a paper that does not exist, for people who have a cat
const pageTex=n=>canvasTex(512,340,(g,W,H)=>{let s=11+n;const R=()=>(s=s*16807%2147483647)/2147483647;g.fillStyle='#e9e2cf';g.fillRect(0,0,W,H);g.fillStyle='rgba(120,100,60,.16)';g.fillRect(W/2-3,0,6,H);
  const lines=(x,y,w,h)=>{g.fillStyle='#7d776a';for(let q=y;q<y+h;q+=7)g.fillRect(x,q,w*(q+7>=y+h?.6:.92+R()*.08),2.4);},x=W/2+16,w=W/2-32;
  g.fillStyle='#b5362a';g.font='400 40px S,serif';g.textAlign='center';g.fillText('Mırıltı',x+w/2,46);g.fillStyle='#17130f';g.fillRect(x,58,w,2);g.font='800 31px A,sans-serif';const[a,b]=HEADS[n%HEADS.length];g.fillText(a,x+w/2,92,w);g.fillText(b,x+w/2,123,w);
  g.fillStyle='#8a8f92';g.fillRect(x,136,w*.56,104);g.fillStyle='#3c4144';const cx=x+w*.28;g.beginPath();g.ellipse(cx,206,34,30,0,0,7);g.arc(cx,176,22,0,7);g.fill();g.beginPath();g.moveTo(cx-21,172);g.lineTo(cx-17,146);g.lineTo(cx-3,158);g.moveTo(cx+21,172);g.lineTo(cx+17,146);g.lineTo(cx+3,158);g.fill();g.fillStyle='#e9e2cf';g.beginPath();g.arc(cx-8,175,3.4,0,7);g.arc(cx+8,175,3.4,0,7);g.fill();
  lines(x+w*.62,138,w*.38,104);lines(x,254,w*.46,70);lines(x+w*.54,254,w*.46,70);
  for(let c=0;c<2;c++)lines(18+c*(w/2+4),24,w/2-8,150);g.fillStyle='#17130f';for(let i=0;i<7;i++)for(let j=0;j<7;j++){g.strokeStyle='#17130f';g.lineWidth=1.4;g.strokeRect(20+i*16,196+j*17,16,17);if(R()<.24)g.fillRect(20+i*16,196+j*17,16,17);}lines(150,198,w-134,118);});
const PW=1.42,PH=.94,PS=.78,TEA=.58;
// where one sits: next to each other under the window, and on the side of the long end. front: where one stands before sitting down
const seat=(x,z,h)=>({x,y:SEAT.y,z,h,front:[x-Math.sin(h)*1.38,z-Math.cos(h)*1.38],feet:[x-Math.sin(h)*.9,z-Math.cos(h)*.9,.3]});
export const SEATS={mid:seat(SEAT.x,SEAT.z,SEAT.h),left:seat(1.2,-7.85,PI+.42),end:seat(3.06,-5.95,PI*.7)};
export function makeFolk(k){
  const{g,dress,lady,her,C,nav,room,puff,cat}=k,IDS=['mother','father','daughter'],MANY=OPT.lite?2:3;
  let time=0,view='',cup=0,mover=null,speaker=null,later=null,extra=[],here=false,plan=null,talked=-99,hush=0;
  const q3=new T.Vector3(),q4=new T.Quaternion(),e3=new T.Euler();
  // ---- what they carry. The paper: two leaves with a fold in the middle
  const leaf=q=>{const n=6,geo=new T.PlaneGeometry(PW/2,PH,n,1),p=geo.attributes.position,u=geo.attributes.uv;for(let i=0;i<p.count;i++){const x=p.getX(i)+PW/4,t=x/(PW/2);p.setXYZ(i,q*x,p.getY(i),-.13*t+.1*Math.sin(t*PI));u.setX(i,.5+q*t/2);}if(q<0){const ix=geo.index.array;for(let i=0;i<ix.length;i+=3)[ix[i],ix[i+1]]=[ix[i+1],ix[i]];}geo.computeVertexNormals();return part(geo,'#ffffff');};
  let news=null;const paper=new T.Group(),fold=dress(prop({fabric:[part(box(.4,.5,.045),'#e2dac4'),part(box(.35,.075,.05),'#b5362a',[0,.17,0]),...[0,1,2,3].map(i=>part(box(.34,.02,.05),'#8a8476',[0,.07-i*.065,0]))]}));
  const pages=()=>{if(news)return;news=lit({MAP:pageTex(Math.random()*4|0),VLIT:1,vc:1,amb:1.3});news.side=T.DoubleSide;const o=prop({fabric:[leaf(1),leaf(-1)]});o.traverse(q=>{if(q.isMesh)q.material=news;});o.rotation.y=PI;paper.add(o);};
  // tea in a tulip glass, on a saucer with a red rim. The glass comes off the saucer when somebody drinks
  const saucer=()=>dress(prop({shiny:[part(lathe([[0,0],[.17,.01],[.25,.045],[.24,.055],[.16,.025],[0,.02]]),'#efe9dc'),part(new T.TorusGeometry(.243,.013,6,cut(24)),'#b5362a',[0,.05,0],[PI/2,0,0])]}));
  const tulip=()=>{const o=dress(prop({shiny:[part(lathe([[.0,.03],[.085,.035],[.1,.07],[.088,.13],[.07,.2],[.08,.28],[.105,.33],[.1,.335],[.07,.28]]),'#cdd8d3'),part(cyl(.012,.012,.3,6),'#c9c2b0',[.045,.24,.02],[.2,0,-.35])]})),tea=new T.Group();for(const l of[[[0,.05],[.094,.052],[.105,.072],[.096,.12],[0,.121]],[[0,.118],[.096,.119],[.075,.2],[0,.201]],[[0,.199],[.075,.2],[.084,.262],[0,.264]]])tea.add(dress(prop({shiny:[part(lathe(l),'#8a2c0e')]})));o.add(tea);o.tea=tea;return o;};
  const dish=saucer(),mine=tulip(),yours=new T.Group(),full=tulip(),phone=dress(prop({shiny:[part(box(.14,.28,.026,.012),'#1c1a18')],glow:[part(new T.PlaneGeometry(.12,.245),'#a9c4cf',[0,0,.0145],[0,0,0],1,.8)]}));yours.add(saucer(),full);yours.tea=full.tea;for(const o of[dish,mine,yours])o.scale.setScalar(TEA);
  // steam over a full glass
  const steam=[0,1].map(i=>{const pts=[];for(let j=0;j<=12;j++)pts.push(new T.Vector3(Math.sin(j*.9+i*2)*.035,j*.036,0));const m=new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts),18,.011,5),new T.MeshBasicMaterial({color:'#efe9dc',transparent:true,opacity:0,depthWrite:false}));m.renderOrder=5;yours.add(m);m.position.set(i*.06-.03,.36,0);return m;});
  const ALL=[paper,fold,dish,mine,yours,phone];for(const o of ALL){o.visible=false;g.add(o);}const CUP=[.5,TABLE_TOP+.004,-6.2],TABLE=[.52,-5.4,0];
  // ---- somebody. P: where and how they are; m: the body, lent by the family; it is in the hands of `her` while it walks
  const cast={};for(const id of IDS)cast[id]={id,m:null,body:g.add(new T.Group()).children.at(-1),run:null,wish:'',lap:0,gaze:null,look:0,since:0,hs:[new T.Vector3(),new T.Vector3()],P:{x:0,y:0,z:0,h:PI,mode:'sleep',o:{},on:false,seat:false,at:'mid',hold:'',v:0,su:1,sip:-1,left:5,put:0,flat:0,open:0}};
  const people=()=>IDS.map(i=>cast[i]).filter(a=>a.P.on),seated=()=>people().filter(a=>a.P.seat),on=s=>people().find(a=>a.P.seat&&a.P.at===s),taken=s=>people().some(a=>a.P.at===s);
  const at=(a,v,x,y,z)=>{const t=a.m.tall,P=a.P,c=Math.cos(P.h),s=Math.sin(P.h);return v.set(P.x+(x*c+z*s)*t,P.y+y*t,P.z+(-x*s+z*c)*t);};
  const ahead=(P,v,x,y,z)=>{const c=Math.cos(P.h),s=Math.sin(P.h);return v.set(x*c+z*s,y,-x*s+z*c);}; // a way in their own directions
  function embody(a){a.m=lady.prepare(a.id);if(a===mover){if(lady.who!==a.id||a.m.root.parent!==her)lady.call(a.id);}else if(a.m.root.parent!==a.body){a.body.add(a.m.root);a.m.root.visible=true;}}
  const say=(a,t)=>{speaker=a;hush=time+2.2+t.length*.045;k.talk(t);};
  // ---- finding a way for somebody on two legs: the floor in squares, as far from the furniture as can be
  const SQ=.2,W=Math.round((nav.x1-nav.x0)/SQ),H=Math.round((nav.z1-nav.z0)/SQ),X=i=>nav.x0+(i+.5)*SQ,Z=j=>nav.z0+(j+.5)*SQ,ix=x=>clamp(Math.floor((x-nav.x0)/SQ),0,W-1),jz=z=>clamp(Math.floor((z-nav.z0)/SQ),0,H-1),holder=()=>!k.away();
  const discs=not=>people().filter(a=>a!==not).map(a=>a.P.seat?SEATS[a.P.at].feet:[a.P.x,a.P.z,a.P.mode==='kneel'?.55:.42]);
  let feet=[];const free=(x,z)=>{let d=Math.min(nav.d[clamp(Math.floor((z-nav.z0)/.1),0,nav.h-1)*nav.w+clamp(Math.floor((x-nav.x0)/.1),0,nav.w-1)],x-nav.x0,nav.x1-x,z-nav.z0,C.y<.3&&holder()?Math.hypot(x-C.x,z-C.z)-.34:9);for(const q of feet)d=Math.min(d,Math.hypot(x-q[0],z-q[1])-q[2]+.08);return d;};
  function field(x,z){room();feet=discs(mover);const cost=new Float32Array(W*H).fill(1e9),from=new Int32Array(W*H).fill(-1),w=new Float32Array(W*H);for(let j=0;j<H;j++)for(let i=0;i<W;i++){const f=free(X(i),Z(j));w[j*W+i]=f<.18?40:f<.42?1+(.42-f)*24:1+Math.max(0,.75-f)*1.2;}
    const heap=[],push=(s,f)=>{let i=heap.length;heap.push([f,s]);while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<heap.length&&heap[c][0]<heap[m][0])m=c;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return t;};
    const s0=jz(z)*W+ix(x);cost[s0]=0;push(s0,0);while(heap.length){const[f,s]=pop();if(f>cost[s]+1e-4)continue;const i=s%W,j=(s-i)/W;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++){const u=i+a,v=j+b;if(!a&&!b||u<0||v<0||u>=W||v>=H)continue;const t=v*W+u,c=f+Math.hypot(a,b)*SQ*w[t];if(c<cost[t]-1e-5){cost[t]=c;from[t]=s;push(t,c);}}}
    return{cost,trace(s){const l=[];for(let c=s;c>=0;c=from[c])l.push([X(c%W),Z((c-c%W)/W)]);return l;}};} // from there back to where the field began
  const tight=l=>{const see=(a,b)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),n=Math.max(1,Math.ceil(L/.1)),need=.32;for(let i=0;i<=n;i++)if(free(a[0]+(b[0]-a[0])*i/n,a[1]+(b[1]-a[1])*i/n)<need-.02)return false;return true;},o=[l[0]];let i=0;while(i<l.length-1){let j=l.length-1;while(j>i+1&&!see(l[i],l[j]))j--;o.push(l[j]);i=j;}return o;};
  // the way in and out: past the camera, at the side rather than right in front of it
  function door(x,z){const f=field(x,z);let best=-1,bc=1e9;for(let i=2;i<W-2;i++){const s=(H-1)*W+i,c=f.cost[s]+Math.max(0,2-Math.abs(X(i)))*1.6;if(c<bc){bc=c;best=s;}}const l=tight(f.trace(best));const[a]=l[0],s=Math.sign(a)||1;return[[s*4.7,6.4],[s*3.1,5],...l.slice(0,-1),[x,z]];}
  // ---- a hand on Muffin's coat. One stroke: along with the hair and pressed on, then back through the air: how far along, how high
  const nn=new T.Vector3(),want3=new T.Vector3(),strokes=t=>{const p=t-Math.floor(t);return p<.68?[ease(p/.68),0]:[1-ease((p-.68)/.32),.075*Math.sin((p-.68)/.32*PI)];};
  // the hand is an egg, longer along the arm: how thick it is towards the skin depends on how the arm comes in
  function fur(a,h,track,x,u,lift,up,dt){if(dt===undefined){dt=up;up=0;}const P=a.P,back=nn.set(P.x,P.y+.9,P.z);cat.group.updateWorldMatrix(true,true);const s=Math.sign(cat.bones.hips.worldToLocal(back).x)||1;cat.feel(track,s*x,u,want3,nn);
    const sh=at(a,q3,h===a.hs[0]?-.2:.2,P.mode==='kneel'?1.32:1.5,-.2).sub(want3).normalize(),c=Math.abs(sh.dot(nn)),r=.079*a.m.arm*Math.sqrt((1.22*c)**2+.98*(1-c*c))-.006;want3.addScaledVector(nn,r+lift+(up||0));
    if(h.distanceTo(want3)>.6)h.copy(want3);else h.lerp(want3,1-Math.exp(-16*dt));}
  // ---- what each of them can do. A little world of verbs around one person
  for(const id of IDS){const a=cast[id],P=a.P,hs=a.hs,front=()=>SEATS[P.at].front;
    const way=(x,z)=>{const f=field(x,z),l=tight(f.trace(jz(P.z)*W+ix(P.x)));l[0]=[P.x,P.z];l[l.length-1]=[x,z];return l;},set=(m,o={})=>{P.mode=m;P.o=o;};
    function*wait(t,each){let q=0;while(q<t){const dt=yield;q+=dt;each?.(q,dt);}}
    function*turn(h){for(let i=0;i<150;i++){const d=wrap(h-P.h);if(Math.abs(d)<.04)break;const dt=yield;P.h+=clamp(d,-3.2*dt,3.2*dt);set('walk',{step:dt*.55*Math.min(1,Math.abs(d)*3)});}P.h=h;}
    function*go(l,h){P.v=0;for(let i=1;i<l.length;i++){const[x,z]=l[i];let stuck=0,told=false;for(let n=0;n<900;n++){const dx=x-P.x,dz=z-P.z,d=Math.hypot(dx,dz);if(d<.07)break;const dt=yield,w=wrap(Math.atan2(-dx,-dz)-P.h);P.h+=clamp(w,-4*dt,4*dt);
          const cx=C.x-P.x,cz=C.z-P.z,cd=Math.hypot(cx,cz),cross=holder()&&C.y<.3&&cd<.95&&(cx*dx+cz*dz)/(cd*d+.001)>.45&&stuck<2.6;if(cross){stuck+=dt;if(stuck>.35&&!told){told=true;if(k.shoo(P)&&Math.random()<.5)say(a,pick(LINES.shoo));}}
          const last=i===l.length-1,v=cross?0:1.5*Math.max(.15,Math.cos(clamp(w,-1.4,1.4)))*(last?Math.min(1,.35+d*.9):1);P.v=lerp(P.v,v,1-Math.exp(-7*dt));const s=Math.min(d,P.v*dt);P.x+=dx/d*s;P.z+=dz/d*s;k.nudge(P);
          if(P.v<.12)set('stand',{nod:cross?-.3:0,T:.3});else set('walk',{step:s/STRIDE/a.m.tall});}}
      if(h!==undefined)yield*turn(h);}
    function*rise(){mover=a;const o=P.hold,s=SEATS[P.at];P.seat=false;let q=0;S.rub();while(q<.75){q+=yield;const u=ease(Math.min(1,q/.75));P.x=lerp(s.x,s.front[0],u);P.z=lerp(s.z,s.front[1],u);P.y=s.y*(1-u);P.su=1-u;set('stand',{T:.7,bow:.35*Math.sin(u*PI)});}P.hold=o;}
    function*settle(mode){const s=SEATS[P.at];yield*turn(s.h);let q=0;while(q<.8){q+=yield;const u=ease(Math.min(1,q/.8));P.x=lerp(s.front[0],s.x,u);P.z=lerp(s.front[1],s.z,u);P.y=s.y*u;P.su=u;set(q<.12?'stand':mode,{T:.65});}S.rub();P.seat=true;P.x=s.x;P.y=s.y;P.z=s.z;P.h=s.h;P.su=1;a.since=time;if(mover===a)mover=null;}
    const chat=()=>extra.length&&Math.random()<.6?pick(extra):pick(LINES[id]);
    // ---- in one's seat. Muffin on the lap comes before everything else: one hand holds on to what it has, the other strokes
    function*lapped(){let told=0;while(a.lap){yield;set('lap',{T:.4,nod:-.42,tilt:.08*Math.sin(time*.8),face:Math.sin(time*.7)>-.2?1:3});if(P.hold==='paper'&&!told&&time-a.lap>1.2){told=1;say(a,pick(LINES.page));}}}
    function*doze(t){let q=0;P.hold=P.hold==='tea'?'tea1':P.hold==='tea1'?'tea1':'';while(q<t&&!a.wish){const dt=yield;q+=dt;set('sleep',{T:.6});}}
    const over=(q,t)=>q>=t&&!a.lap;
    function*read(t){pages();P.hold='paper';P.open=0;let q=0,turnAt=rnd(5,8);while(!over(q,t)){if(a.lap){yield*lapped();S.rub();}const dt=yield;q+=dt;P.open=Math.min(1,P.open+dt/.9);P.leaf=0;if((turnAt-=dt)<0){P.leaf=Math.sin(clamp(-turnAt/.7,0,1)*PI);if(turnAt+dt>=0)S.rub();if(turnAt<-.7)turnAt=rnd(6,10);}
        set('read',{T:.5,nod:-.2,yaw:.16*Math.sin(q*1.3)*(1-P.leaf),tap:q%9>6});if(a.wish)yield*answer('read');}}
    // from the lap to the glass, up to the mouth, and all the way back
    function*tea(t){P.hold='tea';let q=0,sip=rnd(2,4);P.sip=-1;P.left=5;while(!over(q,t)){if(a.lap){P.sip=-1;yield*lapped();}const dt=yield;q+=dt;if(P.left&&(sip-=dt)<0){const u=-sip;P.sip=u;if(u>=1.2&&u-dt<1.2)S.sip();if(u>1.6&&u-dt<=1.6)P.left--;if(u>3){sip=rnd(4,7);P.sip=-1;}}
        const up=lift(P.sip);set('tea',{T:.5,nod:-.12+.2*up,yaw:.3*Math.sin(q*.4)*(1-up),face:up>.7?1:3});if(a.wish)yield*answer('tea');}}
    function*scroll(t){P.hold='phone';let q=0;while(!over(q,t)){if(a.lap)yield*lapped();const dt=yield;q+=dt;set('phone',{T:.5,nod:-.3,tilt:.06*Math.sin(q*.5),tap:q%7>5,face:q%13>10?1:3});if(q%19<dt&&q>4){S.shutter();puff(at(a,q3,.0,1.47,-.62).clone(),4,['#fff'],.6);}if(a.wish)yield*answer('phone');}}
    // tapped on the shoulder: looks up and has something to say
    function*answer(m){a.wish='';say(a,chat());yield*wait(2.6,()=>{if(P.sip>=0)P.sip=-1;set(m,{T:.35,nod:.1,yaw:-.25+.08*Math.sin(time*2)});});}
    const busy={father:read,mother:tea,daughter:scroll}[id];
    // ---- somebody leaves, somebody comes
    function*out(){mover=a;P.sip=-1;P.hold={paper:'fold',fold:'fold',tea:'tea1',tea1:'tea1'}[P.hold]||'';yield*rise();yield*go(door(P.x,P.z).reverse());P.on=false;P.hold='';if(mover===a)mover=null;}
    function*enter(s){P.at=s||P.at;mover=a;a.lap=0;a.wish='';const f=front(),to=id==='mother'?TABLE:id==='daughter'?null:f,l=door(...(to||f));Object.assign(P,{hold:{father:'fold',mother:'tray',daughter:''}[id],x:l[0][0],z:l[0][1],y:0,h:Math.atan2(l[0][0]-l[1][0],l[0][1]-l[1][1]),on:true,seat:false,su:0,sip:-1,put:0,left:5});embody(a);
      if(id==='mother'){yield*go(l,TABLE[2]);let q=0;while(q<.85){q+=yield;const u=ease(Math.min(1,q/.75));P.put=u;set('stand',{T:.25,bow:.86*u,nod:-.2*u});}P.hold='tea1';yours.tea.visible=true;cup=1;S.cup();say(a,pick(LINES.tea));q=0;while(q<.6){q+=yield;P.put=1-ease(q/.6);set('stand',{T:.3,bow:.86*P.put});}P.put=0;yield*go(way(...f));}
      else if(id==='daughter'){const c=k.spot(),side=nav.gap(c.x-.86,c.z,1)>nav.gap(c.x+.86,c.z,1)?-1:1;if(!k.asleep()&&!k.away()&&!view&&nav.gap(c.x+side*.86,c.z,1)>.38){yield*go(door(c.x+side*.86,c.z),side*PI/2);yield*love(c,side);}else if(k.asleep())later=[time+3,a,pick(LINES.hush)];yield*go(way(...f));}
      else yield*go(l);}
    // on her knees beside Muffin
    function*love(s,side){let q=0;yield*wait(.7,()=>set('kneel',{T:.6}));say(a,pick(LINES.call));here=false;let asked=0;
      while(q<11&&!here){if(k.free()&&q>asked){asked=q+6;k.invite(s,side);}q+=yield;const w=Math.max(0,Math.sin(q*9));hs[side>0?0:1].set(s.x+side*.24,.05+.08*w,s.z+.1);if(w<.02&&q%.7<.02)S.pat();set('kneel',{T:.3,bow:.12,nod:.05,grab:side>0?[hs[0],null]:[null,hs[1]],face:1});if(view)break;}
      if(here){q=0;let n=3;while(here&&q<22&&!view){const dt=yield;q+=dt;if((n-=dt)<0){n=rnd(6,9);say(a,pick(LINES.love));}const w=Math.sin(time*2.7),turned=Math.min(1,Math.abs(C.roll)/1.35),over=turned>.5,near=side>0?0:1,far=1-near,up=.2*Math.sin(turned*PI);
          // his head and his back, or his belly with one hand, while the other rests on her knee
          if(over)fur(a,hs[near],'belly',.35,.5+.38*Math.sin(time*2.5),up,dt);else{fur(a,hs[near],'crown',.5,...strokes(time*.62),up,dt);fur(a,hs[far],'spine',.6,...strokes(time*.4+.45),up,dt);}
          if(over)hs[far].lerp(at(a,want3,far?.27:-.27,.66,-.3),1-Math.exp(-10*dt));
          set('kneel',{T:.35,bow:.38+.03*w,nod:-.1,tilt:.1*Math.sin(q*.9),grab:hs,high:over?1.3:.7,face:q%8<5?1:3});}k.parted();}
      yield*wait(.6,()=>set('stand',{T:.55}));}
    const REST={father:'read',mother:'tea',daughter:'phone'}[id];
    // sitting there for as long as it lasts
    function*stay(first){for(;;){if(night()&&Math.random()<.85||!night()&&P.at==='mid'&&Math.random()<(first?.3:.18)){yield*doze(night()?rnd(50,90):rnd(14,24));if(a.wish){a.wish='';say(a,pick(LINES.sleep));yield*wait(2.4,()=>set('phone',{T:.4,nod:.05,yaw:-.25,face:3}));}else if(night())continue;}first=false;yield*busy(rnd(24,40));}}
    function*visit(s){yield*enter(s);yield*settle(REST);yield*stay();}
    Object.assign(a,{set,wait,turn,go,way,rise,settle,read,tea,scroll,doze,busy,out,enter,love,stay,visit,chat,get FRONT(){return front();},
      sit(s,m='sleep'){const q=SEATS[s];Object.assign(P,{x:q.x,y:q.y,z:q.z,h:q.h,at:s,on:true,seat:true,mode:m,o:{},hold:'',v:0,su:1,sip:-1,put:0,left:5});a.lap=0;a.wish='';a.gaze=null;a.look=0;a.since=time;if(mover===a)mover=null;},
      gone(){Object.assign(P,{on:false,seat:false,hold:''});a.run=null;a.lap=0;a.wish='';if(mover===a)mover=null;}});}
  // how far a sip has got: 0 the glass stands on its saucer, 1 it is at the mouth
  const RA=.45,RB=1.1,RC=1.75,RD=2.4,RE=2.85,lift=u=>u<RA?0:ease(clamp((u-RA)/(RB-RA),0,1))*(1-ease(clamp((u-RC)/(RD-RC),0,1))),near=u=>u<0?0:ease(clamp(u/RA,0,1))*(1-ease(clamp((u-RD)/(RE-RD),0,1)));
  const night=()=>{const h=k.hour();return h>=23.5||h<7;},pause=t=>function*(){let q=0;while(q<t)q+=yield;}();
  // the place that is left; the middle one first, because that is where the lap is
  const seatFor=()=>['mid','left',...(MANY>2?['end']:[])].find(s=>!taken(s)&&(s!=='end'||!k.toCouch()&&!(C.y>.3&&holder()&&Math.hypot(C.x-3.3,C.z+6.1)<1.4)&&nav.gap(...SEATS.end.front,1)>.3&&nav.gap(SEATS.end.feet[0],SEATS.end.feet[1],1)>.12));
  // ---- who comes and who goes. Mostly there are two of them, now and then three, seldom somebody alone
  function*director(first){yield*pause(first?rnd(7,13):rnd(3,5));for(;;){
      while(view||mover||time<hush)yield;const l=seated(),n=l.length,want=night()?1+(n>1&&Math.random()<.5?1:0):pick(MANY>2?[2,2,2,2,3]:[2]);
      const absent=IDS.filter(i=>!cast[i].P.on);let s;
      if(n<want&&absent.length&&(s=seatFor())){const a=cast[pick(absent)];lady.prepare(a.id,k.R);yield*pause(rnd(.6,1.4));if(view||mover)continue;a.run=a.visit(s);yield;while(mover)yield;yield*pause(rnd(26,48));}
      else if(n>1&&Math.random()<(n>2?.6:.3)){const w=l.filter(a=>!a.lap&&!(a.P.at==='mid'&&k.busy())&&time-a.since>70&&a.P.mode!=='sleep');if(w.length){const a=w.sort((p,q)=>p.since-q.since)[0];a.run=a.out();while(mover)yield;yield*pause(rnd(10,18));}else yield*pause(4);}
      else{const c=TALKS.filter(t=>t!==talked&&t.every(([i])=>cast[i].P.seat&&cast[i].P.mode!=='sleep'));if(c.length)yield*converse(pick(c));yield*pause(rnd(9,20));}}}
  function*converse(t){talked=t;const ids=[...new Set(t.map(q=>q[0]))];for(let i=0;i<t.length;i++){const a=cast[t[i][0]];if(!a.P.on||view)break;for(const j of ids)cast[j].gaze={to:cast[j===a.id?t[(i||1)-(i?1:0)][0]:a.id],till:time+3.4};say(a,t[i][1]);yield*pause(2.1+t[i][1].length*.045);}}
  // ---- drawing. First the hands are sent to where they should be, then the pose is taken, then things go where the hands are
  function reach(a){const P=a.P,o=P.o,r=P.hold,[l,h]=a.hs,su=P.su;if(P.mode==='kneel'||P.mode==='sleep'&&r!=='tea1')return;const L=(x,y,z)=>at(a,l,x,y,z),R=(x,y,z)=>at(a,h,x,y,z),b=.012*Math.sin(time*6)*(1-su);
    if(P.mode==='lap'){ // the hand that is free, or both, and never one arm over the other; up in the air as long as he is still on his way
      const both=!r||r==='paper',still=C.y>.6&&/sleep|loaf|sit|knead/.test(C.pose)&&Math.abs(wrap(C.h-(a.lh??9)))<.01,soon=1-Math.exp(-5/60),right=cat.bones.head.getWorldPosition(q3).sub(cat.bones.hips.getWorldPosition(q5)).dot(ahead(P,q4v,1,0,0))>=0;a.calm=still?(a.calm||0)+1/60:0;
      // as long as he turns round and treads she opens her arms to make room for him
      if(a.calm<.35){h.lerp(at(a,want3,.84,1.4,-.06),soon);if(both)l.lerp(at(a,want3,-.84,1.4,-.06),soon);}
      else if(both){fur(a,right?h:l,'crown',.3,...strokes(time*.6+.4),0,1/60);fur(a,right?l:h,'spine',.25,...strokes(time*.42),0,1/60);}else fur(a,h,right?'crown':'spine',.25,...strokes(time*.46),0,1/60);
      if(!both)L(-.66,1.42,-.3);a.lh=C.h;o.grab=[l,h];o.high=.7;return;}
    if(r==='tray'||r==='tea1'){L(lerp(-.25,-.17,su),lerp(1.44,1.13,su)+b,lerp(-.5,-.46,su));let hand=null;if(P.put>0||r==='tray'){R(.25,1.44-b,-.5);if(P.put>0)h.lerp(q3.set(...CUP).sub(ahead(P,q4v,0,.05,-.05)),P.put);hand=h;}o.grab=[l,hand];}
    else if(r==='tea'){L(-.12,1.15,-.48);const u=P.sip,n=near(u);R(.2,.93,-.44);if(n>0){hand0(a,h,lift(u),n);}o.grab=[l,h];}
    else if(r==='phone'){L(-.04,1.33,-.5);R(.1,1.36+.02*Math.max(0,Math.sin(time*5))*(Math.sin(time*.7)>0?1:0),-.55);o.grab=[l,h];}
    else if(r==='paper'){const f=P.leaf||0,w=PW*PS*.47*(.35+.65*ease(P.open));L(-w,1.27,-.6);R(w-f*.42,1.27+f*.2,-.6);o.grab=[l,h];}}
  const q4v=new T.Vector3(),q5=new T.Vector3(),q6=new T.Vector3();
  // the hand that drinks: beside the glass, wherever that is just now
  const GRIP=[.082,-.098,-.025]; // from the palm to the foot of the glass, seen from the drinker: towards the left, down, forward
  function hand0(a,h,up,n){const P=a.P;q5.copy(dish.position);q5.y+=.012;a.m.mouth(q6).add(ahead(P,q4v,0,-.165,-.045));q5.lerp(q6,up);q5.y+=.05*Math.sin(up*PI);q5.sub(ahead(P,q4v,-GRIP[0],GRIP[1],GRIP[2]));h.lerp(q5,n);}
  function carry(a){const P=a.P,m=a.m,r=P.hold,l=q3;
    if(a.id==='father'){paper.visible=r==='paper';fold.visible=r==='fold';
      if(r==='fold'){m.palm(-1,l);const f=m.fL;fold.position.copy(f.localToWorld(l.set(.0,-.66,-.015)));fold.quaternion.setFromRotationMatrix(f.matrixWorld).multiply(q4.setFromEuler(e3.set(0,PI/2,0)));}
      if(paper.visible){const flat=P.flat=lerp(P.flat||0,a.lap?1:0,.2),w=PW*PS*.47,op=.35+.65*ease(P.open);paper.scale.set(PS*op,PS,PS);paper.rotation.order='YXZ';paper.rotation.set(lerp(-.42,-1.5,flat),P.h,.05*Math.sin(time*1.1)*(1-flat)+(P.leaf||0)*.1);
        m.palm(-1,l);q5.set(-w*op,-.12*PS,.03).applyEuler(paper.rotation);paper.position.copy(l).sub(q5);if(flat>.01){at(a,q5,0,1.19,-.62);q5.y=P.y+.775;paper.position.lerp(q5,flat);}}}
    else if(a.id==='mother'){const h=r==='tray'||r==='tea'||r==='tea1';dish.visible=mine.visible=h;mine.tea.children.forEach((q,i)=>q.visible=P.left>i*2);if(!h)return;
      m.palm(-1,l);dish.position.copy(l).add(ahead(P,q4v,0,.05,-.05));dish.rotation.y=P.h;const u=P.sip,held=r==='tea'&&u>=RA&&u<=RD;mine.rotation.order='YXZ';
      if(held){m.palm(1,l);mine.position.copy(l).add(ahead(P,q4v,-GRIP[0],GRIP[1],GRIP[2]));mine.rotation.set(.55*lift(u)*(u>RB*.9&&u<RC*1.1?1:.6),P.h,0);}else{mine.position.copy(dish.position);mine.position.y+=.012;mine.rotation.set(0,P.h,0);}
      if(r==='tray'){m.palm(1,l);yours.position.copy(l).add(ahead(P,q4v,0,.05,-.05));yours.rotation.y=P.h;}}
    else{phone.visible=r==='phone';if(!phone.visible)return;m.palm(-1,l);phone.position.copy(l).add(ahead(P,q4v,.045,.075,-.035));phone.rotation.order='YXZ';phone.rotation.set(-.5,P.h,.08);}}
  function show(a,dt){const P=a.P;embody(a);const o=a===mover?her:a.body;o.visible=true;o.position.set(P.x,P.y,P.z);o.rotation.set(0,P.h,0);reach(a);
    const z=a.gaze&&time<a.gaze.till&&P.mode!=='sleep'&&P.mode!=='kneel'?a.gaze.to:null;a.look=lerp(a.look,z?1:0,1-Math.exp(-6*dt));if(z)a.dir=clamp(wrap(Math.atan2(P.x-z.P.x,P.z-z.P.z)-P.h),-1,1);if(a.look>.01){P.o.yaw=lerp(P.o.yaw||0,a.dir||0,a.look);P.o.nod=lerp(P.o.nod??-.1,.05,a.look);}
    a.m.pose(P.mode,time,0,P.o);carry(a);}
  const away=a=>{a.body.visible=false;if(a.id==='father')paper.visible=fold.visible=false;else if(a.id==='mother')dish.visible=mine.visible=false;else phone.visible=false;};
  const lead=()=>on('mid')||seated()[0]||cast[lady.who];
  return{cast,LINES,SEATS,props:{paper,fold,dish,mine,yours,phone},say:l=>{const a=on('mid')||seated()[0];if(a)say(a,pick(l));},discs:()=>discs(),
    // at the start of a run (awake 0) whoever sits in the middle is fast asleep and the others stay where they are; when you come
    // home (awake 1) they are up to something already
    reset(awake){const a=awake?cast[lady.who]:lead();for(const i of IDS){const b=cast[i];if(b!==a&&(awake||!b.P.seat||b.P.at==='mid'))b.gone();b.gaze=null;}mover=null;here=false;view='';later=null;speaker=a;a.sit('mid');a.run=null;for(const o of ALL)o.visible=false;cup=0;plan=null;if(!awake)return;
      a.run=a.stay(1);plan=director(1);if(!night()&&Math.random()<.6){const b=cast[pick(IDS.filter(i=>i!==a.id))];b.sit('left');b.run=b.stay();}},
    // the run begins: whoever sits in the middle gets up and goes after him, so the body has to be back in the hands of the chase
    rush(){const a=lead();mover=null;for(const i of IDS)away(cast[i]);lady.call(a.id);her.visible=true;return a.id;},
    // while somebody jumps up in a scene of its own, the others go on sitting there
    scene(dt,t,f){time=t;const a=lead();for(const i of IDS){const b=cast[i];if(b!==a&&b.P.on&&b.run&&b.run.next(dt).done)b.run=null;}const was=mover;mover=a;if(lady.who!==a.id||lady.now.root.parent!==her)lady.call(a.id);away(a);for(const i of IDS){const b=cast[i];if(b===a)continue;if(b.P.on)show(b,dt);else away(b);}f();mover=was===a?null:was;yours.visible=cup>0;},
    get P(){return(mover||lead()).P;},get mover(){return mover;},get asleep(){return on('mid')?.P.mode==='sleep';},get sits(){const a=on('mid');return!!a&&!a.wish;},get reads(){return on('mid')?.P.mode==='read';},get where(){return mover?'room':seated().length?'seat':'';},get couch(){return!taken('end');},get count(){return people().length;},
    // Muffin is on the lap now, or has left it
    onLap(v){const a=on('mid');if(a)a.lap=v?a.lap||time||1:0;},arrive(){here=true;},leave(){here=false;},get kneeler(){return mover;},
    points(){return people().map(a=>{at(a,q3,0,a.P.seat?1.75:a.P.mode==='kneel'?1.4:2.0,-.1);return[a.id,q3.x,q3.y,q3.z];});},
    hush(){for(const o of ALL)if(mover&&(o===fold||o===dish||o===mine||o===phone||o===yours&&mover.P.hold==='tray'))o.visible=false;},
    // the tops of the other heads, so that what one says does not cover somebody's face
    tops(){return people().filter(a=>a!==speaker).map(a=>{at(a,q3,0,a.P.seat?2.38:a.P.mode==='kneel'?2.1:2.8,-.05);return[q3.x,q3.y,q3.z];});},
    // is one of them under the finger? near(x, y, z) tells
    tap(near){for(const a of people()){at(a,q3,0,a.P.seat?2.0:a.P.mode==='kneel'?1.7:2.35,-.1);if(near(q3.x,q3.y,q3.z)||near(q3.x,q3.y-.7,q3.z))return a.id;}return'';},
    poke(id){const a=cast[id]||lead();if(!a.P.on||a.wish||a.P.hold==='tray')return false;if(a.P.seat)a.wish='look';else say(a,a.chat());return true;},set extra(l){extra=l||[];},
    // somebody has something to say about what has just happened
    cry(l){const c=people().filter(a=>a.P.mode!=='sleep'),a=c.length?pick(c):null;if(a&&l[a.id]){for(const b of c)b.gaze=null;say(a,pick(l[a.id]));}},
    drink(){if(cup!==1)return false;cup=2;yours.tea.visible=false;S.sip();const a=people().find(q=>q.id==='mother')||people()[0];if(a)say(a,pick(LINES.cup));return true;},get cup(){return cup;},CUP,
    script(f,id){const a=cast[id||lady.who];plan=null;for(const i of IDS)if(cast[i]!==a)cast[i].gone();if(!a.P.on)a.sit('mid');a.run=f(a);return a;},direct(){plan=director(1);},talk(){const c=TALKS.filter(t=>t.every(([i])=>cast[i].P.seat));plan=c.length?converse(c[0]):null;return c.length;},
    head(v){const a=speaker?.P.on?speaker:lead();if(!a.m)embody(a);return at(a,v,0,a.P.seat?2.29:a.P.mode==='kneel'?2.0:2.62,-.05);},
    draw(dt,t,v){time=t;view=v;lady.hide=9;her.scale.setScalar(1);if(later&&t>later[0]){if(later[1].P.on)say(later[1],later[2]);later=null;}if((v==='move'||v==='paint')&&mover){lady.call(lead().id);this.reset(1);view=v;}plan?.next(dt);for(const i of IDS){const a=cast[i];if(a.run&&a.run.next(dt).done)a.run=null;}
      her.visible=!!mover;yours.visible=cup>0||people().some(a=>a.P.hold==='tray');if(cup){yours.position.set(...CUP);yours.rotation.y=0;}steam.forEach((m,i)=>{m.visible=cup===1;const u=(t*.3+i*.5)%1;m.position.y=.32+u*.22;m.material.opacity=.34*Math.sin(u*PI);});
      for(const i of IDS){const a=cast[i];if(a.P.on)show(a,dt);else away(a);}}};
}
