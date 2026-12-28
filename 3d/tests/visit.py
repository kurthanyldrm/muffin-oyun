# python3 tests/visit.py : visits by link, the album and the feasts. Rewards come once, broken links do nothing, the album stays small
import os,sys,http.server,threading,functools
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');fail=[]
def ok(n,c,x=''):
    print('ok  ' if c else 'FAIL',n,x);c or fail.append(n)
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
threading.Thread(target=http.server.ThreadingHTTPServer(('127.0.0.1',8143),functools.partial(Q,directory=os.path.abspath('../docs'))).serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);errs=[]
    g=b.new_page(viewport={'width':390,'height':844});g.on('pageerror',lambda e:errs.append(e.stack[:500]))
    g.add_init_script("window.AudioContext=undefined;window.webkitAudioContext=undefined;window.requestAnimationFrame=()=>0;window.TESTING=1;Object.defineProperty(navigator,'share',{value:o=>{window.shared=o.text;return Promise.resolve();},configurable:true});if(!localStorage.muffin3d_v1)localStorage.muffin3d_v1='{\"mama\":14,\"runs\":3,\"seen\":{\"leave\":1},\"gift\":{\"d\":99999},\"goods\":[\"yarn\",\"bed\"]}'")
    g.goto('http://127.0.0.1:8143/3d/');g.wait_for_timeout(1500)
    boot="window.RR=G.R.render;G.R.render=()=>{};G.room.gift.visible=false;G.room.clock='2026-12-15T13:00:00';G.room.daylight();window.calm=()=>Object.assign(G.pet.p,{food:80,nap:80,clean:80,fun:80,box:0,asleep:false});window.go=(t,f)=>{for(let i=0;i<t*30;i++){calm();G.idle(1/30);if(f&&f())return i/30;}return -1;};1"
    g.evaluate(boot);coins=lambda:g.evaluate("JSON.parse(localStorage.muffinSave_v4||'{}').coins||0");rec=lambda:g.evaluate("JSON.parse(localStorage.muffin3d_v1)")
    # the link holds what it should and nothing dangerous
    r=g.evaluate("""()=>{const A=G.packVisit({id:'ab12',name:'<b>Nil"',hat:2,fat:.5,lv:7,gift:3}),q=G.unpackVisit(A);let bad=0;for(const s of['','x','WzEs','%%%','a'.repeat(900),A.slice(0,-4),A+'zz',btoa('{"a":1}'),btoa('[2,3]'),btoa('[1,null,null,1e99,-4,"x",{}]')]){try{const v=G.unpackVisit(s);if(v&&(typeof v.name!=='string'||!(v.hat>=0&&v.hat<=40)||!(v.gift>=0)||!(v.fat>=0&&v.fat<=1)))bad++;}catch{bad++;}}for(let i=0;i<400;i++){let s='';for(let k=0;k<Math.random()*60;k++)s+='ABCdef019-_'[Math.random()*11|0];try{G.unpackVisit(s);}catch{bad++;}}return[q,bad];}""");ok('a link can be read, broken ones do nothing',r[1]==0 and r[0]['name']=='bNil' or r[0]['name']=='bNil' and r[1]==0,r)
    knock=lambda k,o:(g.evaluate("([k,o])=>{location.hash='#'+k+'='+G.packVisit(o);}",[k,o]),g.wait_for_timeout(200))
    c0=coins();knock('v',dict(id='one1',name='Ayşe',hat=3,fat=.2,lv=3,gift=4));ok('somebody is at the door',g.is_visible('#door') and "Ayşe'nin" in g.inner_text('#drn'),g.inner_text('#drn'));g.click('#drb')
    t=g.evaluate("go(80,()=>G.room.gem&&G.room.gem.lie)");ok('the visitor brings something',0<t<80,t);f0=len(rec()['finds']);g.evaluate("go(1)");g.click('#best button');ok('and it is kept',g.is_visible('#find') and len(rec()['finds'])==f0+1,g.inner_text('#fnn'));g.click('#fnx')
    r=g.evaluate("""()=>{const s={},N=G.room.nav,q=G.room.guest.G,C=G.room.C;let n=0,wall=0,on=0,out=0;for(let i=0;i<30*420;i++){calm();if(G.room.gem&&G.room.gem.lie)G.room.taken();G.idle(1/30);s[G.room.guest.duet||'-']=1;n++;const d=N.discs;N.discs=[];if(N.hit(q.x,q.z,q.h,-.1)>.06)wall++;N.discs=d;if(Math.hypot(q.x-C.x,q.z-C.z)<.3&&C.y<.05)on++;if(!(Math.abs(q.x)<4&&q.z>-9&&q.z<2.2))out++;}return[Object.keys(s),100*wall/n,100*on/n,out];}""");ok('they play and keep out of each other and the furniture',len({'chase','bout','nap2'}&set(r[0]))>1 and r[1]<2 and r[2]<6 and r[3]==0,r)
    g.evaluate("G.room.taken();G.care();go(1)");ok('there is a button to see him off','Uğurla' in g.inner_text('#best'),g.inner_text('#best'));g.click('#best button');ok('he leaves',0<g.evaluate("go(40,()=>!G.room.guest.here)"));g.wait_for_timeout(100)
    g.click('#drb');ok('asks for a name once',g.is_visible('#ask'));g.fill('#nm','Bora');g.click('#nok');g.wait_for_timeout(200);ok('sends him home with a link',"Bora'nın" in g.evaluate("window.shared") and '#b=' in g.evaluate("shared"),g.evaluate("shared.slice(0,60)"))
    g.evaluate("document.querySelector('#drx').click()") if g.is_visible('#door') else None
    knock('v',dict(id='one1',name='Ayşe',hat=3,fat=.2,lv=3,gift=9));g.click('#drb');ok('the same visit brings nothing twice',g.evaluate("go(60,()=>G.room.gem&&G.room.gem.lie)")==-1);g.evaluate("G.room.guest.gone()")
    # back home with something
    c1=coins();knock('b',dict(id='zz9',name='Can',hat=0,fat=0,lv=2,gift=7));g.click('#drb');ok('back home, sixty pillows',coins()==c1+60,coins()-c1);ok('and something in his mouth',0<g.evaluate("go(60,()=>G.room.gem&&G.room.gem.lie)"));g.evaluate("G.room.taken()");knock('b',dict(id='zz9',name='Can',hat=0,fat=0,lv=2,gift=7));g.click('#drb');ok('only once',coins()==c1+60)
    for i in range(12):knock('b',dict(id='q%d'%i,name='Can',hat=0,fat=0,lv=2,gift=i));g.click('#drb');g.evaluate("G.room.taken()")
    ok('not more than five a day',coins()<=c1+300,coins()-c1)
    # album
    g.evaluate("G.R.render=RR;1")
    for i in range(3):g.click('#ph');g.wait_for_timeout(500);g.click('#fx')
    ok('photos are kept',len(g.evaluate("JSON.parse(localStorage.muffin3d_album).l"))==3);g.click('#ph');g.wait_for_timeout(500);g.click('#fw');g.wait_for_timeout(200);fr=rec().get('frame');ok('one hangs on the wall',bool(fr) and g.is_visible('#menu'),fr)
    g.evaluate("const a=JSON.parse(localStorage.muffin3d_album);while(a.l.length<12)a.l.push({t:a.l.length,s:a.l[0].s});localStorage.muffin3d_album=JSON.stringify(a);1");g.reload();g.wait_for_timeout(1500);g.evaluate(boot);g.evaluate("G.R.render=RR;1");g.click('#ph');g.wait_for_timeout(600);g.click('#fx');l=g.evaluate("JSON.parse(localStorage.muffin3d_album).l.map(q=>q.t)");ok('never more than twelve, the one on the wall stays',len(l)==12 and fr in l,(len(l),fr in l));g.evaluate("G.R.render=()=>{};1")
    g.click('#dg');g.click('[data-p=a]');g.click('[data-a="1"]');ok('opens from the album',g.is_visible('#foto') and not g.is_visible('#fs'));g.click('#fx');ok('and back to it',g.is_visible('#diary'));g.click('[data-p=v]');ok('visits are listed',"Ayşe'nin Muffin'i geldi" in g.inner_text('#dl'));g.click('#dx')
    # feasts: one present a day, decorations come and go
    c2=coins();g.evaluate("G.room.clock='2026-12-31T21:00:00';G.room.daylight();go(6)");ok('new year',g.is_visible('#door') and 'Mutlu' in g.inner_text('#drn') and coins()==c2+250,coins()-c2);g.click('#drb');g.evaluate("G.room.clock='2027-01-01T11:00:00';G.room.daylight();go(6)");ok('one present for both days',not g.is_visible('#door') and coins()==c2+250)
    days=g.evaluate("()=>['2027-03-08','2027-03-09','2027-03-11','2027-03-12','2027-05-16','2027-05-19','2027-04-23','2027-10-29','2027-08-30','2027-06-01'].map(d=>(G.feast(new Date(d+'T12:00:00'))||{}).id||'')");ok('the calendar',days==['','ramazan','ramazan','','kurban','kurban','nisan','ekim','agustos',''],days)
    ok('no page errors',not errs,errs[:2]);b.close()
print(len(fail),'FAIL');sys.exit(len(fail)>0)
