// node tests/rules.mjs : acceptance checks of PLAN.md for the rules
import {Sim,COURSE,daySeed,ruleOf} from '../src/sim.js';import {play,solve,BOTS,med} from './bots.mjs';
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n,x);};
const N=+process.argv[2]||100,key=P=>[P.d,P.score,P.pillows,P.n,P.chain,P.x,P.dead].join('|');
// replay: same seed and inputs give the same run, bit for bit
let same=0;for(let s=1;s<=N;s++){const a=play(s,BOTS.daring,{max:90}),b=new Sim(s);let i=0;while(b.n<a.n){while(i<a.log.length&&a.log[i][0]===b.n+1)b.input(a.log[i++][1]);b.tick();}if(key(a)===key(b))same++;}
ok('replay is exact',same===N,`${same}/${N}`);
const out={};for(const[n,o]of Object.entries(BOTS)){const r=[];for(let s=1;s<=N;s++)r.push(play(s,o));const m=f=>+med(r.map(f)).toFixed(1);out[n]={sec:m(p=>p.time),m:m(p=>p.d),score:m(p=>p.score),near:m(p=>p.nears/p.time*60),lines:m(p=>p.lineCount/p.time*60),evade:m(p=>p.evades/p.time*60),bumps:m(p=>p.bumps),pillows:m(p=>p.pillows/p.time*60),max:m(p=>p.maxMult)};}
console.table(out);{const M=Math.ceil(N/4),bad=[];for(let s=1;s<=M;s++)bad.push(...solve(s).stuck);ok(`solver gets through ${M} runs of 4 minutes untouched`,!bad.length,bad.join(', '));}
// compared over the same first 40 seconds, among runs that last that long
const first=n=>{const a=[];for(let s=1;s<=N*2;s++){const P=play(s,{...BOTS[n],miss:0},{max:40});if(P.mode==='run')a.push(P.score);}return med(a);},R40={};for(const n of['careful','greedy','daring'])R40[n]=first(n);const rate=n=>R40[n];ok('daring earns 1.4x careful in 40 s',rate('daring')/rate('careful')>=1.4,(rate('daring')/rate('careful')).toFixed(2));
ok('collecting alone stays under 85%',rate('greedy')/rate('daring')<=.85,(rate('greedy')/rate('daring')).toFixed(2));
{const stuck=[],r=[];for(let d=20815;d<20822;d++){const q=solve(daySeed(d),150);stuck.push(...q.stuck.map(x=>ruleOf(daySeed(d))+' '+x));r.push(ruleOf(daySeed(d))+' '+(q.P.d|0));}ok('every rule of the day can be played',!stuck.length,stuck.length?stuck.join(', '):r.join(', '));}
{const M=Math.ceil(N/5),bad=[];let d=0;for(let s=101;s<=100+M;s++){const q=solve(s,240,15);bad.push(...q.stuck);d+=q.P.d;}const late=f=>{const r=[];for(let s=1;s<=40;s++)r.push(play(s*7,{look:.52,act:.21,miss:.02,fat:f},{max:300}).time);return med(r);},T=[0,6,9,12,15].map(late),v=f=>play(3,{...BOTS.perfect,fat:f},{max:12}).d;ok('the fattest cat can still get through',!bad.length,`${bad.length} ${bad.slice(0,6).join(', ')}`);ok('she runs as fast as a trim one',Math.abs(v(15)-v(0))<v(0)*.03,v(15).toFixed(1)+' / '+v(0).toFixed(1));ok('the heavier, the shorter the run',T[4]<T[0]*.4&&T[3]<T[0]*.6&&T[4]<=T[2],T.map(x=>x|0).join(' > ')+' s');}
// something to do all the time: actions per minute and empty stretches
{const w=[[0,30],[30,90],[90,240]].map(x=>({w:x,t:0,a:0,idle:0,big:0}));for(let s=1;s<=N;s++){let n=0,last=0;play(s,{...BOTS.perfect,greed:1},{step:P=>{const q=w.find(q=>P.time>=q.w[0]&&P.time<q.w[1]);if(!q)return;q.t+=1/60;if(P.log.length>n){n=P.log.length;q.a++;q.big=Math.max(q.big,P.time-last);last=P.time;}else if(P.time-last>1.5)q.idle+=1/60;}});}
 const r=w.map(q=>({window:q.w.join('-'),actionsPerMin:Math.round(q.a/q.t*60),idlePct:Math.round(q.idle/q.t*100),longestEmpty:+q.big.toFixed(1)}));console.table(r);ok('busy from the start',r.every(q=>q.actionsPerMin>=60&&q.idlePct<=12),'');}
process.exit(bad?1:0);
