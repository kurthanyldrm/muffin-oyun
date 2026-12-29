# python3 tests/first.py [pictures] : somebody opens the game for the first time. He is led through it by touch, may leave at any point,
# and is never led again
import os,sys,json
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');bad=0;PIC=len(sys.argv)>1;num=0
def ok(n,c,x=''):
    global bad
    print('ok  ' if c else 'FAIL',n,x);bad+=not c
def page(b,save=None,w=390,h=780,intro=1):
    g=b.new_page(viewport={'width':w,'height':h},has_touch=True);g.errs=[];g.on('pageerror',lambda e:g.errs.append(e.stack[:500]))
    g.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined;window.requestAnimationFrame=()=>0;window.TESTING=1;window.INTRO=%d;"%intro+(f"if(!localStorage.muffin3d_v1)localStorage.muffin3d_v1={json.dumps(json.dumps(save))};" if save else ''))
    g.goto('file://'+os.path.abspath('../docs/3d/index.html'));g.wait_for_timeout(1300)
    g.evaluate("""window.RR=G.R.render;G.R.render=()=>{};G.room.clock='2026-12-28T12:00:00';window.go=(t,f)=>{for(let i=0;i<t*30;i++){G.idle(1/30);if(f&&f())return i/30;}return-1;};window.vis=()=>[...document.querySelectorAll('.lay:not([hidden])')].map(e=>e.id).join();
    window.says=()=>document.getElementById('coach').hidden?'':document.querySelector('#coach p').textContent;window.ring=()=>{const r=document.querySelector('#coach>i').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];};window.bub=()=>{const r=document.querySelector('#coach>div').getBoundingClientRect();return[r.x,r.y,r.right,r.bottom].map(Math.round);};""");return g
def pic(g,n):
    global num
    if PIC:g.evaluate("G.R.render=RR;G.mode==='run'?G.draw(1):G.idle(.001);G.R.render=()=>{};");g.wait_for_timeout(300);g.screenshot(path=f'/tmp/first{num}.png');num+=1
inside=lambda g:g.evaluate("(()=>{const[a,b,c,d]=bub();return a>=0&&b>=0&&c<=innerWidth&&d<=innerHeight})()")
apart=lambda g:g.evaluate("(()=>{const[a,b,c,d]=bub(),[x,y]=ring();return !(x>a&&x<c&&y>b&&y<d)})()")
SWIPE={'L':(-90,0),'R':(90,0),'U':(0,-90),'D':(0,90)}
def swipe(g,k,x=195,y=520):
    dx,dy=SWIPE[k];g.mouse.move(x,y);g.mouse.down();g.mouse.move(x+dx*.4,y+dy*.4);g.mouse.move(x+dx,y+dy);g.mouse.up()
