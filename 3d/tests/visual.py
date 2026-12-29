# python3 tests/visual.py [outdir] : plays in a real page, checks for errors, saves pictures of each attack and multiplier
import subprocess,sys,json,os
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');O=sys.argv[1] if len(sys.argv)>1 else '/tmp/shots';os.makedirs(O,exist_ok=True)
subprocess.run(['npx','esbuild','tests/bots.mjs','--bundle','--format=iife','--global-name=Bots','--outfile=/tmp/bots.js','--log-level=error'],check=True)
U='file://'+os.path.abspath('../docs/3d/index.html');A=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']
with sync_playwright() as p:
    b=p.chromium.launch(args=A);errs=[]
    pg=b.new_page(viewport={'width':390,'height':800});pg.on('pageerror',lambda e:errs.append(e.stack[:500]));pg.add_init_script('window.AudioContext=undefined;window.webkitAudioContext=undefined')
    pg.goto(U+'#test');pg.add_script_tag(path='/tmp/bots.js')
    pg.evaluate("""()=>{window.d=null;window.go=(cond,max=20000)=>{let i=0;while(G.mode==='run'&&i++<max&&!cond(G.P)){d();G.step();if(i%4===0){const r=G.R.render;G.R.render=()=>{};G.draw(4/60);G.R.render=r;}}return i<max&&G.mode==='run';};window.begin=(seed,o)=>{G.start(seed);d=Bots.driver(G.P,Bots.BOTS[o]);};window.f=n=>{for(let i=0;i<n;i++){d();G.step();G.draw(1/60);}};window.want=(o,cond,from=1)=>{for(let s=from;s<from+60;s++){begin(s,o);if(go(cond))return s;}return 0;};}""")
    n=0
    def shot(name):
        global n;pg.screenshot(path=f'{O}/{n:02d}-{name}.png');n+=1
    pg.evaluate("G.draw(1/60)");shot('menu')
    for name,cond,extra in [('slipper',"p=>p.seg.items.some(i=>i.fly>0&&i.fly<.45)",1),('pin',"p=>p.atk&&p.atk.kind==='pin'&&p.atk.warn<=0&&p.atk.rel>-3",1),('pin-under',"p=>p.atk&&p.atk.kind==='pin'&&p.atk.rel>-.2",1),('broom',"p=>p.atk&&p.atk.kind==='broom'&&p.atk.warn<=0&&p.atk.rel>-2.6",1),('broom-over',"p=>p.atk&&p.atk.kind==='broom'&&p.atk.rel>1.5",1),('x5',"p=>p.mult===5&&p.hold>4&&p.zoom<=0",6),('slalom',"p=>p.seg.lines.some(l=>l.risk&&l.n>10)&&p.s>2&&p.seg.items.some(i=>!i.dead&&i.s-p.s<14&&i.s>p.s+8)",1)]:
        s=pg.evaluate(f"want('daring',{cond})");pg.evaluate(f"f({extra})");pg.wait_for_timeout(120);shot(name);print(name,'seed',s,pg.evaluate("[G.P.d|0,G.P.score|0,G.P.mult]"))
    # die, revive once, die again
    print('caught',pg.evaluate("""()=>{localStorage.setItem('muffinSave_v4','{"coins":500,"x":1}');begin(3,'daring');go(p=>p.time>6);G.P.near=5;G.P.shield=0;G.P.safe=0;G.P.zoom=0;G.P.hurt('cactus');for(let i=0;i<200;i++){G.step();if(i%5===0)G.draw(1/12);}return [G.mode,G.P.why,document.getElementById('rev').style.display,localStorage.muffinSave_v4];}"""));shot('over')
    print('revived',pg.evaluate("""()=>{document.getElementById('rev').click();const a=[G.mode,localStorage.muffinSave_v4];go(p=>p.safe<=0);G.P.near=5;G.P.shield=0;G.P.zoom=0;G.P.hurt('books');for(let i=0;i<200;i++)G.step();return[...a,G.mode,document.getElementById('rev').style.display,JSON.parse(localStorage.muffin3d_log).l.length,localStorage.muffin3d_v1];}"""))
    pg.close()
    # the live loop with touch
    c=b.new_context(viewport={'width':320,'height':480},has_touch=True);q=c.new_page();q.on('pageerror',lambda e:errs.append(e.stack[:500]));q.goto(U);q.wait_for_timeout(1500);q.click('#cos');q.click('#go');q.wait_for_timeout(1500);print('film',q.is_visible('#film'));q.mouse.click(150,200);q.wait_for_timeout(2500);print('score',q.inner_text('#sc'),'dist',q.inner_text('#dist'));q.mouse.move(150,300);q.mouse.down();q.mouse.move(150,200);q.mouse.up();q.click('#pause');print('pause',q.is_visible('#pz'));q.click('#res');q.wait_for_timeout(400);q.click('#pause');q.click('#quit');print('menu',q.is_visible('#menu'));q.goto('about:blank');q.goto(U+'#stats');q.wait_for_timeout(500);print('stats',q.is_visible('#stats'))
    b.close();print('ERRORS',errs);sys.exit(1 if errs else 0)
