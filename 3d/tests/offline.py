# python3 tests/offline.py : installs, opens without a connection, picks up a new version
import os,sys,http.server,threading,functools,shutil,tempfile
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');T=tempfile.mkdtemp();shutil.copytree('../docs',T+'/d');fail=[]
def ok(n,c,x=''):
    print('ok  ' if c else 'FAIL',n,x);c or fail.append(n)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8124),functools.partial(Q,directory=T+'/d'));threading.Thread(target=srv.serve_forever,daemon=True).start();U='http://127.0.0.1:8124/3d/'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=b.new_context(viewport={'width':390,'height':800});g=c.new_page();errs=[];g.on('pageerror',lambda e:errs.append(e.stack[:300]))
    g.goto('http://127.0.0.1:8124/');g.wait_for_timeout(1500) # the main address leads here
    g.goto(U);g.wait_for_timeout(3000);ok('loading screen leaves',g.locator('#load').count()==0)
    ok('own worker',g.evaluate("navigator.serviceWorker.ready.then(r=>r.scope)").endswith('/3d/'));g.wait_for_timeout(800);g.reload();g.wait_for_timeout(1500);ok('controls the page',g.evaluate("navigator.serviceWorker.controller.scriptURL").endswith('/3d/sw.js'))
    c.set_offline(True);g.reload();g.wait_for_timeout(2500);ok('opens offline',g.is_visible('#go'));c.set_offline(False)
    f=T+'/d/3d/index.html';s=open(f).read().replace('>Koş<','>YENİ<');open(f,'w').write(s);g.reload();g.wait_for_timeout(2500);ok('new version shows at once',g.inner_text('#go')=='YENİ');c.set_offline(True);g.reload();g.wait_for_timeout(2500);ok('and is kept',g.inner_text('#go')=='YENİ');c.set_offline(False)
    m=g.evaluate("fetch('manifest.webmanifest').then(r=>r.json())");ok('manifest',m['short_name']=='Muffin' and all(g.evaluate(f"fetch('{i['src']}').then(r=>r.ok)") for i in m['icons']));g.goto('http://127.0.0.1:8124/');g.wait_for_timeout(800);g.wait_for_timeout(1500);ok('the main address opens this game',g.url==U,g.url);b.close();ok('no page errors',not errs,errs)
sys.exit(1 if fail else 0)
