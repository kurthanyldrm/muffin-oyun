// A person instead of a machine: sees a while ahead, needs time between two moves, and is not exact
import {Sim,rng} from '../src/sim.js';import {driver} from './bots.mjs';
export function human(seed,{lag=.2,jit=.05,miss=.01,look=.95,act=.29,greed=0,start=0,max=900}={}){
  const P=new Sim(seed,{start});if(start)P.d=start;const r=rng(seed*31+5),g=()=>{let s=0;for(let i=0;i<6;i++)s+=r();return(s-3)/.707;};let pend=[],last=-9;const real=P.input.bind(P);
  P.input=a=>{const t=Math.max(P.time,last+lag)+Math.abs(g())*jit;last=t;if(r()<miss)return;pend.push([t,a]);};const d=driver(P,{look,act,miss:0,greed});
  while(P.mode==='run'&&P.time<max){if(!pend.length)d();while(pend.length&&pend[0][0]<=P.time)real(pend.shift()[1]);P.tick();}return P;}
const q=(a,p)=>[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*p))];
export function table(N=80){for(const[k,o]of Object.entries({new:{lag:.34,jit:.10,miss:.05,act:.32},ok:{lag:.27,jit:.075,miss:.025},good:{lag:.22,jit:.055,miss:.012},him:{lag:.17,jit:.035,miss:.005},best:{lag:.12,jit:.02,miss:.002}})){const r=[];for(let s=1;s<=N;s++)r.push(human(s*131,o));const d=r.map(p=>p.d/10),t=r.map(p=>p.time);console.log(k.padEnd(5),'metres p25',q(d,.25).toFixed(0).padStart(4),'med',q(d,.5).toFixed(0).padStart(4),'p75',q(d,.75).toFixed(0).padStart(4),'p90',q(d,.9).toFixed(0).padStart(4),' seconds med',q(t,.5).toFixed(0).padStart(3),'p90',q(t,.9).toFixed(0));}}
if(process.argv[1].endsWith('people.mjs'))table(+process.argv[2]||80);
