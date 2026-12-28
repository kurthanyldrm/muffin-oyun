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
    r=g.evaluate("""()=>{const R=G.room,C=R.C,P=F.P,seen={},did={},who={};let deep=0,cat=0,out=0,jump=0,floor=0,lx=P.x,lz=P.z,on=P.on,changes=0,said=0;const v=G.holder.position.clone();const t0=R.onTalk;R.onTalk=t=>{said++;t0(t);};
      for(let i=0;i<30*60*14;i++){Object.assign(G.pet.p,{food:80,nap:80,clean:80,fun:80,box:0});G.idle(1/30);seen[P.mode]=(seen[P.mode]||0)+1;did[R.doing]=1;if(P.on)who[G.lady.who]=(who[G.lady.who]||0)+1;if(on&&!P.on)changes++;
        if(P.on&&on&&Math.hypot(P.x-lx,P.z-lz)>.14)jump++;lx=P.x;lz=P.z;on=P.on;
        if(P.on&&!P.seat&&P.mode==='walk'&&P.z<.7){const d=R.nav.gap(P.x,P.z,1);if(d<.06)deep++;if(Math.abs(P.x)>3.7||P.z<-8.6)out++;if(C.y<.3&&Math.hypot(C.x-P.x,C.z-P.z)<.42)cat++;}}
      R.onTalk=t0;return{seen,who,changes,said,deep,cat,out,jump,did:Object.keys(did)};}""");print(r)
    ok('everybody drops in',len(r['who'])==3 and r['changes']>=6,(r['who'],r['changes']));ok('nobody walks through the furniture',r['deep']<20 and r['out']==0,(r['deep'],r['out']));ok('nor over Muffin',r['cat']<90,r['cat']);ok('nobody jumps',r['jump']==0,r['jump']);ok('they do things',all(k in r['seen'] for k in('read','tea','phone','kneel','sleep','lap')),r['seen']);ok('she lies on the paper and lets herself be stroked','news' in r['did'] and 'petme' in r['did'],r['did']);ok('they talk, but not all the time',8<r['said']<140,r['said'])
    # tapped: an answer over the head; the glass of tea can be drunk once
    r=g.evaluate("""()=>{G.room.show(true);G.lady.call('father');F.reset();F.script(k=>k.read(60));G.room.act('sit');go(4);const v=G.holder.position.clone();G.cam.updateMatrixWorld();G.room.headOf(v).project(G.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];}""")
    if 0<r[0]<390:g.mouse.click(*r);g.evaluate("go(.2)");ok('answers a tap',not g.evaluate("document.querySelector('#talk').hidden") and len(g.inner_text('#talk'))>5,g.inner_text('#talk'))
    else:ok('answers a tap',g.evaluate("G.room.poke()&&(go(.2),!document.querySelector('#talk').hidden)"))
    ok('and falls silent again',0<g.evaluate("go(9,()=>document.querySelector('#talk').hidden)"))
    r=g.evaluate("""()=>{G.lady.call('father');F.reset();F.script(function*(k){yield*k.enter('mother');yield*k.settle('tea');yield*k.tea(20);});go(40,()=>F.P.seat);const a=F.cup,b=G.room.drink(),c=G.room.drink();return[a,b,c,F.cup];}""");ok('tea is served and drunk once',r==[1,True,False,2],r)
    # a run started while somebody is on the way: she sits in the chair again, asleep, for the opening scene
    r=g.evaluate("""()=>{F.reset();F.script(k=>k.out());go(2.5);const was=F.where;G.room.play(()=>{});go(.2);return[was,F.where,G.room.film!=null,G.her.position.x.toFixed(2)];}""");ok('back in the chair for the opening scene',r[0]=='room' and r[1]=='seat' and r[3]=='2.75',r)
    # moved furniture, any arrangement: still finds a way
    r=g.evaluate("""()=>{G.home();G.room.gift.visible=false;let bad=0,trips=0;const R=G.room,P=F.P;for(let q=0;q<14;q++){R.settle({});for(const k of['bed','nip','post','carton','bowl','tower','tray'])for(let i=0;i<8;i++){const was=[...R.spot(k)],o=R.lug(k,Math.random()*7-3.5,Math.random()*8-7,Math.random()*6.28);if(o){R.set(k);break;}R.back(k,was);}
        F.reset();F.script(k=>k.out());const t=go(40,()=>{if(P.mode==='walk'&&!P.seat&&P.z<.7&&R.nav.gap(P.x,P.z,1)<.05)bad++;return !P.on;});if(t<0)bad+=1000;F.script(function*(k){yield*k.enter('daughter');yield*k.settle('phone');});const s=go(70,()=>{if(P.mode==='walk'&&!P.seat&&P.z<.7&&R.nav.gap(P.x,P.z,1)<.05)bad++;return P.seat&&P.mode==='phone';});if(s<0)bad+=1000;trips++;}R.settle({});return[bad,trips];}""");ok('finds a way through any arrangement',r[0]<90,r)
    # at night they mostly sleep
    r=g.evaluate("""()=>{const R=G.room;R.clock='2026-12-28T03:00:00';R.daylight();F.reset(1);let s=0,n=0;for(let i=0;i<30*240;i++){G.idle(1/30);n++;if(F.asleep)s++;}return s/n;}""");ok('asleep at night',r>.5,round(r,2))
    ok('no page errors',not errs,errs[:2]);b.close()
print(len(fail),'FAIL');sys.exit(len(fail)>0)
