# python3 app/art.py : the icon, the picture behind the start of the app, and the meow of the messages, all taken from the game itself
import os,base64,struct,subprocess
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__)));A='ios/App/App/Assets.xcassets/'
GOODS='["bed","tree","fire"]'
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);g=b.new_page(viewport={'width':1024,'height':1024},device_scale_factor=1)
    g.add_init_script("window.requestAnimationFrame=()=>0;Math.random=(s=>()=>(s=s*16807%2147483647)/2147483647)(77);localStorage.muffin3d_v1='{\"runs\":3,\"seen\":{\"leave\":1},\"gift\":{\"d\":99999},\"goods\":"+GOODS.replace('"','\\"')+"}'")
    g.goto('file://'+os.path.abspath('../docs/3d/index.html')+'#test');g.wait_for_timeout(2500)
    g.evaluate("""()=>{const RR=G.R.render;G.R.render=()=>{};G.room.clock='2026-12-28T12:00:00';G.room.gift.visible=false;const F=G.room.folk;for(let i=0;i<40;i++)G.idle(1/30);for(const i in F.cast)F.cast[i].gone();Object.assign(G.pet.p,{food:90,nap:90,clean:100,fun:90,hap:90});
      const C=G.room.C;C.x=-.75;C.z=-3.3;C.y=0;C.h=Math.PI;C.roll=0;G.room.act('sit');for(let i=0;i<40;i++)G.idle(1/30);C.h=Math.PI;C.o={nod:.02,eyes:.18};for(let i=0;i<6;i++)G.cat.pose('sit',0,3.1,{dt:.2,nod:.02,eyes:.18});G.holder.rotation.y=Math.PI;G.cat.look(true,0);
      // alone in front of the red of the poster
      const up=new Set();for(let o=G.holder;o;o=o.parent)up.add(o);const hide=o=>{for(const q of o.children)if(up.has(q)){if(q!==G.holder)hide(q);}else if(!q.isLight)q.visible=false;};hide(G.scene);
      const c=G.cam,h=G.holder.position;c.clearViewOffset();c.aspect=1;c.fov=17;c.position.set(h.x+.05,h.y+.86,h.z+3.05);c.lookAt(h.x,h.y+.63,h.z);c.updateProjectionMatrix();c.updateMatrixWorld(true);G.R.setClearColor('#a8261c');G.R.setPixelRatio(1);G.R.setSize(1024,1024,false);RR.call(G.R,G.scene,c);window.PIC=G.R.domElement.toDataURL('image/png');}""")
    open('/tmp/icon1024.png','wb').write(base64.b64decode(g.evaluate("PIC").split(',')[1]))
    # the meow, played into memory instead of the loudspeaker
    w=g.evaluate("""async()=>{const O=new OfflineAudioContext(1,44100*1.1,44100);window.AudioContext=function(){return O;};Object.defineProperty(O,'state',{value:'running'});G.snd.wake();G.snd.S.meow();const b=await O.startRendering(),d=b.getChannelData(0);let m=0;for(const v of d)m=Math.max(m,Math.abs(v));return Array.from(d,v=>Math.round(v/(m||1)*26000));}""")
    b.close()
w=[int(v or 0) for v in w]
while len(w)>4000 and abs(w[-1])<60:w.pop()
open('miyav.wav','wb').write(b'RIFF'+struct.pack('<I',36+len(w)*2)+b'WAVEfmt '+struct.pack('<IHHIIHH',16,1,1,44100,88200,2,16)+b'data'+struct.pack('<I',len(w)*2)+struct.pack(f'<{len(w)}h',*w));print('meow',round(len(w)/44100,2),'s, loudest',max(map(abs,w)))
R=lambda *a:subprocess.run(a,check=True)
R('convert','/tmp/icon1024.png','-alpha','off','-define','png:color-type=2',A+'AppIcon.appiconset/AppIcon-512@2x.png')
for n in('','-1','-2'):R('convert','-size','2732x2732','xc:#17130f','-define','png:color-type=2',A+f'Splash.imageset/splash-2732x2732{n}.png')
