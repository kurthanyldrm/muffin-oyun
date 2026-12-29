# python3 app/test.py : the packed game with the shell round it, in a browser where the parts of the phone are played by stand-ins
import os,sys,threading,http.server,functools,json
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)));fail=[]
def ok(n,c,x=''):print('ok  ' if c else 'FAIL',n,x if not c or x!='' else '');c or fail.append(n)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',8177),functools.partial(Q,directory='www'));threading.Thread(target=srv.serve_forever,daemon=True).start()
srv2=http.server.ThreadingHTTPServer(('127.0.0.1',8178),functools.partial(Q,directory='../docs/3d'));threading.Thread(target=srv2.serve_forever,daemon=True).start()
# what iOS puts into the page: a bridge, and the plugins behind it
BRIDGE="""window.TESTING=1;window.requestAnimationFrame=()=>0;window.AudioContext=undefined;window.webkitAudioContext=undefined;
if(location.port==='8177'){const T=window.TOLD=[],mem=JSON.parse(sessionStorage.disk||'{}'),L={};let granted=sessionStorage.granted||'prompt',pend=[];window.LISTEN=L;window.PEND=()=>pend;window.DISK=mem;
 const P={Filesystem:{writeFile:o=>{mem[o.path]=o.data;sessionStorage.disk=JSON.stringify(mem);return{uri:'file:///'+o.path};},readFile:o=>{if(!(o.path in mem))throw new Error('no such file');return{data:mem[o.path]};}},
  LocalNotifications:{checkPermissions:()=>({display:granted}),requestPermissions:()=>({display:granted=sessionStorage.granted='granted'}),getPending:()=>({notifications:pend}),cancel:o=>{pend=pend.filter(n=>!o.notifications.some(q=>q.id===n.id));},schedule:o=>{pend.push(...o.notifications);return{notifications:[]};},removeAllDeliveredNotifications:()=>{}},
  Haptics:{impact:()=>{},notification:()=>{}},Share:{share:o=>{if(window.CANCEL)throw new Error('Share canceled');return{};}},App:{getInfo:()=>({version:'1.0',build:'7'}),getLaunchUrl:()=>window.LAUNCH?{url:window.LAUNCH}:null}};
 window.webkit={messageHandlers:{bridge:{postMessage(){}}}};
 window.Capacitor={getPlatform:()=>'ios',isNativePlatform:()=>true,Plugins:{},PluginHeaders:Object.entries(P).map(([name,m])=>({name,methods:[...Object.keys(m).map(n=>({name:n,rtype:'promise'})),{name:'addListener',rtype:'callback'},{name:'removeListener',rtype:'promise'}]})),
  nativePromise:async(p,m,o)=>{T.push([p,m,o]);return P[p][m](JSON.parse(JSON.stringify(o||{})))||{};},nativeCallback:(p,m,o,cb)=>{L[p+'.'+o.eventName]=cb;return'1';}};}
"""
REC={"runs":4,"best":900,"score":4000,"name":"Nil","seen":{"leave":1,"shoe":1},"gift":{"d":99999},"goods":["yarn","bed"],"pet":{"lv":5,"food":70,"nap":80,"clean":80,"fun":80,"hap":80,"xp":3,"fat":0.2}}
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);c=b.new_context(viewport={'width':390,'height':844},user_agent='Mozilla/5.0 (iPhone; CPU iPhone OS 19_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/19.0 Mobile/15E148 Safari/604.1');errs=[]
    c.add_init_script(BRIDGE)
    def page(url,rec=None):
        g=c.new_page();g.on('pageerror',lambda e:errs.append(e.stack[:400]))
        if rec:g.add_init_script("if(!localStorage.muffin3d_v1&&!sessionStorage.once){sessionStorage.once=1;localStorage.muffin3d_v1="+json.dumps(json.dumps(rec))+";localStorage.muffinSave_v4='{\"coins\":3210}';}")
        g.goto(url);g.wait_for_function("window.G&&G.room",timeout=30000,polling=100);g.evaluate("G.R.render=()=>{};G.room.gift.visible=false;window.go=t=>{for(let i=0;i<t*30;i++)G.idle(1/30);};go(.5)");return g
    vis=lambda g,s:g.is_visible(s)
    # ---- the web page: she packs him up
    w=page('http://127.0.0.1:8178/index.html',REC);ok('in a browser there is no shell',w.evaluate("typeof MUFFIN_APP==='undefined'"));ok('and no word of messages',w.evaluate("document.getElementById('tell').hidden"))
    w.click('#tk');w.click('#hau');ok('on an iPhone he can go straight into the app',vis(w,'#hao'));w.wait_for_timeout(300);w.evaluate("navigator.clipboard.writeText=async t=>{window.CLIP=t;}");w.click('#hac');w.wait_for_function("window.CLIP",polling=100);code=w.evaluate("CLIP");ok('the code is short enough for a link',60<len(code)<6000,len(code))
    # ---- the app, empty
    a=page('http://127.0.0.1:8177/index.html');ok('the game runs in the shell',a.evaluate("!!MUFFIN_APP&&G.mode==='menu'"));ok('no button to install it',a.evaluate("document.getElementById('inst').hidden"))
    a.evaluate("c=>LISTEN['App.appUrlOpen']({url:'muffin://kayit/'+c})",code[:-9]);a.wait_for_timeout(300);ok('a code that was cut off is refused',a.evaluate("G.pet.p.lv")==1 and not vis(a,'#door'))
    a.evaluate("c=>LISTEN['App.appUrlOpen']({url:'muffin://kayit/'+c})",code);a.evaluate("for(let i=0;i<40;i++){G.idle(1/30);}G.rec.at=1;document.dispatchEvent(new Event('visibilitychange'))");a.wait_for_timeout(900);a.wait_for_function("window.G&&G.room&&G.pet.p.lv===5",timeout=30000,polling=100)
    ok('he has moved in with everything',a.evaluate("[G.pet.p.lv,G.rec.name,G.rec.goods.length,JSON.parse(localStorage.muffinSave_v4).coins]")==[5,'Nil',2,3210]);a.evaluate("G.R.render=()=>{};G.room.gift.visible=false;window.go=t=>{for(let i=0;i<t*30;i++)G.idle(1/30);};go(.5)")
    # ---- messages
    ok('nothing is planned unasked',a.evaluate("PEND().length")==0);a.click('[data-n=food]');a.evaluate("go(1)");a.evaluate("G.pet.feed('dry')");a.click('#fq');ok('after a meal he asks',vis(a,'#door') and 'Haber' in a.inner_text('#drn'));a.click('#drb');a.wait_for_timeout(2300);l=a.evaluate("PEND()");ok('and then it is planned',2<=len(l)<=5 and all(n['sound']=='miyav.wav' for n in l),[(n['title'],n['schedule']['at']) for n in l])
    n0=a.evaluate("TOLD.filter(t=>t[1]==='schedule').length");a.evaluate("G.rec.at=0;document.getElementById('tk').click()");a.click('#tx');a.wait_for_timeout(1800);ok('not planned again without a reason',a.evaluate("TOLD.filter(t=>t[1]==='schedule').length")==n0)
    a.evaluate("G.pet.feed('fish');Object.defineProperty(document,'hidden',{value:true,configurable:true});document.dispatchEvent(new Event('visibilitychange'))");a.wait_for_timeout(200);l2=a.evaluate("PEND()");ok('leaving the app plans at once, after a meal later',len(l2)>=2 and l2[-1]['schedule']['at']>=l[-1]['schedule']['at'] and len({n['id'] for n in l2})==len(l2),len(l2));a.evaluate("delete document.hidden")
    a.click('#tk');ok('the switch says what it does',a.inner_text('#tell')=='Bildirimleri kapat');a.click('#tell');a.wait_for_timeout(1900);ok('switched off: nothing planned',a.evaluate("PEND().length")==0 and a.inner_text('#tell')=='Bildirimleri aç');a.click('#tell');a.wait_for_timeout(1900);ok('and on again',a.evaluate("PEND().length")>=2);a.click('#tx')
    # ---- the copy outside the web view
    ok('a copy is kept',a.evaluate("JSON.parse(DISK['save/muffin3d_v1.json']).pet.lv")==5);a.evaluate("localStorage.clear()");a.evaluate("sessionStorage.once=1");a.reload();a.wait_for_function("window.G&&G.room",timeout=30000,polling=100);ok('and used when the first one is gone',a.evaluate("[G.pet.p.lv,G.rec.name,JSON.parse(localStorage.muffinSave_v4).coins]")==[5,'Nil',3210])
    a.evaluate("G.R.render=()=>{};G.room.gift.visible=false;window.go=t=>{for(let i=0;i<t*30;i++)G.idle(1/30);};go(.5)")
    # ---- sharing
    a.evaluate("G.start(3);for(let i=0;i<300;i++)G.step();G.P.safe=0;G.P.die('lady','sofa');for(let i=0;i<400;i++){G.step();if(i%9===0)G.draw(1/60);}");a.evaluate("G.send()");a.wait_for_timeout(200);s=a.evaluate("TOLD.filter(t=>t[1]==='share').map(t=>t[2].text)");ok('a challenge is a link to the web page',len(s)==1 and 'https://kurthanyldrm.github.io/muffin-oyun/3d/#c=' in s[0],s[0][:120] if s else s)
    # ---- a challenge from a friend: opened in the browser, from there into the app
    url=a.evaluate("TOLD.filter(t=>t[1]==='share').at(-1)[2].text.match(/https:\\S+/)[0]");h=url[url.index('#'):]
    w=page('http://127.0.0.1:8178/index.html'+h);ok('in the browser: a button that leads into the app',vis(w,'#dap') and vis(w,'#dgo'));w.close()
    a.evaluate("G.R.render=()=>{};const h=document.getElementById('home');h.click()");a.wait_for_timeout(100);a.evaluate("u=>LISTEN['App.appUrlOpen']({url:u})",'muffin://c/'+h[3:]);a.wait_for_timeout(300);ok('the app opens it',vis(a,'#duel') and 'meydan' in a.inner_text('#dn') and not vis(a,'#dap'),a.inner_text('#dn'));a.click('#dno');a.wait_for_timeout(100)
    # ---- a call comes in, or the control centre is pulled over the game
    a.evaluate("G.mode==='run'||G.start(4);for(let i=0;i<90;i++)G.step();LISTEN['App.appStateChange']({isActive:false})");ok('interrupted: the run waits',a.evaluate("G.mode")=='pause' and vis(a,'#pz'));a.evaluate("u=>LISTEN['App.appUrlOpen']({url:u+'?'})",'muffin://c/x');a.click('#quit');a.wait_for_timeout(200)
    a.evaluate("[...document.querySelectorAll('.lay:not([hidden]) button')].length");a.click('#tk') if vis(a,'#tk') else None;a.click('#abo');ok('about: version, privacy, licences',vis(a,'#about') and 'Sürüm 1.0 (7)' in a.inner_text('#abt') and 'hiçbir bilgi toplamaz' in a.inner_text('#abt') and a.evaluate("document.querySelectorAll('#abt details').length")==4 and 'Permission is hereby granted' in a.evaluate("document.querySelector('#abt pre').textContent"));a.screenshot(path='/tmp/about.png');a.click('#abx');a.click('#tx')
    # ---- started by the link, over a cat who lives there already
    a.close();a=c.new_page();a.on('pageerror',lambda e:errs.append(e.stack[:400]));a.add_init_script("window.LAUNCH='muffin://kayit/"+code+"';if(!sessionStorage.once){sessionStorage.once=1;localStorage.muffin3d_v1='{\"runs\":9,\"seen\":{\"leave\":1},\"pet\":{\"lv\":2}}';}");a.goto('http://127.0.0.1:8177/index.html');a.wait_for_function("window.G&&G.room",timeout=30000,polling=100);a.wait_for_timeout(2200);ok('asks before he takes the place of another',vis(a,'#door') and 'Seviye 5' in a.inner_text('#drt'),a.inner_text('#drt'));a.click('#drx');ok('and leaves things as they are',a.evaluate("G.pet.p.lv")==2)
    a.evaluate("c=>LISTEN['App.appUrlOpen']({url:'muffin://kayit/'+c})",code);a.wait_for_timeout(300);ok('the same link twice at the start asks once',not vis(a,'#door'));a.reload();a.wait_for_function("window.G&&G.room",timeout=30000,polling=100);a.wait_for_timeout(2000);ok('and not again after the page has started anew',not vis(a,'#door'))
    a.evaluate("c=>LISTEN['App.appUrlOpen']({url:'muffin://kayit/M1'+c.slice(2)+' '})",code);a.wait_for_timeout(400);ok('but a link opened later does',vis(a,'#door'))
    ok('no page errors',not errs,errs[:2]);b.close()
print(len(fail),'FAIL');sys.exit(len(fail)>0)
