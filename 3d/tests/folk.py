# python3 tests/folk.py : the family at home. Hours of room life: people come and go without walking through things or Muffin,
# answer when tapped, make way for a run, and she lies down on the paper
import os,sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');fail=[]
def ok(n,c,x=''):
    print('ok  ' if c else 'FAIL',n,x);c or fail.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);errs=[]
    g=b.new_page(viewport={'width':390,'height':844});g.on('pageerror',lambda e:errs.append(e.stack[:500]))
    g.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined;window.requestAnimationFrame=()=>0;window.TESTING=1;localStorage.muffin3d_v1='{\"mama\":14,\"runs\":3,\"seen\":{\"leave\":1},\"gift\":{\"d\":99999},\"goods\":[\"yarn\",\"bed\",\"post\",\"tree\",\"fire\",\"nip\",\"tower\",\"tank\",\"robot\"]}'")
    g.goto('file://'+os.path.abspath('../docs/3d/index.html'));g.wait_for_timeout(1500)
    g.evaluate("window.RR=G.R.render;G.R.render=()=>{};G.room.gift.visible=false;window.F=G.room.folk;G.room.clock='2026-12-28T13:00:00';window.go=(t,f)=>{for(let i=0;i<t*30;i++){G.idle(1/30);if(f&&f())return i/30;}return -1;};1")
    # twenty minutes of an afternoon, looked at in every frame
    r=g.evaluate("""()=>{const R=G.room,C=R.C,A=Object.values(F.cast),seen={},did={},who={},n=[0,0,0,0],far={},v=G.holder.position.clone(),q=v.clone();let deep=0,cat=0,out=0,jump=0,close=0,feet=0,changes=0,said=0,walkers=0;const t0=R.onTalk;R.onTalk=t=>{said++;t0(t);};
      F.reset(1);for(const a of A){a.lx=a.P.x;a.lz=a.P.z;a.on=a.P.on;}
      const hold=(a,k,o,side)=>{if(!o?.visible)return;a.m.palm(side,v);o.getWorldPosition(q);const d=v.distanceTo(q);far[k]=Math.max(far[k]||0,+d.toFixed(2));};
      for(let i=0;i<30*60*20;i++){Object.assign(G.pet.p,{food:80,nap:80,clean:80,fun:80,hap:80,box:0});G.idle(1/30);did[R.doing]=1;const on=A.filter(a=>a.P.on);n[on.length]++;if(on.filter(a=>!a.P.seat).length>1)walkers++;
        for(const a of A){const P=a.P;if(P.on){seen[P.mode]=(seen[P.mode]||0)+1;who[a.id]=(who[a.id]||0)+1;}if(a.on&&!P.on)changes++;
          if(P.on&&a.on&&Math.hypot(P.x-a.lx,P.z-a.lz)>.14)jump++;a.lx=P.x;a.lz=P.z;a.on=P.on;
          if(P.on&&P.mode==='walk'&&!P.seat&&P.z<.7){const d=R.nav.gap(P.x,P.z,1);if(d<.06)deep++;if(Math.abs(P.x)>3.7||P.z<-8.6)out++;if(C.y<.3&&Math.hypot(C.x-P.x,C.z-P.z)<.42)cat++;for(const b of on)if(b!==a&&b.P.seat){if(Math.hypot(P.x-b.P.x,P.z-b.P.z)<.7)close++;const f=F.SEATS[b.P.at].feet;if(Math.hypot(P.x-f[0],P.z-f[1])<.3)feet++;}}
          if(P.on&&i%7===0){const g0=F.props;if(P.hold==='tray'||P.hold==='tea1')hold(a,'saucer',g0.dish,-1);if(P.hold==='tea'){hold(a,'saucer',g0.dish,-1);if(P.sip>.5&&P.sip<2.3)hold(a,'glass',g0.mine,1);}if(P.hold==='phone')hold(a,'phone',g0.phone,-1);if(P.hold==='fold')hold(a,'fold',g0.fold,-1);}}}
      R.onTalk=t0;return{seen,who,changes,said,deep,cat,out,jump,close,feet,walkers,far,n:n.map(x=>Math.round(x/360)),did:Object.keys(did)};}""");print(r)
    ok('everybody drops in',len(r['who'])==3 and r['changes']>=5,(r['who'],r['changes']));ok('mostly there is company, seldom one alone',r['n'][2]+r['n'][3]>60 and r['n'][0]<8 and r['n'][3]>3,r['n']);ok('one on their feet at a time',r['walkers']==0,r['walkers']);ok('nobody walks through the furniture',r['deep']<30 and r['out']==0,(r['deep'],r['out']));ok('nor through each other, nor over their feet',r['close']==0 and r['feet']<45,(r['close'],r['feet']));ok('nor over Muffin',r['cat']<130,r['cat']);ok('nobody jumps',r['jump']==0,r['jump']);ok('they do things',all(k in r['seen'] for k in('read','tea','phone','kneel','sleep','lap')),r['seen']);ok('she lies on the paper and lets herself be stroked',('news' in r['did'] or 'lap' in r['did']) and 'petme' in r['did'],r['did']);ok('they talk, but not all the time',30<r['said']<330,r['said'])
    ok('things are in the hand that holds them',set(r['far'])=={'saucer','glass','phone','fold'} and r['far']['saucer']<.1 and r['far']['glass']<.15 and r['far']['phone']<.12 and r['far']['fold']<.25,r['far'])
    # tapped: an answer over the head; the glass of tea can be drunk once
    r=g.evaluate("""()=>{G.room.show(true);G.lady.call('father');F.script(k=>k.read(60),'father');G.room.act('sit');go(4);const v=G.holder.position.clone();G.cam.updateMatrixWorld();G.room.headOf(v).project(G.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];}""")
    if 0<r[0]<390:g.mouse.click(*r);g.evaluate("go(.2)");ok('answers a tap',not g.evaluate("document.querySelector('#talk').hidden") and len(g.inner_text('#talk'))>5,g.inner_text('#talk'))
    else:ok('answers a tap',g.evaluate("G.room.poke('father')&&(go(.2),!document.querySelector('#talk').hidden)"))
    ok('and falls silent again',0<g.evaluate("go(9,()=>document.querySelector('#talk').hidden)"))
    r=g.evaluate("""()=>{{const a=F.script(function*(k){yield*k.enter('mid');yield*k.settle('tea');yield*k.tea(20);},'mother');go(1);go(40,()=>a.P.seat);}const a=F.cup,b=G.room.drink(),c=G.room.drink();return[a,b,c,F.cup];}""");ok('tea is served and drunk once',r==[1,True,False,2],r)
    # a run started while somebody is on the way: she sits in the chair again, asleep, for the opening scene
    r=g.evaluate("""()=>{F.reset(0);F.script(k=>k.out());go(2.5);const was=F.where;G.room.play(()=>{});go(.2);return[was,F.where,G.room.film!=null,G.her.position.x.toFixed(2)];}""");ok('back in the chair for the opening scene',r[0]=='room' and r[1]=='seat' and r[3]=='2.10',r)
    # moved furniture, any arrangement: still finds a way
    r=g.evaluate("""()=>{G.home();G.room.gift.visible=false;let bad=0,trips=0;const R=G.room;for(let q=0;q<14;q++){R.settle({});for(const k of['bed','nip','post','bowl','tower','tray'])for(let i=0;i<8;i++){const was=[...R.spot(k)],o=R.lug(k,Math.random()*7-3.5,Math.random()*8-7,Math.random()*6.28);if(o){R.set(k);break;}R.back(k,was);}
        F.reset(0);const P=F.script(k=>k.out()).P;const t=go(40,()=>{if(P.mode==='walk'&&!P.seat&&P.z<.7&&R.nav.gap(P.x,P.z,1)<.05)bad++;return !P.on;});if(t<0)bad+=1000;const N=F.script(function*(k){yield*k.enter('left');yield*k.settle('phone');},'daughter').P;go(.1);const s=go(70,()=>{if(N.mode==='walk'&&!N.seat&&N.z<.7&&R.nav.gap(N.x,N.z,1)<.05)bad++;return N.seat&&N.mode==='phone';});if(s<0)bad+=1000;trips++;}R.settle({});return[bad,trips];}""");ok('finds a way through any arrangement',r[0]<90,r)
    # at night they mostly sleep
    r=g.evaluate("""()=>{const R=G.room;R.clock='2026-12-28T03:00:00';R.daylight();F.reset(1);let s=0,n=0;for(let i=0;i<30*300;i++){G.idle(1/30);for(const a of Object.values(F.cast))if(a.P.on){n++;if(a.P.mode==='sleep')s++;}}return s/n;}""");ok('asleep at night',r>.5,round(r,2))
    # the others stay on the sofa while the opening scene goes on, and the conversation finds its answers
    r=g.evaluate("""()=>{const R=G.room;R.clock='2026-12-28T13:00:00';R.daylight();F.reset(0);for(const i in F.cast)F.cast[i].gone();const c=F.cast;c.father.sit('mid');c.father.run=c.father.read(90);c.mother.sit('left');c.mother.run=c.mother.tea(90);go(1);const l=[],t0=R.onTalk;R.onTalk=t=>{l.push(t);t0(t);};F.talk();go(12);R.onTalk=t0;R.play(()=>{});go(.5);const a=[c.father.P.seat,c.mother.P.on,c.mother.body.visible,G.lady.who];R.skip(()=>{});return[l.length,...a];}""");ok('company during the opening scene, and a talk before it',r[0]>=2 and r[1:]==[True,True,True,'father'],r)
    # hands that stroke him lie on his coat: not in it, not above it (his tail may brush an arm). Measured from the middle of the hand (7 cm thick) and along the arm to the real skin
    r=g.evaluate("""()=>{const R=G.room,V=G.cam.position.constructor,A=new V(),B=new V(),D=new V(),t=new V(),n=new V(),q=new V(),v=new V(),out={};
      const depth=a=>{let m=null;G.cat.group.traverse(o=>{if(!m&&o.isSkinnedMesh&&o.visible)m=o;});G.holder.updateMatrixWorld(true);const P=[],c=m.geometry.attributes.position.count,N=m.geometry.index.array;const SI=m.geometry.attributes.skinIndex,tail=[];for(let i=0;i<c;i++){tail.push(/^t\\d/.test(m.skeleton.bones[SI.getX(i)].name));m.getVertexPosition(i,v);v.applyMatrix4(m.matrixWorld);P.push(v.x,v.y,v.z);}
        return[-1,1].map(s=>{const f=s<0?a.m.fL:a.m.fR;f.updateWorldMatrix(true,false);return[-.48,-.34,-.2].map(y=>{const c=f.localToWorld(new V(0,y,0));let b=9,g=1;for(let i=0;i<N.length;i+=3){if(tail[N[i]])continue;A.fromArray(P,N[i]*3);if(Math.abs(A.x-c.x)>.4||Math.abs(A.z-c.z)>.4)continue;B.fromArray(P,N[i+1]*3);D.fromArray(P,N[i+2]*3);t.copy(A).add(B).add(D).divideScalar(3);const d=t.distanceTo(c);if(d<b){b=d;n.copy(B).sub(A).cross(q.copy(D).sub(A));g=Math.sign(c.dot(n)-t.dot(n))||1;}}return b*g;});});};
      const watch=(w,a,k,on)=>{let deep=9,near=9,low='';for(let i=0;i<k;i++){go(.37);if(!on())continue;for(const l of depth(a)){if(Math.min(...l)<Math.min(deep,.03))low=[R.C.pose,l.map(q=>+q.toFixed(3))].join(' ');deep=Math.min(deep,...l);near=Math.min(near,l[0]);}}out[w]=[+deep.toFixed(3),+near.toFixed(3),low];};
      const well=f=>Object.assign(G.pet.p,{food:80,nap:80,clean:80,fun:80,hap:80,box:0,asleep:false,fat:f});
      for(const f of[0,1]){let a=F.cast.daughter,n=0;do{well(f);R.act('sit');for(const i in F.cast)F.cast[i].gone();a.run=a.visit('left');}while(go(40,()=>a.P.mode==='kneel'&&a.P.o.bow>.3)<0&&n++<6);
        watch('sits '+f,a,9,()=>a.P.o.bow>.3&&Math.abs(R.C.roll)<.1);go(12,()=>Math.abs(R.C.roll)>1.2);watch('belly '+f,a,9,()=>a.P.o.bow>.3&&Math.abs(R.C.roll)>1.2);
        for(const id in F.cast){well(f);for(const i in F.cast)F.cast[i].gone();a=F.cast[id];a.sit('mid');a.run=a.busy(90);go(1);R.act('lap');go(25,()=>a.lap&&a.P.mode==='lap'&&R.C.y>.6&&R.C.pose!=='air');go(1);watch('lap '+id+' '+f,a,14,()=>a.lap&&a.P.mode==='lap'&&R.C.y>.6&&R.C.pose!=='air');}}
      G.pet.p.fat=0;F.reset(1);return out;}""");ok('hands lie on his coat, not in it',len(r)==10 and all(.015<v[0]<9 and v[1]<.12 for v in r.values()),r)
    # whoever chases him can be seen, whatever was going on in the room when the run began, also when he is caught and when it starts again
    r=g.evaluate("""()=>{const out=[],R=G.room,see=w=>{const L=G.lady.now;let o=L.root,up=true;while(o){up=up&&o.visible;if(o===G.scene)break;o=o.parent;}if(L.root.parent!==G.her||!up||!o)out.push(w+' '+G.lady.who);},steps=n=>{for(let i=0;i<n;i++){G.step();G.draw(1/60);}};
      for(let q=0;q<9;q++){G.home();G.room.gift.visible=false;F.reset(1);go(q*9+(q>4?3:0));const m=F.mover?'walking':'sitting';if(q%3===1){R.play(()=>{});go(.6);R.skip(()=>{});}G.start(5+q);G.P.gap=3;steps(20);G.P.gap=3;G.draw(1/60);see('run, '+m);G.P.safe=0;G.P.die('lady','sofa');steps(150);see('caught, '+m);steps(500);G.start(50+q);G.P.gap=3;steps(9);G.P.gap=3;G.draw(1/60);see('again');}
      G.home();go(1);return out;}""");ok('the chaser can be seen in every run',not r,r)
    ok('no page errors',not errs,errs[:2]);b.close()
print(len(fail),'FAIL');sys.exit(len(fail)>0)
