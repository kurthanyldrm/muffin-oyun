// Simulated players that drive the rules directly; no browser needed.
import {Sim,DT,HALF,LANE,rng,holeAt} from '../src/sim.js';
export const BOTS={beginner:{look:1.0,act:.3,miss:.16},careful:{look:1.1,act:.32,miss:.03},greedy:{look:.8,act:.31,miss:.03,greed:1},daring:{look:.5,act:.22,miss:.03,greed:1,dare:1},perfect:{look:1.1,act:.27,miss:0}};
export function driver(P,o,own=rng(P.seed*7+1)){let wait=0,atkSeen=null,atkMiss=false;const send=a=>P.input(a);return()=>{if(P.mode!=='run')return;const g=P.seg,v=P.speed,dd=P.s-(g.len+HALF);
    if(dd>-(HALF+v*.3)){if(!P.want&&!P.queue.length)send(g.dirs[0]);}
    else{const cost=l=>{let c=0,wall=0;for(const i of g.items){if(i.dead||i.power||i.past)continue;const d=i.s-P.s;if(d<-.9||d>v*(i.kind==='slipper'&&i.fly>0?1.8:o.look)||(!i.wide&&i.lane!==l))continue;if(!i.jump&&!i.slide)wall=Math.max(wall,100-d*2);else c+=i.kind==='slipper'?20:3;}
        for(const b of g.blocks){if(b.lane!==l||P.y>.95&&b.a<P.s+v*.5)continue;const d=b.a-P.s;if(b.b>P.s&&(b.ramp?d<-1.4&&l!==P.lane:d<v*o.look))wall=Math.max(wall,100-Math.max(0,d)*2);else if(b.ramp&&d>0&&d<v*o.look)c-=o.greed?8:2;}
        for(let k=0;k<v*Math.max(o.look,.55);k+=1.1){const h=x=>holeAt(g,P.s+k,x*LANE);if(h(l)){if(h(-1)&&h(0)&&h(1))c=Math.max(c,2);else wall=Math.max(wall,100-k*2);}}
        if(o.greed)for(const q of g.coins){const d=q.s-P.s;if(!q.dead&&d>0&&d<v*.7&&Math.round(q.x/LANE)===l)c-=(q.gold?3:1.2);}
        return c+wall+Math.abs(l-P.lane)*.5;};
      const c=[-1,0,1].map(l=>[cost(l),l]).sort((a,b)=>a[0]-b[0]);let best=c[0][1];if(Math.abs(best-P.lane)>1)best=0;
      const via=P.lane+Math.sign(best-P.lane),blocked=(P.y<.95&&g.blocks.some(b=>b.lane===via&&b.a-(b.ramp?1.4:0)<P.s+v*.2&&b.b>P.s-.3))||g.items.some(i=>!i.dead&&!i.power&&!i.wide&&i.lane===via&&i.s-P.s>-1.3&&i.s-P.s<v*.24); // do not step into something right beside
      if(best!==P.lane&&P.time>wait&&!blocked){if(own()<o.miss)wait=P.time+.35;else send(best<P.lane?'L':'R');}
      const a=P.atk;let hold=false;if(a){if(a!==atkSeen){atkSeen=a;atkMiss=own()<o.miss*2;}if(!atkMiss&&!a.hit&&a.warn<=0){const t=-a.rel/a.v;hold=t<.75;if(a.kind==='pin'&&t<.3&&!P.air)send('U');if(a.kind==='broom'&&t<.4&&P.slide<=.1&&!P.queue.length)send('D');}}
      for(const i of g.items){if(i.dead||i.power||i.done||i.past||i.fly>0)continue;const d=i.s-P.s;if(d<0||!(i.wide||i.lane===P.lane))continue;if((i.jump&&d<v*o.act&&!P.air)||(i.slide&&d<v*o.act+.9&&P.slide<=0)){i.done=1;if(own()<o.miss)continue;send(i.jump?'U':'D');}}
      if(!P.air&&!hold&&holeAt(g,P.s+v*.09+.3,P.lane*LANE))send('U');}};}
export function play(seed,o,{max=240,single=true,start=0,step}={}){
  const P=new Sim(seed,{single,start,on:o.on,fat:o.fat||0}),drive=driver(P,o);if(start)P.d=start;
  while(P.mode==='run'&&P.time<max){drive();P.tick();if(step)step(P);}
  return P;}
export const med=a=>[...a].sort((x,y)=>x-y)[a.length>>1];
// A solver: plays like the perfect bot, but whenever that would end in a hit it tries every other move from here.
const copySeg=(g,d=1)=>({...g,items:g.items.map(i=>({...i})),blocks:g.blocks.map(b=>({...b})),slots:g.slots.map(q=>({...q})),coins:[],lines:[],next:d?Object.fromEntries(Object.entries(g.next).map(([k,v])=>[k,copySeg(v,d-1)])):{}});
const copy=P=>{const q=Object.assign(Object.create(Object.getPrototypeOf(P)),P);q.on=null;q.log=[];q.queue=[];q.seg=copySeg(P.seg);q.atk=P.atk&&{...P.atk};return q;};
const MOVES=['','L','R','U','D'];
export function solve(seed,max=240,fat=0){const P=new Sim(seed,{fat}),o=BOTS.perfect;let plan=[],stuck=[];const D=driver(P,o);
  const trial=seq=>{const q=copy(P),d=driver(q,o),b=q.bumps;for(let i=0;i<78;i++){const m=seq[i];if(m===undefined)d();else if(m)q.input(m);q.tick();if(q.bumps>b||q.mode!=='run')return i;}return 999;};
  while(P.mode==='run'&&P.time<max){
    if(!plan.length&&P.n%6===0&&trial([])<999){let best=null,far=0;
      search:for(const a of MOVES)for(const w of[0,6,12,20])for(const b of MOVES){const seq=[a,...Array(w+3).fill(''),b,...Array(4).fill('')];const r=trial(seq);if(r>far){far=r;best=seq;}if(r===999)break search;}
      if(best)plan=best;}
    const b=P.bumps;if(plan.length){const m=plan.shift();if(m)P.input(m);}else D();P.tick();if(P.bumps>b)stuck.push(`${P.seed}@${P.d|0} ${P.why||''}`);}
  return{P,stuck};}
