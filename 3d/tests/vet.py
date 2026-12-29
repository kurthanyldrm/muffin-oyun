# python3 tests/vet.py : he falls ill of a dirty tray, is put into his box with fingers no quicker than anybody's, goes to the vet and
# comes home. Everything is done by touching the picture and the buttons, like a player does it
import os,sys,json,random
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');bad=0
def ok(n,c,x=''):
    global bad
    print('ok  ' if c else 'FAIL',n,x);bad+=not c
HELP="""window.txt=i=>document.getElementById(i).textContent;window.vis=()=>[...document.querySelectorAll('.lay:not([hidden])')].map(e=>e.id).join();
window.spot=(x,y,z)=>{G.scene.updateMatrixWorld();const v=G.cam.position.clone().set(x,y,z).project(G.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];};
window.tapAt=(x,y)=>{const e=document.elementFromPoint(x,y)||document.body;for(const t of['pointerdown','pointerup'])e.dispatchEvent(new PointerEvent(t,{bubbles:true,clientX:x,clientY:y,pointerId:1,isPrimary:true}));return e.id||e.tagName;};
window.go=(t,f)=>{for(let i=0;i<t*30;i++){G.idle(1/30);if(f&&f())return i/30;}return-1;};
// a player: sees something, needs `slow` seconds to react, and cannot tap more often than every `gap` seconds
window.play=(slow,gap,limit,aim=.03)=>{const c=G.room.carrier,s=c.s,C=G.room.C,H={run:0,rim:0,lid:0,latch:0,miss:0};let t=0,next=0,seen=-1,w='',past=[],claws=0,c0=false;const R=()=>(Math.random()-.5)*aim*innerWidth;
  while(t<limit&&s.phase!=='done'){G.idle(1/30);t+=1/30;H[s.phase]=(H[s.phase]||0)+1/30;past.push(s.hiss>0);if(past.length>Math.round(slow*22))past.shift();const now=s.phase==='run'?(s.eye===2?'now':''):s.phase==='rim'?(past[0]?'':'rim'):s.phase==='lid'?(s.up<.3?'down':''):s.phase==='latch'?'latch':'';if(now!==w){w=now;seen=t;}if(!now||t-seen<slow||t<next)continue;next=t+gap;
    let p=null;if(now==='now')p=spot(C.x,.45,C.z);else if(now==='down'){document.getElementById('crb').click();continue;}else{const l=c.marks();if(!l.length)continue;p=spot(...l[0]);}tapAt(p[0]+R(),p[1]+R());if(s.claw)claws++;}
  return{won:s.phase==='done',t:+t.toFixed(1),...Object.fromEntries(Object.entries(H).map(([k,v])=>[k,+v.toFixed(1)])),fails:s.fails,bonks:s.bonks,claws};};"""
def page(b,w=390,h=780,save='{}'):
    g=b.new_page(viewport={'width':w,'height':h});g.errs=[];g.on('pageerror',lambda e:g.errs.append(e.stack[:400]))
    g.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined;window.requestAnimationFrame=()=>0;window.TESTING=1;if(!localStorage.muffin3d_v1)localStorage.muffin3d_v1='%s'"%save)
    g.goto('file://'+os.path.abspath('../docs/3d/index.html'));g.wait_for_timeout(1300);g.evaluate("G.R.render=()=>{};G.room.gift.visible=false;"+HELP);return g
