# python3 tests/apple.py : serves the published game to a real Safari again and again, each time with a part of the glass left out, and counts
# how often the picture is lost. The page drives itself: open /run/0 and wait. Used by .github/workflows/glass.yml
import http.server,json,os,sys,collections,urllib.parse
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/../../docs/3d')
WAYS=os.environ.get('WAYS','plain,all,nopeek').split(',');REPS=int(os.environ.get('REPS','5'));T=int(os.environ.get('SECS','9'));RUNS=[w for _ in range(REPS) for w in WAYS]
out=collections.OrderedDict((str(w),dict(opened=0,lost=0,errors=[],end=[])) for w in WAYS);page=open('index.html').read()
HEAD="""<script>(()=>{const I=%d,W=%s;if(sessionStorage.i!==String(I)){localStorage.clear();sessionStorage.i=I;}if(W==='plain')localStorage.muffin3d_plain=JSON.stringify({t:Date.now()});else window.GLASS=W;localStorage.muffin3d_v1??='{"runs":9,"score":900,"seen":{"leave":1,"intro":2,"lesson":1},"gift":{"d":99999}}';
const say=k=>navigator.sendBeacon('/log?i='+I+'&k='+encodeURIComponent(k));say('open');addEventListener('webglcontextlost',()=>say('lost at '+Math.round(performance.now())),true);addEventListener('error',e=>say('error '+e.message));
let n=0,was=0,late=[],calls={};const f=t=>{n++;if(was&&performance.now()>5000&&t-was>40)late.push(Math.round(t-was));was=t;requestAnimationFrame(f);};requestAnimationFrame(f);
for(const k of['clientWaitSync','getBufferSubData','readPixels','getError','copyTexSubImage2D','generateMipmap']){const o=WebGL2RenderingContext.prototype[k];WebGL2RenderingContext.prototype[k]=function(...a){const t=performance.now(),r=o.apply(this,a),d=performance.now()-t;if(t>5000){const c=calls[k]??=[0,0,0];c[0]++;c[1]+=d;c[2]=Math.max(c[2],d);}return r;};}setTimeout(()=>{say('end '+n+' pictures, '+document.body.className+' late '+late.length+' ['+late.sort((a,b)=>b-a).slice(0,6)+'] '+Object.entries(calls).map(([k,c])=>k+' '+c[0]+'x sum '+c[1].toFixed(0)+' max '+c[2].toFixed(0)+'ms').join(', '));setTimeout(()=>{location.href='/run/'+(I+1);},300);},%d);})();</script>"""
class H(http.server.BaseHTTPRequestHandler):
    def log_message(self,*a):pass
    def send(self,t,b=b'',c=200):self.send_response(c);self.send_header('Content-Type',t);self.send_header('Cache-Control','no-store');self.send_header('Content-Length',str(len(b)));self.end_headers();self.wfile.write(b)
    def do_GET(self):
        u=urllib.parse.urlparse(self.path)
        if u.path.startswith('/run/') and u.path[5:].isdigit():
            i=int(u.path[5:])
            if i>=len(RUNS):open('/tmp/glass-done','w').write('1');return self.send('text/html',b'done')
            return self.send('text/html; charset=utf-8',page.replace('<head>','<head>'+HEAD%(i,json.dumps(RUNS[i]),T*1000),1).encode() if '<head>' in page else (HEAD%(i,json.dumps(RUNS[i]),T*1000)+page).encode())
        self.send('text/plain',b'',404)
    def do_POST(self):
        q=urllib.parse.parse_qs(urllib.parse.urlparse(self.path).query);self.rfile.read(int(self.headers.get('Content-Length') or 0));i=int(q['i'][0]);k=q['k'][0];o=out[str(RUNS[i])]
        if k=='open':o['opened']+=1
        elif k.startswith('lost'):o['lost']+=1
        elif k.startswith('error'):o['errors'].append(k[6:160])
        else:o['end'].append(k[4:])
        print(i,RUNS[i],'|',k,flush=True);open('/tmp/glass.json','w').write(json.dumps(out,indent=1));self.send('text/plain')
if __name__=='__main__':http.server.ThreadingHTTPServer(('127.0.0.1',8123),H).serve_forever()
