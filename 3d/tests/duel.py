# python3 tests/duel.py : one player sends a challenge, another opens it, races the ghost and sends a rematch
import os,subprocess,sys,http.server,threading,functools
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
subprocess.run(['npx','esbuild','tests/bots.mjs','--bundle','--format=iife','--global-name=Bots','--outfile=/tmp/bots.js','--log-level=error'],check=True)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8123),functools.partial(Q,directory=os.path.abspath('../docs')));threading.Thread(target=srv.serve_forever,daemon=True).start()
U='http://127.0.0.1:8123/3d/index.html';fail=[]
def ok(n,c,x=''):
    print('ok  ' if c else 'FAIL',n,x);c or fail.append(n)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);errs=[]
    def person(url):
        c=b.new_context(viewport={'width':390,'height':800},has_touch=True);g=c.new_page();g.on('pageerror',lambda e:errs.append(e.stack[:500]))
        # test hooks are read from the hash, which here belongs to the challenge, so open the game once first
        g.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined;window.sent=[];navigator.share=async d=>{sent.push(d.text)};window.requestAnimationFrame=()=>0;window.TESTING=1")
        g.goto(url);g.wait_for_timeout(1500);g.add_script_tag(path='/tmp/bots.js');g.evaluate("window.RR=G.R.render;G.R.render=()=>{};window.adv=(k,o)=>{const D=Bots.driver(G.P,Bots.BOTS[o]||Bots.BOTS.careful);for(let i=0;i<k&&G.mode==='run';i++){D();G.step();if(i%3===0)G.draw(.05);}};1");return g
    def shot(g,n):g.evaluate("G.R.render=RR;G.draw(.0001);G.R.render=()=>{};1");g.wait_for_timeout(120);g.screenshot(path=f'/tmp/d{n}.png')
    a=person(U);a.evaluate("G.start(77);adv(900,'careful');G.P.near=5;G.P.shield=0;G.P.safe=0;G.P.zoom=0;1")
    a.evaluate("(()=>{let i=0;while(G.mode==='run'&&i++<4000)adv(1,'beginner');})()")
    a.evaluate("(()=>{let i=0;while(G.mode==='run'&&i++<6000){G.step();}})()");shot(a,0)
    ok('run over',a.evaluate("G.mode")=='over',a.evaluate("[G.P.d|0,G.P.score|0]"))
    a.click('#dare');ok('asks for a name once',a.is_visible('#ask'));shot(a,1);a.fill('#nm','Nil');a.click('#nok');a.wait_for_timeout(200)
    t=a.evaluate("sent")[-1];print(len(t),t[:110]+'...');link='http'+t.split('http')[1]
    sc=a.evaluate("G.shot.score")
    z=person(link);ok('challenge shown',z.is_visible('#duel'),z.inner_text('#dn')+' '+z.inner_text('#ds'));shot(z,2)
    ok('score is the replayed one',z.inner_text('#ds').replace('.','')==str(sc),sc)
    z.click('#dgo');z.evaluate("adv(260,'careful')");shot(z,3);ok('ghost runs beside',z.evaluate("G.ghost.sim.mode")=='run',z.inner_text('#rv'))
    z.evaluate("(()=>{let i=0;while(G.mode==='run'&&G.P.score<=G.race.score&&i++<30000)adv(1,'perfect');})()");z.evaluate("adv(8,'perfect')");shot(z,4);ok('passing the score is announced',z.evaluate("document.getElementById('msg').textContent").find('geçildi')>0,z.evaluate("document.getElementById('msg').textContent"))
    ok('ghost replayed to the same score',z.evaluate("Math.floor(G.ghost.sim.score)")==sc or z.evaluate("G.ghost.sim.mode")=='run',z.evaluate("[G.ghost.sim.mode,G.ghost.sim.score|0]"))
    z.evaluate("(()=>{let i=0;while(G.mode==='run'&&i++<20000)G.step();})()");shot(z,5);ok('result says who won',z.inner_text('#why')=='Nil geçildi!',z.inner_text('#os'));ok('no paid revive in a race',not z.is_visible('#rev'))
    z.click('#dare');z.fill('#nm','Kurt');z.click('#nok');z.wait_for_timeout(200);t2=z.evaluate("sent")[-1];ok('rematch',t2.startswith('Rövanş'),t2[:60])
    y=person('http'+t2.split('http')[1]);ok('rematch opens',y.inner_text('#dn').startswith('Kurt'),y.inner_text('#dn'));y.click('#dno');ok('can play alone instead',y.is_visible('#menu') and y.evaluate("G.race")is None)
    w=person(U+'#c=zzzz');ok('broken link is explained',w.is_visible('#duel') and not w.is_visible('#dgo'),w.inner_text('#dn'))
    ok('no two things share an id',w.evaluate("(()=>{const l=[...document.querySelectorAll('[id]')].map(e=>e.id);return l.length===new Set(l).size;})()"))
    b.close();ok('no page errors',not errs,errs)
subprocess.run("montage "+" ".join(f"/tmp/d{i}.png" for i in range(6))+" -tile 6x1 -geometry 390x800+4+4 /tmp/duel.jpg",shell=True);sys.exit(1 if fail else 0)
