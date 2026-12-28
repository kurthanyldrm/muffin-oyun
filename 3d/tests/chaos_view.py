# python3 tests/chaos_view.py : a clumsy player in the real page. Muffin must be on screen and unobstructed in every frame.
import subprocess,os,sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..')
subprocess.run(['npx','esbuild','tests/bots.mjs','--bundle','--format=iife','--global-name=Bots','--outfile=/tmp/bots.js','--log-level=error'],check=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);pg=b.new_page(viewport={'width':390,'height':800});errs=[];pg.on('pageerror',lambda e:errs.append(e.stack[:500]))
    pg.add_init_script('window.AudioContext=undefined;window.webkitAudioContext=undefined');pg.goto('file://'+os.path.abspath('../docs/3d/index.html')+'#test');pg.add_script_tag(path='/tmp/bots.js')
    pg.evaluate("""()=>{const V=G.holder.position.constructor;window.chk={};window.ex={};window.frames=0;const note=(k,x)=>{chk[k]=(chk[k]||0)+1;(ex[k]??=[]).length<4&&ex[k].push(`seed ${G.P.seed} n ${G.P.n} ${G.P.mode}/${G.P.why} s ${G.P.s.toFixed(1)}/${G.P.seg.len.toFixed(1)} t ${G.P.t.toFixed(2)} ${x||''}`);};
     const skip=(o,q)=>{for(let x=o;x;x=x.parent)for(const y of q.items.values())if(x===y)return true;return false;};
     window.look=()=>{frames++;G.scene.updateMatrixWorld(true);const h=G.holder.position,c=G.cam;c.updateMatrixWorld();const v=h.clone();v.y+=.8;const w=v.clone();v.project(c);if(!isFinite(v.x)||Math.abs(v.x)>1.02||Math.abs(v.y)>1.02||v.z>1)note('off screen',v.x.toFixed(2)+','+v.y.toFixed(2));if(!G.holder.visible)note('hidden');
       if(G.views.size>4)note('old corridors left',G.views.size);const cur=G.views.get(G.P.seg);if(!cur||!cur.g.visible)note('corridor not drawn');
       const rc=new G.Ray(c.position,w.clone().sub(c.position).normalize(),Math.max(.3,c.near),c.position.distanceTo(w)-1.3);const m=[];for(const q of G.views.values())if(q.g.visible)m.push(...q.shell,...q.cap);if(frames%3===0)for(const q of G.views.values())if(q.g.visible)q.g.traverse(o=>{if(o.isMesh&&!m.includes(o)&&!o.material.transparent&&o.visible&&!skip(o,q))m.push(o);});const t=rc.intersectObjects(m,false);if(t.length&&!(G.P.mode==='dead'&&G.P.t<.3))note('wall in front of Muffin','dist '+t[0].distance.toFixed(1));
       const dn=new G.Ray(w,new V(0,-1,0),0,9);if(!dn.intersectObjects(m,false).length)note('nothing below Muffin');};
     window.play=(seed,sec)=>{const r=(a=>()=>(a=(a*16807)%2147483647)/2147483647)(seed*7919+1),R=G.R.render;G.R.render=()=>{};G.seed=seed;document.getElementById('go').click();let P=G.P,D=Bots.driver(P,seed%3?Bots.BOTS.beginner:Bots.BOTS.careful),rev=0;localStorage.setItem('muffinSave_v4','{"coins":9999}');
       for(let i=0;i<sec*60;i++){if(G.mode==='over'){if(rev++)break;document.getElementById('rev').click();if(G.mode!=='run')break;}
         if(P.mode==='run'){if(r()<.012)G.input('LRUD'[r()*4|0]);if(!(P.s>P.seg.len-14&&seed%2&&r()<.99))D();}G.step();if(i%2){G.draw(1/30);look();}}
       G.R.render=R;};}""")
    for s in range(1,41): pg.evaluate(f"play({s},70)")
    r=pg.evaluate("[frames,chk,ex]");print('frames',r[0]);print(r[1] or 'nothing odd')
    for k,v in r[2].items():print(' ',k,v)
    b.close();print('ERRORS',errs);sys.exit(1 if errs or r[1] else 0)
