# python3 tests/live.py : the real loop with sound on, from the room through the scene into a run and back
import os,sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--autoplay-policy=no-user-gesture-required']);g=b.new_page(viewport={'width':300,'height':520});errs=[];g.on('pageerror',lambda e:errs.append(e.stack[:500]));g.on('console',lambda m:m.type=='error' and errs.append(m.text[:300]))
    g.add_init_script("const r=requestAnimationFrame.bind(window);window.requestAnimationFrame=f=>r(f);if(location.protocol!=='about:')localStorage.setItem('muffin3d_v1',JSON.stringify({goods:['yarn','bed','post','nip','tree','tower','tank','robot','fire']}));if(location.protocol!=='about:')localStorage.setItem('muffinSave_v4','{\"coins\":5000}')")
    U='file://'+os.path.abspath('../docs/3d/index.html');g.goto(U);g.wait_for_timeout(2500)
    g.mouse.move(150,300);g.mouse.down()
    for i in range(20):g.mouse.move(150+i%3*8,300+i%5*6);g.wait_for_timeout(60)
    g.mouse.up();g.wait_for_timeout(500);g.click('#go');g.wait_for_timeout(9000);print('dist',g.inner_text('#dist'),'film gone',not g.is_visible('#film'));g.wait_for_timeout(5000)
    for k in range(20): # the run may end while the finger is on its way
        if g.is_visible('#menu'):break
        for q in('#quit','#home','#pause'):
            if g.is_visible(q):
                try:g.click(q,timeout=3000)
                except Exception:pass
                break
        g.wait_for_timeout(300)
    g.wait_for_timeout(600);print('menu',g.is_visible('#menu'))
    # every sound, and the music in every setting
    g.goto('about:blank');g.goto(U+'#test');g.wait_for_timeout(1500)
    print('sounds',g.evaluate("""async()=>{const {S,music,purr,wake}=G.snd;wake();let n=0;for(const k in S){S[k](3);n++;}purr(.5);for(const o of[{place:'home'},{m:5,near:1,wild:1},{place:'roof',m:3},{place:'dark',m:3},{place:'kids',m:4},{place:'bath',m:2}]){for(let i=0;i<12;i++){music(true,1,o);await new Promise(r=>setTimeout(r,60));}n++;}music(false);purr(0);return n;}"""))
    g=b.new_page(viewport={'width':300,'height':500});g.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined");g.goto('file://'+os.path.abspath('../docs/3d/index.html')+'#test');g.wait_for_timeout(1200)
    body=g.evaluate("(()=>{const n=()=>G.cat.group.children.filter(m=>m.isSkinnedMesh&&m.visible&&(m.geometry.attributes.position?.count||0)>1500).length;G.idle(.03);const room=n();G.start(2);for(let i=0;i<20;i++){G.step();G.draw(1/60);}const run=n();G.P.safe=0;G.P.die('lady','x');for(let i=0;i<90;i++){G.step();G.draw(1/60);}return [room,run,n()];})()")
    print('layers of Muffin in the room, running, in arms',body)
    if min(body)<3:print('ERRORS body missing',body)
    b.close();print('ERRORS',errs);sys.exit(1 if errs else 0)