RUN="""(n=>{for(let i=0;i<n&&G.mode==='run';i++){STEP();}})""" # as the clock would do it
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for w,h in((390,780),(320,568),(780,360)):
        g=page(b,w=w,h=h);g.evaluate("go(2.5)");tag=f'{w}x{h}: '
        ok(tag+'Muffin introduces himself','okşa' in g.evaluate("says()") and inside(g) and apart(g),[g.evaluate("says()"),g.evaluate("bub()"),g.evaluate("ring()")]);pic(g,'pet')
        ok(tag+'no glass without anything on it',g.evaluate("G.pane.list.length===[...document.querySelectorAll('#menu .glass')].filter(e=>getComputedStyle(e).visibility==='visible').length&&G.pane.list.length===3"))
        g.mouse.click(*g.evaluate("(()=>{const r=document.getElementById('go').getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2]})()"));g.evaluate("go(.2)");ok(tag+'nothing else can be touched yet',g.evaluate("vis()")=='menu' and g.evaluate("G.mode")=='menu')
        for _ in range(5):
            x,y=g.evaluate("ring()");g.mouse.move(x,y);g.mouse.down()
            for i in range(9):g.mouse.move(x+(i%3-1)*12,y+(i%2)*8);g.evaluate("go(.07)")
            g.mouse.up();g.evaluate("go(.1)")
            if 'mama' in g.evaluate("says()"):break
        ok(tag+'stroked: now he wants to eat','mamam' in g.evaluate("says()") and inside(g) and apart(g),g.evaluate("bub()"));pic(g,'food')
        g.mouse.click(*g.evaluate("ring()"));g.evaluate("go(1)");ok(tag+'the food',g.evaluate("vis()")=='feed' and 'Birini' in g.evaluate("says()") and inside(g),g.evaluate("[says(),bub()]"));pic(g,'meal')
        if w==390:
            g.click('#fq');g.evaluate("go(.3)");ok(tag+'back without a meal: he asks again','mamam' in g.evaluate("says()"));g.mouse.click(*g.evaluate("ring()"));g.evaluate("go(1)")
        g.click('#fshelf button');g.evaluate("go(9,()=>says().includes('koş')||says().includes('Koş'))");g.evaluate("go(.4)");ok(tag+'fed: off to the run',g.evaluate("vis()")=='menu' and 'Hadi koş' in g.evaluate("says()") and g.evaluate("G.pet.p.ate.length")==1 and inside(g) and apart(g),g.evaluate("[vis(),says()]"));pic(g,'run')
        g.mouse.click(*g.evaluate("ring()"));g.evaluate("go(.3)");ok(tag+'the opening',g.evaluate("vis()")=='film' and g.evaluate("says()")=='' and g.evaluate("G.rec.seen.intro")==1);g.mouse.click(w/2,h/2);g.evaluate("go(9,()=>G.mode==='run')")
        ok(tag+'the first run',g.evaluate("G.mode")=='run' and g.evaluate("!!G.lesson"))
        cx,cy=w/2,h*.62;did=[]
        for k in range(4):
            g.evaluate("G.live(12)");t=g.evaluate("document.querySelector('#teach b').textContent");c=g.evaluate("document.getElementById('teach').hidden?'':document.getElementById('teach').className");r=g.evaluate("(()=>{const r=document.getElementById('teach').getBoundingClientRect();return r.top>=0&&r.bottom<=innerHeight&&document.querySelector('#teach b').scrollWidth<=innerWidth})()");pic(g,c)
            s0=g.evaluate("G.P.s");g.evaluate("G.live(3)");still=g.evaluate("G.P.s")-s0<.05
            wrong={'LR':'U','U':'D','D':'U','L':'R','R':'L'}.get(c[:2].strip() or c,'U');swipe(g,wrong,cx,cy);held=g.evaluate("G.P.s")-s0<.05 and not g.evaluate("document.getElementById('teach').hidden")
            a={'LR':'R'}.get(c.split()[0],c.split()[0]) if c else 'U';swipe(g,a,cx,cy);g.evaluate("G.live(.05)");did.append([t,c,r,still,held,g.evaluate("document.getElementById('teach').hidden")])
        ok(tag+'four things, one after the other; time waits, the wrong swipe does nothing',len(did)==4 and all(d[2] and d[3] and d[4] and d[5] for d in did) and [d[1].split()[0] for d in did][:3]==['LR','U','D'],did)
        g.evaluate("G.live(2)");ok(tag+'round the corner without a scratch, and it is learnt',g.evaluate("G.P.seg.i")==1 and g.evaluate("G.P.bumps")==0 and g.evaluate("!G.lesson&&G.rec.seen.lesson===1"),g.evaluate("[G.P.seg.i,G.P.bumps,!G.lesson,G.rec.seen.lesson,G.P.s,G.P.mode]"))
        g.evaluate("G.P.safe=0;G.P.die('lady','sofa');for(let i=0;i<900&&G.mode==='run';i++)G.live(1/60)");ok(tag+'the end of it; this run is not sent to friends',g.evaluate("G.mode")=='over' and not g.is_visible('#dare') and g.evaluate("G.shot===null"));g.evaluate("document.getElementById('home').click();go(.6)")
        ok(tag+'home again: what the pillows are for','eşya' in g.evaluate("says()") and inside(g) and apart(g),g.evaluate("bub()"));pic(g,'shop');g.click('#cob');g.evaluate("go(.3)");ok(tag+'and what he needs every day','kumumu' in g.evaluate("says()") and inside(g) and apart(g),g.evaluate("bub()"));pic(g,'care');g.click('#cob');g.evaluate("go(1)");ok(tag+'that was all',g.evaluate("says()")=='' and g.evaluate("G.rec.seen.intro")==2 and g.evaluate("document.getElementById('best').style.visibility")=='')
        g.evaluate("G.start(5)");ok(tag+'the next run is a normal one',g.evaluate("!G.lesson"));ok(tag+'no errors',not g.errs,g.errs[:1]);g.close()
    g=page(b);g.evaluate("go(2)");g.click('#cos');g.evaluate("go(1)");ok('may be left out',g.evaluate("says()")=='' and g.evaluate("G.rec.seen.intro")==2);g.click('#tk');g.click('#how');ok('and called for later: how to play',g.evaluate("G.mode")=='run' and g.evaluate("!!G.lesson"));g.evaluate("G.live(12)");g.evaluate("document.getElementById('pause').click()");g.wait_for_timeout(30);g.evaluate("document.getElementById('quit').click();go(1)");ok('left in the middle of a lesson: nothing stays behind',g.evaluate("vis()")=='menu' and g.evaluate("document.getElementById('teach').hidden") and not g.errs,g.errs[:1]);g.close()
    g=page(b);link=g.evaluate("G.pack({seed:5,log:[[10,'L'],[300,'R'],[500,'U']],name:'Ziya'})");g.evaluate("l=>{location.hash='#c='+l;}",link);g.evaluate("G.receive()");g.evaluate("go(1)");ok('by a challenge of a friend: that comes first',g.evaluate("vis()")=='duel' and g.evaluate("says()")=='',g.evaluate("[vis(),says()]"));g.click('#dgo');ok('then the lesson, without a ghost',g.evaluate("!!G.lesson&&!G.race"))
    g.evaluate("for(let i=0;i<3000&&G.lesson;i++){G.lesson.asks&&!G.lesson.gate.ok&&G.input(G.lesson.gate.ways[0]);G.live(1/60);}");ok('learnt',g.evaluate("G.rec.seen.lesson")==1 and g.evaluate("G.race")is None);g.evaluate("G.live(2.5)");ok('and then the race',g.evaluate("!!G.race&&!!G.ghost&&G.mode==='run'&&G.P.seed===5&&!G.P.taught"),g.evaluate("[!!G.race,G.mode,G.P.seed]"))
    g.evaluate("G.P.safe=0;G.P.die('lady','sofa');for(let i=0;i<900&&G.mode==='run';i++)G.live(1/60);document.getElementById('home').click();go(1)");ok('at home Muffin introduces himself after all','okşa' in g.evaluate("says()") and not g.errs,[g.evaluate("says()"),g.errs[:1]]);g.close()
    g=page(b);g.evaluate("go(2.5)")
    for _ in range(3):
        x,y=g.evaluate("ring()")[:2];g.mouse.move(x,y);g.mouse.down();[(g.mouse.move(x+(i%3-1)*12,y),g.evaluate("go(.07)")) for i in range(9)];g.mouse.up();g.evaluate("go(.1)")
        if 'mama' in g.evaluate("says()"):break
    g.mouse.click(*g.evaluate("ring()"));g.evaluate("go(2.6)");pic(g,'feed');ok('he looks at us when it is about food',g.evaluate("Math.cos(G.room.C.h)")<-.4,g.evaluate("[G.room.C.h,G.room.doing,G.room.C.pose]"));g.close()
    g=page(b,{"runs":3,"score":900,"seen":{},"gift":{"d":99999}});g.evaluate("go(3)");ok('somebody who has played already is left alone',g.evaluate("says()")=='');g.evaluate("G.start(5)");ok('also in the run',g.evaluate("!G.lesson"));g.close()
    g=page(b,{"runs":0,"seen":{},"pet":{"asleep":True,"nap":20,"food":50,"clean":60,"fun":60,"xp":0,"lv":1}});g.evaluate("go(3)");ok('at night as well: he is up',g.evaluate("!G.pet.p.asleep") and 'okşa' in g.evaluate("says()"));g.close()
    b.close()
print('FAIL' if bad else 'all fine',bad);sys.exit(1 if bad else 0)