SAVE='{"mama":9,"score":9000,"runs":5,"seen":{"leave":1,"shoe":1,"look":1},"gift":{"d":99999},"goods":["yarn","bed","post","tower"]}'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    g=page(b,save=SAVE);g.evaluate("G.room.clock='2026-12-28T12:00:00';Object.assign(G.pet.p,{food:80,clean:80,fun:80,hap:70,box:4,foul:10,asleep:false,up:Date.now()+9e5,load:0});go(1.2)")
    ok('before that he is said to be in danger','hastalanacak' in g.evaluate("txt('best')"),g.evaluate("txt('best')"))
    g.evaluate("G.pet.p.foul=20;G.pet.p.t-=6e4;go(1.2)");ok('ill: the line says so and has a button',g.evaluate("!!G.pet.p.ill&&txt('best').includes('Veterinere götür')"),g.evaluate("txt('best')"))
    ok('it is in the diary',g.evaluate("G.rec.diary.some(e=>e.x.includes('Karnım'))"));ok('fewer pillows',g.evaluate("G.pet.bonus")==-.25)
    r=g.evaluate("(()=>{const l={};go(20);for(let i=0;i<60*30;i++){G.idle(1/30);l[G.room.doing]=1;}return Object.keys(l)})()");ok('at home he lies about and strains, and does not play','ache' in r and not set(r)&{'moth','paper','zoom','yarn','tail','wreck'},r)
    g.evaluate("G.pet.p.asleep=true;go(1)");g.click('#best button');ok('asleep he is woken up first',g.evaluate("!G.pet.p.asleep&&vis()")=='crate');g.evaluate("go(4)");
    ok('while he looks nobody gets him',g.evaluate("(()=>{for(let i=0;i<12;i++){go(9,()=>G.room.carrier.s.eye===1);go(.3);const C=G.room.C;tapAt(...spot(C.x,.45,C.z));go(.2);}return G.room.carrier.s.phase;})()")=='run')
    m=g.evaluate("G.rec.mama");g.click('#crb');r=g.evaluate("[go(6,()=>txt('crt').includes('Yerken')),G.room.carrier.s.treats,G.rec.mama]");ok('a treat holds him for a while',r[0]>=0 and r[1]==1,r)
    # home before it is done, from every step
    for ph,how in(('run',''),('rim',"go(9,()=>s.eye===2);s.hit='got';go(3,()=>s.phase==='rim');go(.8)"),('lid',"go(9,()=>s.eye===2);s.hit='got';go(3,()=>s.phase==='rim');go(.8);for(const k in s.paws){s.paws[k].on=false;s.paws[k].t=0;}go(1);for(const k in s.paws){s.paws[k].on=false;s.paws[k].t=0;}go(3,()=>s.phase==='lid')")):
        g.evaluate("if(vis()!=='crate')toVet?.();1") if False else None
        if g.evaluate("vis()")!='crate':g.evaluate("go(.6)");g.click('#best button');g.evaluate("go(1.5)")
        g.evaluate("(()=>{const s=G.room.carrier.s;%s})()"%how);got=g.evaluate("G.room.carrier.s.phase");g.click('#crq');g.evaluate("go(2)");c=g.evaluate("[G.room.C.x,G.room.C.y,G.room.C.z,G.room.carrier.on]");ok(f'given up at "{ph}": he is back on the floor',got==ph and g.evaluate("vis()")=='menu' and abs(c[1])<.9 and not c[3] and abs(c[0])<3.6,c)
    g.evaluate("go(.6)");g.click('#best button');g.evaluate("go(1.5)");r=g.evaluate("(()=>{const s=G.room.carrier.s,m=()=>G.room.carrier.marks()[0];go(9,()=>s.eye===2);s.hit='got';go(3,()=>s.phase==='rim');go(.6);tapAt(...spot(...m()));const a=Object.values(s.paws).filter(q=>!q.on).length;go(6,()=>s.hiss>.5);tapAt(...spot(...m()));go(.1);return[a,Object.values(s.paws).filter(q=>!q.on).length,txt('crt')];})()");ok('touched while he hisses: a claw, and all four are back',r[0]==1 and r[1]==0 and 'Tırmaladı' in r[2],r);g.click('#crq');g.evaluate("go(1)")
    # left alone on the rim he jumps off; three times on the head and he is out again
    g.evaluate("go(.6)");g.click('#best button');g.evaluate("go(1.5)");r=g.evaluate("(()=>{const s=G.room.carrier.s;go(9,()=>s.eye===2);s.hit='got';go(3,()=>s.phase==='rim');return[go(25,()=>s.phase==='run'),s.fails];})()");ok('nobody taps: he jumps off the box',14<r[0]<18 and r[1]==1,r)
    r=g.evaluate("(()=>{const s=G.room.carrier.s;go(9,()=>s.eye===2);s.hit='got';go(3,()=>s.phase==='rim');go(1);for(const k in s.paws){s.paws[k].on=false;s.paws[k].t=0;}go(1);for(const k in s.paws){s.paws[k].on=false;s.paws[k].t=0;}go(3,()=>s.phase==='lid');let n=0;while(s.phase==='lid'&&n<9){go(4,()=>s.up>.8||s.phase!=='lid');G.room.carrier.lid();n++;go(.3);}return[n,s.phase];})()");ok('the lid on his head three times: he is out again',r==[3,'rim'],r);g.click('#crq');g.evaluate("go(1)")
    # to the end, by touch
    g.evaluate("localStorage.muffinSave_v4=JSON.stringify({...JSON.parse(localStorage.muffinSave_v4||'{}'),coins:1000})");g.evaluate("go(.6)");g.click('#best button');r=g.evaluate("play(.35,.28,120)");ok('a player gets him into the box',r['won'],r);g.wait_for_timeout(150);g.evaluate("go(.3)");ok('and is at the vet\'s',g.evaluate("vis()")=='vet')
    said=g.evaluate("(()=>{const l=[];for(let i=0;i<30*14;i++){G.idle(1/30);const t=txt('vtt');if(l.at(-1)!==t)l.push(t);}return l})()");ok('she says what it is and what it costs',len(said)==5 and '400' in said[-1] and 'kum' in ' '.join(said).lower(),said)
    n0=g.evaluate("JSON.parse(localStorage.muffinSave_v4).coins");g.click('#vtb');g.evaluate("go(1)");n1=g.evaluate("JSON.parse(localStorage.muffinSave_v4).coins");ok('paid, well again, with a cone',n0-n1==400 and g.evaluate("!G.pet.p.ill&&G.pet.cone&&vis()==='menu'"),[n0,n1]);
    ok('at home again, on the floor',g.evaluate("(()=>{let w=0;for(let i=0;i<30*24;i++){G.idle(1/30);if(!Number.isFinite(G.room.C.x))w++;}return !w&&G.room.C.y<3&&!G.room.carrier.on})()"));ok('the next thing to do is the tray','Temizle' in g.evaluate("txt('best')"),g.evaluate("txt('best')"))
    ok('seven hours later the cone is off',g.evaluate("(()=>{G.pet.p.cone-=7*36e5;go(1);let v=0;G.cat.bones.head.children.forEach(o=>{if(o.children?.[0]?.material?.opacity<.5&&o.visible)v++;});return v})()")==0)
    ok('no errors',not g.errs,g.errs[:2]);g.close()
    # nothing in the purse, and a hurried guest
    g=page(b,save=SAVE);g.evaluate("G.pet.p.ill=Date.now()-1e6;G.pet.p.asleep=false;G.pet.p.food=80;go(1)");g.click('#best button');g.evaluate("play(.35,.28,120)");g.wait_for_timeout(150);g.evaluate("go(.3);for(let i=0;i<4;i++){tapAt(195,200);go(.3);}");ok('a tap goes on to the next thing; without pillows the others pay',g.evaluate("!document.getElementById('vtb').hidden&&txt('vtt').includes('evdekiler')"),g.evaluate("txt('vtt')"));g.click('#vtb');g.evaluate("go(1)");ok('cured for nothing',g.evaluate("!G.pet.p.ill"))
    g.evaluate("G.start?.(5);for(let i=0;i<200;i++){G.step();G.draw(1);}");ok('he runs with the cone on',g.evaluate("G.mode==='run'||G.mode==='over'"));ok('no errors',not g.errs,g.errs[:2]);g.close()
    # how hard is it: quick, usual and slow fingers
    for name,slow,gap,aim,most in(('quick',.25,.2,.02,40),('usual',.38,.3,.05,60),('slow',.55,.42,.07,120)):
        T=[];L=0
        for i in range(8):
            g=page(b,save=SAVE);g.evaluate("(()=>{let s=%d;Math.random=()=>(s=s*16807%%2147483647)/2147483647;})()"%(i*77+11));g.evaluate("G.pet.p.ill=Date.now()-1e6;G.pet.p.asleep=false;G.pet.p.food=80;go(1)");g.click('#best button');r=g.evaluate(f"play({slow},{gap},240,{aim})");T.append(r);L+=not r['won'];g.close()
        t=sorted(r['t'] for r in T);ok(f'{name} fingers: it can be done, and it takes a while',L==0 and t[4]>=9 and t[4]<=most,f"median {t[4]} s, longest {t[-1]} s, thrown off {sum(r['fails'] for r in T)} times, scratched {sum(r['claws'] for r in T)} times")
    b.close()
print('FAIL' if bad else 'all fine',bad);sys.exit(1 if bad else 0)
