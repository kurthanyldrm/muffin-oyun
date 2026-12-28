# python3 tests/soak.py [minutes] [seed] : a long evening in the room with everything going on at once. After every frame: is anybody
# standing in somebody else, is anything held by nobody, does anybody get stuck, is Muffin where a cat can be
import os,sys
from playwright.sync_api import sync_playwright
os.chdir(os.path.dirname(os.path.abspath(__file__))+'/..');MIN=int(sys.argv[1]) if len(sys.argv)>1 else 60;SEED=int(sys.argv[2]) if len(sys.argv)>2 else 1
with sync_playwright() as p:
    b=p.chromium.launch(args=['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader']);errs=[]
    g=b.new_page(viewport={'width':390,'height':760});g.on('pageerror',lambda e:errs.append(e.stack[:700]))
    g.add_init_script("{let s=%d;Math.random=()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}"%SEED+"window.AudioContext=undefined;window.webkitAudioContext=undefined;window.requestAnimationFrame=()=>0;window.TESTING=1;localStorage.muffinSave_v4='{\"coins\":90000}';localStorage.muffin3d_v1='{\"mama\":400,\"runs\":6,\"seen\":{\"leave\":1,\"shoe\":1},\"gift\":{\"d\":99999},\"goods\":[\"yarn\",\"bed\",\"post\",\"tree\",\"fire\",\"nip\",\"tower\",\"tank\",\"robot\"]}'")
    g.goto('file://'+os.path.abspath('../docs/3d/index.html'));g.wait_for_timeout(1500)
    bad={};
    for part in range(MIN):
        r=g.evaluate("""part=>{G.R.render=()=>{};const R=G.room,F=R.folk,C=R.C,A=Object.values(F.cast),bad={},note=(k,x)=>{(bad[k]??=[0,x])[0]++;},T=window.SOAK??={still:0,x:0,z:0,mv:0,who:'',t:0,pose:''},rnd=(a,b)=>a+Math.random()*(b-a),pick=a=>a[Math.random()*a.length|0],q=s=>document.querySelector(s),v=G.holder.position.clone(),menu=()=>!q('#menu').hidden;
          Object.assign(G.pet.p,{food:rnd(30,90),nap:rnd(30,90),clean:80,fun:rnd(30,90),hap:rnd(20,95),low:0,gone:false,box:part%5});R.clock='2026-12-28T'+String(8+part%15).padStart(2,'0')+':10:00';R.daylight();
          const DO=[()=>R.slap(),()=>R.act(()=>R.DO.wreck(pick(['bed','post','tree','nip','tower','tank'].filter(k=>!G.rec.broken[k])))),()=>{for(const k in G.rec.broken)delete G.rec.broken[k];R.stock(k=>G.rec.goods.includes(k),()=>false);},()=>R.act(pick(Object.keys(R.DO))),()=>R.call(rnd(-3,3),rnd(-8,0)),
            ()=>{if(menu())q('[data-n=food]').click();},()=>{q('#feed').hidden||q('#fq').click();},()=>{if(menu())q('[data-n=nap]').click();},()=>{if(menu())q('[data-n=clean]').click();},()=>{for(const i of['#comb','#laser','#sand','#train'])if(!q(i).hidden)[...q(i).querySelectorAll('button')].at(-1).click();},
            ()=>{if(!R.guest.here&&menu())R.visit({hat:'',fat:.3});else R.guest.leave&&R.guest.here&&R.guest.leave(()=>{});},()=>{R.lift(pick(['paper','yarn']));R.drag(rnd(-2,2),1,rnd(-6,-2));R.toss(rnd(-5,5),2,rnd(-5,5));},()=>{for(let i=0;i<30*3;i++){R.pet(pick(['head','chin','back','tail']));G.idle(1/30);}},()=>{const w=pick(F.points());w&&R.poke(w[0]);},()=>F.talk(),()=>R.drink()];
          for(let n=0;n<30*60;n++){if(n%240===120){try{pick(DO)();}catch(e){note('error '+e.message.slice(0,80),e.stack.slice(0,300));}}
            G.idle(1/30);T.t+=1/30;const seek=R.seek.spot;
            for(const k of['x','y','z','h','roll'])if(!Number.isFinite(C[k]))note('NaN '+k,R.doing);
            if(!R.film&&!seek&&(Math.abs(C.x)>3.75||C.z<-8.7||C.z>1.35||C.y<-.01||C.y>3.4))note('outside',[R.doing,C.x.toFixed(2),C.y.toFixed(2),C.z.toFixed(2)].join(' '));
            if(!seek&&C.y>.05&&(C.pose==='walk'||C.pose==='run')&&Math.hypot(C.x-(T.px??C.x),C.z-(T.pz??C.z))>.008&&R.doing!=='robot')note('walks on air',R.doing+' '+C.y.toFixed(2)+' '+C.x.toFixed(1)+','+C.z.toFixed(1));
            T.px=C.x;T.pz=C.z;const on=A.filter(a=>a.P.on),s=on.filter(a=>a.P.seat).map(a=>a.P.at);if(new Set(s).size!==s.length)note('two on one seat',s.join());
            for(const a of on){for(const w of on)if(a!==w&&Math.hypot(a.P.x-w.P.x,a.P.z-w.P.z)<.45)note('one in the other',a.id+' '+a.P.mode+' '+w.id+' '+w.P.mode);if(!Number.isFinite(a.P.x+a.P.z+a.P.h))note('NaN person',a.id);if(!a.P.seat&&F.mover!==a)note('up but not the mover',a.id+' '+a.P.mode);
              if(a.P.seat&&C.y>.3&&!seek&&a.P.at==='end'&&Math.hypot(C.x-a.P.x,C.z-a.P.z)<.45)note('sits on Muffin',a.id+' '+R.doing);}
            const I=F.props,has=(id,h)=>F.cast[id].P.on&&h.includes(F.cast[id].P.hold);if(I.paper.visible&&!has('father',['paper']))note('paper of nobody');if((I.dish.visible||I.mine.visible)&&!has('mother',['tray','tea','tea1']))note('tea of nobody');if(I.phone.visible&&!has('daughter',['phone']))note('phone of nobody');
            if(F.mover){if(T.who===F.mover.id)T.mv+=1/30;else{T.who=F.mover.id;T.mv=0;}if(T.mv>75)note('on the way for ever',F.mover.id+' '+F.mover.P.mode+' '+F.mover.P.x.toFixed(1)+','+F.mover.P.z.toFixed(1));}else{T.who='';T.mv=0;}
            if(Math.hypot(C.x-T.x,C.z-T.z)>.05||C.pose!==T.pose||G.pet.p.asleep||!menu()){T.x=C.x;T.z=C.z;T.pose=C.pose;T.still=0;}else T.still+=1/30;if(T.still>60&&menu())note('Muffin is stuck',[R.doing,C.pose,'guest '+R.guest.here+' '+R.guest.duet,'petting '+R.petting,'holding '+!!R.holding,'gem '+!!(R.gem&&R.gem.lie),'cat '+[C.x,C.y,C.z].map(v=>v.toFixed(1)),JSON.stringify(C.o),[...document.querySelectorAll('.lay:not([hidden])')].map(e=>e.id).join()].join(' | '));}
          return bad;}""",part)
        for k,(n,x) in ((k,tuple(v)+(None,)*(2-len(v))) for k,v in r.items()):
            if k not in bad:print('minute',part,k,n,x)
            bad[k]=bad.get(k,0)+n
        if errs:print('ERROR minute',part,errs[0]);bad['page error']=1;break
    print('FAIL' if bad else 'ok  ','soak',MIN,'minutes',bad);b.close();sys.exit(1 if bad else 0)
