# python3 tests/lost.py : the phone throws the picture away in the first moments, before everything is built. The game has to begin again by itself
import os,sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');bad=0
def ok(n,c,x=''):
    global bad
    print('ok  ' if c else 'FAIL',n,x);bad+=not c
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    for name,when,times in(('at once',0,1),('while it is being built',1,1),('after a second',1000,1),('twice',0,2),('again and again',300,9)):
        c=b.new_context(viewport={'width':300,'height':520});g=c.new_page();n=[0];g.on('load',lambda *_:n.__setitem__(0,n[0]+1))
        g.add_init_script("""(()=>{const k=+(sessionStorage.k||0);sessionStorage.k=k+1;if(k>=%d)return;const f=HTMLCanvasElement.prototype.getContext;let done=false;HTMLCanvasElement.prototype.getContext=function(t,...a){const x=f.call(this,t,...a);if(/webgl/.test(t)&&x&&this.id==='c'&&!done){done=true;const l=x.getExtension('WEBGL_lose_context');const go=()=>{l.loseContext();setTimeout(()=>l.restoreContext(),700);};%d===0?queueMicrotask(go):setTimeout(go,%d);}return x;};})();"""%(times,when,when))
        g.goto('file://'+os.path.abspath('../docs/3d/index.html')+'#test');g.wait_for_timeout(9000+times*700 if times<5 else 16000)
        r=g.evaluate("(()=>{try{G.idle(.01);const gl=G.R.getContext(),w=gl.drawingBufferWidth,h=gl.drawingBufferHeight,b=new Uint8Array(4);let s=0;for(const[x,y]of[[.5,.3],[.3,.5],[.7,.6],[.5,.75]]){gl.readPixels(w*x|0,h*y|0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);s+=b[0]+b[1]+b[2];}return{lost:gl.isContextLost(),light:s,glass:G.pane.ok,opened:+sessionStorage.k};}catch(e){return{err:String(e)};}})()")
        ok(name+(': stays up, no endless loop' if times>5 else ': the room is there again'),(r.get('light',0)>300 and not r.get('lost') and r['opened']==times+1 and r['glass']==(times==1)) if times<5 else r.get('opened')==4,r);c.close()
    b.close()
print('FAIL' if bad else 'all fine',bad);sys.exit(1 if bad else 0)
