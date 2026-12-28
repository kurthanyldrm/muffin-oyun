# python3 tests/home.py : life in the room: every activity, stroking, the present, buying, the opening scene
import os,sys,http.server,threading,functools
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');fail=[]
def ok(n,c,x=''):
    print('ok  ' if c else 'FAIL',n,x);c or fail.append(n)
# over a real address: pages opened from a file can come back from a reload with empty storage, which has nothing to do with the game
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8141),functools.partial(Q,directory=os.path.abspath('../docs'))).serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);errs=[]
    c=b.new_context(viewport={'width':390,'height':844},has_touch=True);g=c.new_page();g.on('pageerror',lambda e:errs.append(e.stack[:500]))
    g.add_init_script("""window.AudioContext=undefined;window.webkitAudioContext=undefined;window.requestAnimationFrame=()=>0;window.TESTING=1;if(!window.name){window.name='seeded';localStorage.muffinSave_v4='{"coins":2700,"keep":1}';localStorage.muffin3d_v1='{"best":812,"score":9001,"runs":5,"seen":{},"mama":20,"own":["flower"]}';}""")
    g.goto('http://127.0.0.1:8141/3d/');g.wait_for_timeout(1500)
    g.evaluate("window.RR=G.R.render;G.R.render=()=>{};window.adv=(s,f)=>{for(let i=0;i<s*30;i++){f&&f();G.idle(1/30);}}")
    mama=lambda:g.evaluate("JSON.parse(localStorage.muffin3d_v1).mama")
    coins=lambda:g.evaluate("JSON.parse(localStorage.muffinSave_v4).coins")
    ok('old save survives',g.evaluate("JSON.parse(localStorage.muffin3d_v1).score")==9001 and 'evden' in g.inner_text('#best'),g.inner_text('#best'));ok('purse shown',g.inner_text('#mp')=='2.700')
    at=lambda x,y,z:g.evaluate(f"(()=>{{G.cam.updateMatrixWorld();const v=G.holder.position.clone().set({x},{y},{z}).project(G.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight]}})()")
    g.evaluate("adv(2)")
    for _ in range(12): # Muffin may be standing in front of it, and then it is her who gets the touch
        q=at(-1.5,.5,-1.5);g.mouse.click(*q);
        if coins()!=2700:break
        g.evaluate("adv(4)")
    ok('present opens',coins()==2760,coins());ok('only once a day',not g.evaluate("G.room.gift.visible"))
    g.evaluate("G.room.act('sit');adv(6)");m=g.evaluate("[G.room.C.x,G.room.C.z]");q=at(m[0],.8,m[1]);g.mouse.move(*q);g.mouse.down();g.evaluate("adv(.3)");ok('stroking works',g.evaluate("G.room.petting"));
    for i in range(24):g.mouse.move(q[0]+(i%2)*14,q[1]);g.evaluate("adv(.2)")
    ok('rolls over in the end',g.evaluate("G.room.C.pose")=='belly' or g.evaluate("G.room.C.roll")!=0,g.evaluate("G.room.C.pose"));g.mouse.up();g.evaluate("adv(6)");ok('gets up again',g.evaluate("G.room.C.roll")==0)
    g.click('#gs');g.click('[data-g=bed]');ok('can afford a bed',g.is_enabled('#gbuy'),g.inner_text('#gbuy'));g.click('#gbuy');ok('bought',coins()==960 and g.evaluate("JSON.parse(localStorage.muffin3d_v1).goods.join()")=='bed');ok('sleeps in it',g.evaluate("(()=>{for(let i=0;i<30*40;i++){G.idle(1/30);if(G.room.C.pose==='sleep'&&G.room.C.y>.1)return true;}return false;})()"))
    g.click('[data-g=fire]');ok('too expensive is refused',not g.is_enabled('#gbuy'),g.inner_text('#gbuy'));g.click('#gx');ok('not kept',not g.evaluate("G.room.spots().some(s=>s[0]==='fire')"))
    ok('classic save untouched otherwise',g.evaluate("JSON.parse(localStorage.muffinSave_v4).keep")==1)
    # care: feed by dragging and by tapping, comb, laser, lights
    P=lambda:g.evaluate("({...G.pet.p})")
    g.evaluate("Object.assign(G.pet.p,{food:30,clean:40,nap:50,fun:40,xp:0,lv:1});G.care();G.R.render=RR;1");g.click('[data-n=food]');g.evaluate("G.R.render=()=>{};adv(6)");ok('every food has its own picture',g.evaluate("new Set([...document.querySelectorAll('#fshelf img')].map(i=>i.src)).size===document.querySelectorAll('#fshelf button').length"))
    c0=mama();q=g.locator('[data-f=dry]').bounding_box();x,y=q['x']+50,q['y']+40;g.mouse.move(x,y);g.mouse.down();g.mouse.move(x,y-50);g.mouse.move(195,500);g.evaluate("adv(.4)");g.mouse.move(20,90);g.evaluate("adv(.3)");g.mouse.up();ok('dropped far away costs nothing',mama()==c0 and P()['food']<31)
    g.mouse.move(x,y);g.mouse.down();g.mouse.move(x,y-50);m=at(g.evaluate("G.room.C.x"),1.35,-2.9);g.mouse.move(*m);g.evaluate("adv(.6)");g.mouse.move(m[0],m[1]+20);g.evaluate("adv(.4)");g.mouse.up();ok('fed by hand',mama()==c0-2 and P()['food']>45,(mama()-c0,P()['food']));ok('one at a time',g.evaluate("G.room.eating"));g.click('[data-f=milk]');ok('no second bite meanwhile',mama()==c0-2);g.evaluate("adv(5)")
    g.click('[data-f=milk]');g.evaluate("adv(5)");ok('fed by a tap',mama()==c0-5,mama()-c0);g.locator('[data-f=cake]').scroll_into_view_if_needed();g.click('[data-f=cake]');ok('not before its level',mama()==c0-5,g.inner_text('#ft'));g.locator('[data-f=cuke]').scroll_into_view_if_needed();g.click('[data-f=cuke]');top=g.evaluate("(()=>{let m=0;for(let i=0;i<240;i++){G.idle(1/30);m=Math.max(m,G.room.C.y);}return m})()");ok('cucumber!',top>1 and g.evaluate("G.room.C.y")==0,top)
    g.click('#fq');g.evaluate("adv(1)");g.click('[data-n=clean]');g.evaluate("adv(5)");m=at(0,.8,-3.6);v=P()['clean'];g.mouse.move(*m);g.mouse.down()
    for i in range(60):g.mouse.move(m[0]-40+(i%2)*80,m[1]-30+(i%5)*15);g.evaluate("adv(.05)")
    g.mouse.up();ok('combing cleans',P()['clean']>v+30,(v,P()['clean']));g.click('#cq');v=P()['fun'];g.click('[data-n=fun]');g.click('[data-t=laser]');g.evaluate("adv(1)");g.mouse.move(120,430);g.mouse.down()
    for i in range(14):g.mouse.move(120+(i%3)*70,400+(i%2)*60);g.evaluate("adv(1)")
    g.mouse.up();ok('chases the light and catches it',P()['fun']>v+10,(v,P()['fun']));bad=g.evaluate("Math.abs(G.room.C.x)>3.6||G.room.C.z>1");ok('stays in the room',not bad);g.click('#lq')
    g.click('[data-n=nap]');ok('lights out',P()['asleep']);g.evaluate("adv(15)");ok('sleeps',g.evaluate("G.room.C.pose")=='sleep');g.evaluate("G.pet.p.t-=36e5*3;adv(1)");ok('wakes up rested',not P()['asleep'] and P()['nap']>80,P()['nap']);g.click('[data-n=nap]');g.evaluate("adv(4)");g.click('[data-n=nap]');ok('light back on',not P()['asleep'])
    g.reload();g.wait_for_timeout(1200);g.evaluate("window.RR=G.R.render;G.R.render=()=>{};window.adv=(s,f)=>{for(let i=0;i<s*30;i++){f&&f();G.idle(1/30);}}");ok('remembered',P()['food']>35 and P()['ate'][-1]=='milk',P()['ate'])
    g.evaluate("G.room.stock(()=>true)")
    bad=g.evaluate("""()=>{const out=[],C=G.room.C;for(const k in G.room.DO){G.room.act(k);let max=0,px=C.x,pz=C.z,fast=0;for(let i=0;i<30*40;i++){G.idle(1/30);const v=Math.hypot(C.x-px,C.z-pz)*30;px=C.x;pz=C.z;fast=Math.max(fast,v);if(!(Math.abs(C.x)<3.6&&C.z>-8.6&&C.z<1.2&&C.y>=0&&C.y<4&&isFinite(C.h)))return[k,C.x,C.y,C.z];}if(fast>9)out.push([k,'jumps',fast]);if(C.y>.05&&k!=='tower'&&k!=='nap'&&k!=='box'&&k!=='robot')0;}return out;}""")
    ok('every activity stays in the room and moves smoothly',not bad,bad)
    g.evaluate("(()=>{for(let i=0;i<30*600;i++)G.idle(1/30);})()");ok('ten minutes alone',g.evaluate("isFinite(G.room.C.x)"))
    g.evaluate("window.fin=0;G.room.play(()=>{fin++})");n=g.evaluate("(()=>{let i=0;while(!fin&&i++<600)G.idle(1/30);return i/30})()");ok('opening scene ends',2<n<6,round(n,2))
    g.click('#cl');g.click('[data-w=flower]');g.evaluate("adv(9)");ok('poses for the wardrobe',g.evaluate("G.room.C.pose")=='sit' and g.evaluate("G.room.C.y")==0);g.click('#cx');g.click('#tk');ok('missions shown',g.is_visible('#mm'));g.click('#tx')
    c0=coins();g.click('#dy');ok('corridor of the day',g.is_visible('#day'),g.inner_text('#yn')+' / '+g.inner_text('#ym'))
    for k in range(4):
        g.click('#ygo' if k==0 else '#again');ok('same course for everybody',g.evaluate("G.P.seed===G.daySeed(G.today())")) if k<1 else 0
        g.evaluate("(()=>{G.P.score=[3000,500,9000,99999][%d];let i=0;while(G.mode==='run'&&i++<9000)G.step();})()"%k);print('    ',g.inner_text('#why'),'|',g.inner_text('#os'),'|',g.inner_text('#again'))
        if k==0:ok('no paid second life here',not g.is_visible('#rev'))
    ok('only three count',9000<=g.evaluate("JSON.parse(localStorage.muffin3d_v1).day.best")<12000 and g.evaluate("JSON.parse(localStorage.muffin3d_v1).day.m")==2,g.evaluate("JSON.stringify(JSON.parse(localStorage.muffin3d_v1).day)"));ok('medals paid once',200<=coins()-c0<620,coins()-c0);g.click('#home')
    g.evaluate('window.QQ=G.R.render;G.R.render=RR;adv(.1)');g.click('#ph');g.wait_for_timeout(1500);ok('photo',g.is_visible('#foto') and g.evaluate("document.getElementById('fi').naturalWidth")==1200);g.screenshot(path='/tmp/foto.png');g.click('#fx');g.evaluate('G.R.render=()=>{};1')
    g.evaluate("G.start(5);for(let i=0;i<300;i++){G.step();G.draw(1/60)}");ok('run starts from here',g.evaluate("G.P.d")>10 and not g.evaluate("G.room.g.visible"));g.evaluate("G.home();adv(1)");ok('and back',g.evaluate("G.room.g.visible"))
    # music on its own, and the sound as a whole
    m=lambda:g.evaluate("[localStorage.muffin3d_music,localStorage.muffin3d_mute]");g.click('#mub');ok('music off',m()[0]=='0' and 'off' in g.get_attribute('#mub','class'),m());g.click('#mub');ok('music on again',m()[0]=='1',m())
    # she walks round the furniture, not through it
    r=g.evaluate("""()=>{const N=G.room.nav,C=G.room.C;let n=0,bad=0;G.room.stock(k=>k!=='robot');for(let i=0;i<90;i++){G.room.call(-3.9+7.8*Math.random(),-8.5+7.5*Math.random());for(let k=0;k<150;k++){G.idle(1/30);if(C.y<.05&&C.roll===0){n++;const d=N.discs;N.discs=[];if(N.hit(C.x,C.z,C.h,-.12)>.05)bad++;N.discs=d;}}}return 100*bad/n;}""");ok('keeps out of the furniture',r<2.5,round(r,2))
    # three days without a meal
    g.evaluate("Object.assign(G.pet.p,{fed:Date.now()-50*36e5});G.care();adv(1)");ok('packed',g.evaluate("G.room.g.children.some(o=>o.visible&&o.position.x===-.35)") and 'valiz' in g.inner_text('#best'),g.inner_text('#best'))
    g.evaluate("Object.assign(G.pet.p,{fed:Date.now()-73*36e5});adv(1)");ok('moved out',g.is_visible('#gone') and not g.is_visible('#menu') and coins()==0 and g.evaluate("JSON.parse(localStorage.muffin3d_v1).goods.length")==0 and not g.evaluate("G.holder.visible"))
    ok('kept aside',g.evaluate("JSON.parse(localStorage.muffin3d_lost).rec.goods.length")>0);g.reload();g.wait_for_timeout(1200);ok('still gone after a reload',g.is_visible('#gone'));g.click('#gb');ok('comes back',g.is_visible('#menu') and g.evaluate("G.holder.visible") and g.evaluate("G.pet.p.lv")==1)
    # ---- her tray, her habits, things to throw, the hour
    g.evaluate("G.R.render=()=>{};1")
    r=g.evaluate("""()=>{G.home();const p=G.pet.p;p.gone=false;p.fed=Date.now();p.box=0;p.load=1;p.food=80;p.nap=90;p.asleep=false;G.care();let n=0;while(p.box===0&&n++<30*90)G.idle(1/30);return[p.box,p.load,n/30];}""");ok('goes to her tray by herself when it is time',r[0]==1 and r[1]<.2,r)
    r=g.evaluate("""()=>{const p=G.pet.p;p.box=5;p.load=1;G.care();let no=0;for(let i=0;i<30*40;i++){G.idle(1/30);if(p.box>5)no++;}return[p.box,no,G.pet.want];}""");ok('not when it is full, and she says so',r[0]==5 and r[2]=='sand',r)
    r=g.evaluate("""()=>{const p=G.pet.p;const n=G.room.tray.n;for(let i=0;i<60&&p.box;i++)for(let j=0;j<8;j++)G.room.scoop(G.room.spot('tray')[0]-.6+i%13*.1,G.room.spot('tray')[1]-.4+j*.11);G.room.scoop();G.care();return[n,p.box,G.room.tray.n,G.pet.want];}""");ok('scooping empties it',r[0]==5 and r[1]==0 and r[2]==0 and r[3]!='sand',r)
    r=g.evaluate("""()=>{const out=[],C=G.room.C;for(const k of['groom','stretch','knead','loaf','rub','lap','vase','fetch','tray']){for(let q=0;q<2;q++){G.room.vase.home=G.room.vase.visible=true;G.room.act(k);for(let i=0;i<30*45;i++){G.idle(1/30);if(!(Math.abs(C.x)<3.75&&C.z>-8.6&&C.z<1.3&&C.y>=0&&C.y<4&&isFinite(C.h)))return[k,C.x,C.y,C.z];}}}return out;}""");ok('every habit stays in the room',not r,r)
    r=g.evaluate("""()=>{const R=G.room;R.act('sit');for(let i=0;i<60;i++)G.idle(1/30);R.paper.p.set(0,.14,-2.6);const h=G.pet.p.fun;R.lift('paper');R.drag(.5,.6,-3);G.idle(1/30);R.toss(2,2,-3);const a=R.paper.p.x;for(let i=0;i<20;i++)G.idle(1/30);const b=R.paper.p.x;for(let i=0;i<30*25;i++)G.idle(1/30);return[a,b,h,G.pet.p.fun];}""");ok('a thrown ball flies and is hunted',r[1]>r[0]+.2 and r[3]>r[2],r)
    r=g.evaluate("""()=>{const R=G.room,o={};for(const h of['07:30','12:00','17:30','23:00']){R.clock='2026-12-28T'+h+':00';R.daylight();G.idle(.01);o[h]=R.hour;}R.clock=0;R.daylight();return Object.values(o);}""");ok('the room follows the clock',r==[7.5,12,17.5,23],r)
    # ---- away and back, a find, a trick learnt
    r=g.evaluate("""()=>{const r=JSON.parse(localStorage.muffin3d_v1);r.at=Date.now()-11*36e5;r.diary=[];r.finds={};delete r.findDay;delete r.noted;r.gift={day:99999};r.pet.asleep=false;r.pet.nap=80;localStorage.muffin3d_v1=JSON.stringify(r);return 1;}""");g.evaluate("Storage.prototype.setItem=()=>{};1") # what it saves on the way out must not undo this
    g.reload();g.wait_for_timeout(1200);g.evaluate("G.R.render=()=>{};1")
    r=g.evaluate("""()=>{const d=JSON.parse(localStorage.muffin3d_v1).diary;return[G.room.doing,d.length,d.every(e=>e.t<=Date.now()&&e.t>Date.now()-11.1*36e5)];}""");ok('runs up to you when you come back, and has written about it',r[0]=='greet' and r[1]>=3 and r[2],r)
    r=g.evaluate("""()=>{let n=0;while(!G.room.gem?.lie&&n++<30*90)G.idle(1/30);return[n/30,!!G.room.gem?.lie,G.room.gem&&Math.hypot(G.room.gem.p.x,G.room.gem.p.z)<4];}""");ok('brings something she found',r[1] and r[2],r)
    q=g.evaluate("(()=>{const p=G.room.gem.p,v=G.cam.position.clone().set(p.x,.15,p.z).project(G.cam);return[(v.x+1)/2*innerWidth,(1-v.y)/2*innerHeight];})()");g.mouse.click(*q);ok('it can be taken',g.is_visible('#find') and g.evaluate("Object.keys(JSON.parse(localStorage.muffin3d_v1).finds).length")==1,g.inner_text('#fnn'));g.click('#fnx')
    g.click('#dg');ok('the diary opens',g.is_visible('#diary') and g.locator('#dl p').count()>=4,g.locator('#dl p').count());g.click('[data-p=f]');ok('and the finds',g.locator('#dl img').count()==1);g.click('#dx')
    r=g.evaluate("""()=>{document.querySelector('[data-n=fun]').click();document.querySelector('[data-t=train]').click();const S=()=>JSON.parse(localStorage.muffin3d_v1),m0=S().mama=S().mama;G.pet.p.nap=90;document.querySelector('[data-k=five]').click();let good=0,bad=0,t=0;const b=document.querySelector('#tc');while((S().tricks?.five||0)<100&&t++<30*400){G.idle(1/30);if(G.room.school.offer==='five'){for(let i=0;i<8;i++)G.idle(1/30);if(G.room.school.offer==='five'){b.click();good++;}for(let i=0;i<20;i++)G.idle(1/30);}else if(bad<1&&G.room.school.offer&&G.room.school.offer!=='five'){b.click();bad++;}}return[S().tricks,good,bad,Math.round(t/30),m0,S().mama];}""");ok('learns a trick from clicks at the right moment',r[0].get('five')==100 and r[1]>=8 and r[4]>r[5],r)
    r=g.evaluate("""()=>{document.querySelector('[data-k=five]').click();for(let i=0;i<30*4;i++){G.idle(1/30);if(G.room.C.pose==='paw')return 'paw';}return G.room.C.pose;}""");ok('and does it when asked',r=='paw',r);g.click('#tq')
    # ---- furniture on the move, other walls
    r=g.evaluate("""()=>{const R=G.room,h=R.stock;R.stock(()=>true);R.settle({});const put=(k,x,z,q)=>{const was=[...R.spot(k)],ok=R.lug(k,x,z,q);if(ok)R.set(k);else R.back(k,was);return ok;};
     const a=[put('bed',.75,-6.6),put('nip',3.15,.37),put('tower',0,-.4),put('carton',-.6,-3.2),put('bowl',3.4,-2.1,-1.57),put('bed',2.9,-4.1),put('post',2,-1.15),put('tank',-3.5,-2.6),put('tray',-3,.2,Math.PI/2),put('nip',-1.75,-.6)];const w=JSON.parse(JSON.stringify(R.where()));
     const out=[],C=R.C;for(const k of['nap','eat','box','tower','tank','tray','knead','post','nip','tree','ambush','rub','rest0']){if(!R.DO[k])continue;R.act(k);let low=9;for(let i=0;i<30*40;i++){G.idle(1/30);if(!(Math.abs(C.x)<3.8&&C.z>-8.7&&C.z<1.4&&C.y>=0&&C.y<4))return['left the room',k,C.x,C.z];if(k==='eat'&&C.pose==='eat'){const b=R.spot('bowl');low=Math.min(low,Math.hypot(C.x-b[0],C.z-b[1]));}}if(k==='eat'&&low>1.35)out.push(['bowl too far',low]);}
     R.settle({});return[a,Object.keys(w).sort(),out,Object.keys(R.where()).length];}""");ok('furniture can be moved, but not into other things',r[0]==[False,False]+[True]*8,r[0]);ok('she finds everything in its new place',r[2]==[] and r[3]==0,(r[1],r[2]))
    r=g.evaluate("""()=>{const c0=JSON.parse(localStorage.muffinSave_v4).coins,s=JSON.parse(localStorage.muffinSave_v4);s.coins=c0+5000;localStorage.muffinSave_v4=JSON.stringify(s);document.querySelector('#gs').click();document.querySelector('[data-s=wall]').click();document.querySelector('[data-g=leaves]').click();G.idle(.03);document.querySelector('#gbuy').click();const a=JSON.parse(localStorage.muffin3d_v1).room,b=JSON.parse(localStorage.muffinSave_v4).coins;document.querySelector('#gx').click();return[a.wall,a.own,c0+5000-b];}""");ok('new wallpaper',r[0]=='leaves' and r[2]==3200,r)
    # ---- hide and seek: every place can be found by touch, a wrong tap is only a wrong tap
    g.evaluate("window.adv=(s,f)=>{for(let i=0;i<s*30;i++){f&&f();G.idle(1/30);}};G.R.render=()=>{};G.room.settle({});G.room.stock(()=>true);document.querySelector('[data-n=fun]').click();document.querySelector('[data-t=seek]').click();adv(1)");c0=coins();n0=g.evaluate("G.room.seek.list.length");bad=[]
    for k in g.evaluate("G.room.seek.list"):
        g.evaluate("document.querySelector('#skb').click()");g.wait_for_timeout(420);g.evaluate("k=>{G.room.hide(3,k);G.room.pan(-9);G.room.pan(3.4+({tv:-1.2,tree:-2.4,tower:-2.6,curtain:0,sill:.6})[k]||5.4);adv(2.5);}",k)
        q=g.evaluate("""()=>{G.cam.updateMatrixWorld();const v=G.holder.position.clone(),l=[];for(let y=60;y<innerHeight-190;y+=14)for(let x=10;x<innerWidth-8;x+=14)if(G.room.seek.touched((a,b,c)=>{v.set(a,b,c).project(G.cam);return v.z<1&&Math.hypot((v.x+1)/2*innerWidth-x,(1-v.y)/2*innerHeight-y)<30;}))l.push([x,y]);return[l[l.length>>1]||null,l.length];}""")
        if not q[0]:bad.append((k,'not on the screen'));continue
        g.mouse.click(8,300) if abs(q[0][0]-8)>60 else None;wrong=g.evaluate("!!G.room.seek.spot");g.mouse.click(*q[0]);g.evaluate("adv(3)")
        if not wrong or g.evaluate("!!G.room.seek.spot") or 'Sobe' not in g.inner_text('#skt') or not g.evaluate("G.holder.visible"):bad.append((k,wrong,g.inner_text('#skt')))
    ok('hide and seek',n0==8 and not bad and coins()==c0+150,(n0,bad,coins()-c0));g.evaluate("document.querySelector('#skq').click();adv(2)");ok('and back to the room',g.evaluate("G.holder.visible&&!G.room.seek.spot&&!document.querySelector('#menu').hidden"))
    b.close();ok('no page errors',not errs,errs)
sys.exit(1 if fail else 0)
