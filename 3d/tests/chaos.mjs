// node tests/chaos.mjs [runs] : a clumsy player who swipes at random, misses corners and revives.
// Muffin must always be somewhere that makes sense.
import {Sim,rng,holeAt,HALF,LANE,blockAt,topAt} from '../src/sim.js';import {driver,BOTS} from './bots.mjs';
const N=+process.argv[2]||400,bad={},ex={};const note=(k,P,x='')=>{bad[k]=(bad[k]||0)+1;(ex[k]??=[]).length<3&&ex[k].push(`seed ${P.seed} n ${P.n} s ${P.s.toFixed(1)}/${P.seg.len.toFixed(1)} x ${P.x.toFixed(1)} y ${P.y.toFixed(1)} ${x}`);};
const deaths={};
for(let seed=1;seed<=N;seed++){const r=rng(seed*31),P=new Sim(seed),D=driver(P,seed%3?BOTS.beginner:BOTS.careful);let wildEnd=-9,wasWild=false,revives=0,t=0;
  while(t++<60*150){
    if(P.mode==='run'){const g=P.seg,corner=P.s>g.len-14;
      if(r()<.012)P.input('LRUD'[r()*4|0]);if(!(corner&&seed%2&&r()<.99))D();}
    const before=P.mode;P.tick();const g=P.seg,wild=P.zoom>0||P.safe>0;if(wasWild&&!wild)wildEnd=t;wasWild=wild;
    if(![P.s,P.x,P.y,P.d,P.score,P.speed].every(Number.isFinite))note('not a number',P);
    if(P.mode==='run'){if(Math.abs(P.x)>HALF+.4)note('outside the walls',P);if(P.s>g.len+2*HALF+1.1)note('through the end wall',P);if(topAt(blockAt(g,P.s,P.x),P.s)>P.y+.5)note('inside the furniture',P);if(P.y<-.05&&!holeAt(g,P.s,P.x)&&!holeAt(g,P.s-.4,P.x))note('sinking into solid floor',P);}
    if(before==='run'&&P.mode==='dead'){const k=P.dead+'/'+P.why;deaths[k]=(deaths[k]||0)+1;if(P.dead==='fall'&&t-wildEnd<32)note('dropped right after protection ended',P);}
    if(P.mode==='dead'){if(P.dead==='fall'&&P.why==='hole'&&P.t>.3&&!holeAt(g,P.s,P.x))note('falling under the floor, out of sight',P);if(P.s>g.len+2*HALF+1.1)note('dead behind the wall',P);
      if(P.t>1.3){if(revives++>3)break;P.revive();if(Math.abs(P.x)>HALF+.4||P.s>P.seg.len+HALF)note('revived outside the map',P);}}}}
console.log('deaths',deaths);console.log(Object.keys(bad).length?bad:'nothing odd',ex);process.exit(Object.keys(bad).length?1:0);
