# python3 tests/monkey.py [rounds] [first seed] : presses, strokes, swipes and switches at random, and checks after every step that the game still makes sense
import os,sys,random
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');N=int(sys.argv[1]) if len(sys.argv)>1 else 700;B=int(sys.argv[2]) if len(sys.argv)>2 else 0;bad=[] # the game's own dice are seeded too, so a fault can be repeated
CHECK="""()=>{const o=[],P=G.P,C=G.room.C,on=[...document.querySelectorAll('.lay:not([hidden])')].map(e=>e.id).filter(i=>i!=='stats');
 const key=on.join('+');if(!(on.length===1||key==='hud+pz'||key==='pz+hud'))o.push('screens '+key);
 const want={menu:['gone','menu','closet','goods','tasks','film','foto','feed','comb','laser','seek','door','haul','crate','vet','about','board','sand','train','diary','find','duel','ask'],run:['hud'],over:['over','ask'],pause:['hud','pz']}[G.mode];if(!on.every(i=>want.includes(i)))o.push(G.mode+' shows '+key);
 for(const k of['s','x','y','speed','score','gap'])if(!Number.isFinite(P[k]))o.push('P.'+k);for(const k of['x','y','z','h','roll'])if(!Number.isFinite(C[k]))o.push('C.'+k);
 if(G.mode==='menu'&&!G.room.film&&!G.room.seek.spot&&(Math.abs(C.x)>3.7||C.z<-8.5||C.z>1.3||C.y<-.01||C.y>3.3))o.push('Muffin at '+[C.x,C.y,C.z].map(v=>v.toFixed(1)));
 for(const v of G.cam.position.toArray())if(!Number.isFinite(v))o.push('camera');
 let c=0;try{c=JSON.parse(localStorage.muffinSave_v4||'{}').coins||0;}catch{}if(c<0||!Number.isInteger(c))o.push('purse '+c);
 for(const k of['food','nap','clean','fun','xp','fat','hap'])if(!(G.pet.p[k]>=0&&G.pet.p[k]<=9999))o.push('pet.'+k+' '+G.pet.p[k]);
 for(const e of document.querySelectorAll('.lay:not([hidden]) *'))if(!e.children.length&&!e.closest('pre')&&/NaN|undefined|null|Infinity|\\[object/.test(e.textContent))o.push('text: '+e.textContent.slice(0,60));return o;}"""
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for seed,store in((1,1),(2,0),(3,1),(4,2)):
        rnd=random.Random(seed+B);c=b.new_context(viewport={'width':390,'height':700} if seed<3 else {'width':760,'height':360},has_touch=True);g=c.new_page();errs=[];g.on('pageerror',lambda e:errs.append(e.stack[:600]));g.on('dialog',lambda d:d.dismiss())
        g.add_init_script("{let s=%d;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}"%(seed+B)+"window.AudioContext=undefined;window.webkitAudioContext=undefined;window.requestAnimationFrame=()=>0;window.TESTING=1;navigator.share=undefined;"+("if(!localStorage.muffinSave_v4)localStorage.muffinSave_v4='{\"coins\":24000}';" if store==1 else "window.INTRO=1;" if store else "Object.defineProperty(window,'localStorage',{get(){throw new Error('no storage')}});"))
        g.goto('file://'+os.path.abspath('../docs/3d/index.html'));g.wait_for_timeout(1500);g.evaluate("window.RR=G.R.render;G.R.render=()=>{};window.adv=n=>{for(let i=0;i<n;i++){if(G.mode==='run'){if(G.lesson)G.live(1/30);else for(let k=0;k<2&&G.mode==='run';k++)G.step();G.draw(1/30);}else if(G.mode!=='pause')G.idle(1/30);}}")
        W,H=(390,700) if seed<3 else (760,360);trail=[];said=set()
        for n in range(N):
            k=rnd.random();what=''
            if store==2 and rnd.random()<.3: # a newcomer mostly does what Muffin asks, or the lesson
                what='as told';q=g.evaluate("()=>{const c=document.getElementById('coach');if(G.lesson){if(G.lesson.asks)G.input(G.lesson.gate.ways[0]);return null;}if(c.hidden)return null;const b=document.getElementById('cob'),r=(b.offsetWidth?b:c.firstElementChild).getBoundingClientRect();return[r.x+r.width/2,r.y+r.height/2];}")
                if q:
                    g.mouse.move(*q);g.mouse.down()
                    for i in range(rnd.randint(0,12)):g.mouse.move(q[0]+i%3*6,q[1]);g.evaluate("adv(3)")
                    g.mouse.up()
            elif k<.42:
                g.evaluate("document.querySelectorAll('[data-mk]').forEach(e=>e.removeAttribute('data-mk'))");ids=g.evaluate("[...document.querySelectorAll('.lay:not([hidden]) button:not([disabled])')].map((e,i)=>{e.dataset.mk=i;const r=e.getBoundingClientRect();return r.width&&getComputedStyle(e).display!=='none'?[i,e.id||e.dataset.n||e.dataset.f||e.dataset.g||e.dataset.w||'?']:null}).filter(Boolean)")
                ids=[i for i in ids if i[1]!='cp']
                if ids:i=rnd.choice(ids);what='#'+i[1];g.evaluate("""i=>{const e=document.querySelector('[data-mk="'+i+'"]'),r=e.getBoundingClientRect(),o={bubbles:true,clientX:r.x+r.width/2,clientY:r.y+r.height/2,pointerId:1,isPrimary:true};e.dispatchEvent(new PointerEvent('pointerdown',o));e.dispatchEvent(new PointerEvent('pointerup',o));e.click();}""",i[0])
            elif k<.75:
                x,y=rnd.randint(5,W-5),rnd.randint(5,H-5);what='swipe';g.mouse.move(x,y);g.mouse.down()
                for _ in range(rnd.randint(0,7)):x=max(1,min(W-1,x+rnd.randint(-70,70)));y=max(1,min(H-1,y+rnd.randint(-70,70)));g.mouse.move(x,y);g.evaluate("adv(3)")
                g.mouse.up()
            elif k<.80:what='key';g.keyboard.press(rnd.choice(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','p','Escape']))
            elif k<.83:what='away';g.evaluate("Object.defineProperty(document,'hidden',{get:()=>true,configurable:true});document.dispatchEvent(new Event('visibilitychange'));adv(3);Object.defineProperty(document,'hidden',{get:()=>false,configurable:true});document.dispatchEvent(new Event('visibilitychange'))")
            elif k<.86:what='hours pass';g.evaluate("G.pet.p.t-=36e5*%f"%rnd.uniform(.2,30))
            elif k<.865:what='ill';g.evaluate("G.pet.p.ill=G.pet.p.t;G.pet.p.box=5")
            elif k<.87:what='slipper';g.evaluate("G.mode==='menu'&&G.room.slap()")
            elif k<.875:what='mischief';g.evaluate("G.mode==='menu'&&!G.room.film&&G.room.act(()=>G.room.DO.wreck(['bed','tree','tank','post','nip','tower'].find(k=>G.rec.goods.includes(k)&&!G.rec.broken[k])))")
            elif k<.88:what='turn';W,H=H,W;g.set_viewport_size({'width':W,'height':H})
            elif k<.89:what='bad link';g.evaluate("location.hash='#c=%s'"%rnd.choice(['AAAA','x','DQAAAAUBYgA','-_-_-_']));g.wait_for_timeout(20)
            g.evaluate("adv(%d)"%rnd.choice([1,8,40,150]));g.evaluate("if(!document.getElementById('crate').hidden&&Math.random()<.5){const s=G.room.carrier.s;if(s.phase==='run')s.hit='got';else if(s.phase==='rim')for(const k in s.paws)s.paws[k].on=false;else if(s.phase==='latch')s.latch=[1,1];}");trail.append(what);r=g.evaluate(CHECK)
            for q in r:
                if q not in said:said.add(q);bad.append((seed,n,q));print('ODD seed',seed,'step',n,q,'| after',trail[-5:])
            if errs:print('ERROR seed',seed,'step',n,trail[-5:],errs[0]);bad+=errs;errs.clear()
        print('seed',seed,['no storage','storage','newcomer'][store],'done',*([g.evaluate("[G.rec.seen.intro,G.rec.seen.lesson,G.rec.runs]")] if store==2 else []),{t:trail.count(t) for t in('swipe','away','turn')});c.close()
    b.close()
print('ok' if not bad else 'FAIL',len(bad));sys.exit(1 if bad else 0)
