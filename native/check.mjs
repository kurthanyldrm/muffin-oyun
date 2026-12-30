// node native/check.mjs OUT : plays hundreds of runs with the rules of the web game and writes down every tick; `check` in Rules replays them
import {writeFileSync} from 'node:fs';import {Sim,rng,makeSeg} from '../3d/src/sim.js';import {driver,BOTS} from '../3d/tests/bots.mjs';
const out=[],T={},f=new Float64Array(1),b=new Uint32Array(f.buffer);let ticks=0;
const names=['beginner','careful','greedy','daring','perfect'],nums=P=>[P.s,P.x,P.y,P.vy,P.speed,P.d,P.score,P.chain,P.gap,P.near,P.ph,P.lane,P.pillows,P.nears,P.bumps,P.slide,P.zoom,P.safe,P.robot,P.atk?P.atk.rel:-99,P.mode==='run'?1:0];
const mixIn=(h,v)=>{f[0]=v===0?0:v;for(const k of[b[0],b[1]]){h=Math.imul(h^k,0x01000193);h=(h^h>>>15)>>>0;}return h;};
for(let r=0;r<240;r++){const seed=r*7919+3,fat=r%4===3?r%16:0,single=r%3!==0,start=r%5===4?2600:0,events=[];const P=new Sim(seed,{single,fat,start,on:t=>events.push(t)});if(start)P.d=start;
  const own=rng(seed),bot=driver(P,{...BOTS[names[r%5]]}),wild=r%6===5;let h=2166136261,revived=0;const input=[],marks=[];const put=P.input.bind(P);P.input=a=>{if(P.mode==='run')input.push([P.n,a]);put(a);};
  for(let i=0;i<60*150;i++){if(P.mode==='dead'&&P.t>1){if(revived++>1)break;input.push([P.n,'V']);P.revive();}if(wild){if(own()<.07)P.input('LRUD'[own()*4|0]);}else bot();P.tick();ticks++;for(const v of nums(P))h=mixIn(h,v);if(P.n%60===0)marks.push([P.n,h,nums(P)]);}
  marks.push([P.n,h,nums(P)]);out.push({seed,fat,single,start,input,marks,events:events.length,last:events.slice(-3)});}
const segs=[];for(let i=0;i<400;i++){const g=makeSeg(i*31+1,i%23,i%3-1,i*17.5,i%2===0);let h=2166136261;for(const v of[g.cells,g.len,g.look,g.items.length,g.coins.length,g.blocks.length,...[...g.holes].sort((a,b)=>a-b),...g.items.flatMap(q=>[q.lane,q.s]),...g.coins.flatMap(q=>[q.s,q.x,q.y,q.line]),...g.blocks.flatMap(q=>[q.lane,q.a,q.b,q.style]),...g.slots.map(q=>q.s)])h=mixIn(h,v);segs.push(h);}
writeFileSync(process.argv[2],JSON.stringify({runs:out,segs}));console.log(out.length,'runs',ticks,'ticks');
