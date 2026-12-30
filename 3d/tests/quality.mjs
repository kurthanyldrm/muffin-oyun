// node tests/quality.mjs : made-up phones, and what the picture size does on each of them
import {Quality} from '../src/quality.js';let bad=0;const ok=(n,c,x='')=>{console.log(c?'ok  ':'FAIL',n,x);if(!c)bad++;};
// cost: seconds per frame at a pixel ratio; frames land on the next tick of the screen; now and then one is late
const run=(q,cost,{secs=60,hz=60,late=.02,runs=6}={})=>{let changes=0,seed=1;const r=()=>(seed=seed*16807%2147483647)/2147483647;for(let k=0;k<runs;k++){for(let t=0;t<secs;){let c=cost(q.px,q.lite)*(.93+.1*r());if(r()<late)c+=.02*r()+.008;const dt=Math.max(1,Math.ceil(c*hz-1e-6))/hz;t+=dt;if(q.frame(dt))changes++;}if(q.rest())changes++;}return changes;};
const mk=o=>new Quality({start:1.64,max:2,...o});
{const q=mk();run(q,()=>.009,{late:.03});ok('his iPhone: always 60, a late frame here and there, gets sharper',q.px>=1.95&&!q.lite,q.px.toFixed(2));}
{const q=mk(),n=run(q,p=>.0065*p*p,{runs:20});ok('enough for the start but not for more: settles near what it can do',q.px>=1.35&&q.px<=1.75&&n<14,q.px.toFixed(2)+' after '+n+' changes');}
{const q=mk();run(q,()=>.009,{hz:30});ok('battery saver at 30: stays sharp',q.px>=1.6&&!q.lite,q.px.toFixed(2));}
{const q=mk();run(q,(p,l)=>.004+.019*p*p*(l?.6:1));ok('a weak phone gives up pixels',q.px<1.05,q.px.toFixed(2)+(q.lite?' lite':''));}
{const q=mk({ceil:1.4});run(q,()=>.009);ok('remembers what was too much',q.px<=1.4,q.px.toFixed(2));}
{const q=mk();for(let i=0;i<50;i++){q.frame(3);q.frame(NaN);q.frame(0);}ok('pauses do not count',q.px===1.64&&q.avg<.017);}
{let n=0;const q=new Quality({start:1.3,max:1.7}),c=(p,l)=>.004+.026*p*p*(l?.75:1);let s=0,first=99;for(let i=0;i<60*30;i++){const dt=Math.ceil(c(q.px,q.lite)*60-1e-6)/60;s+=dt;if(q.frame(dt))n++;if(first===99&&c(q.px,q.lite)<=1/60)first=s;}ok('gets there quickly on a slow phone',first<12,first.toFixed(1)+' s, '+n+' changes, px '+q.px.toFixed(2));}
{const q=new Quality({start:.9,max:1.4,lite:true});let s=1;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<60*40&&!q.half;i++)q.frame(r()<.45?1/30:1/60);ok('hopeless between 30 and 60: settles on an even 30',q.half,q.px.toFixed(2));ok('and stays there',!q.frame(1/30)&&!q.rest());}
{const q=new Quality({start:1.5,max:1.5});let s=1,t=0,when=0;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<60*20;i++){const dt=r()<(q.px>1.3?.22:.01)?1/30:1/60;t+=dt;if(q.frame(dt)&&!when)when=t;}ok('a stutter of one frame in five is noticed, though the average is fine',when>0&&when<8&&q.px<1.3,when.toFixed(1)+' s, px '+q.px.toFixed(2));}
// shadows go before sharpness does, and come back if they were not to blame
{const q=mk({start:2,extra:true});run(q,()=>.009);ok('a fast phone keeps its shadows',!q.plain&&q.px===2);}
{const q=mk({start:2,extra:true});run(q,()=>.013+(q.plain?0:.007));ok('shadows are left out first, the picture stays sharp',q.plain&&q.px===2,q.px.toFixed(2));}
{const q=mk({start:2,extra:true});run(q,p=>.0052*p*p);ok('if it is the pixels, the shadows come back',!q.plain&&q.px<1.8,q.px.toFixed(2));}
// a screen of 120
{const b=(q,cost,o)=>run(q,cost,{hz:120,late:.01,...o});
 {const q=mk({beat:1/120,min:1.2,start:1.5,max:1.8,lite:true});b(q,()=>.005);ok('120: a phone with room keeps it',!q.half&&q.px>=1.5,q.px.toFixed(2));}
 {const q=mk({beat:1/120,min:1.2,start:1.5,max:1.8,lite:true});b(q,p=>.0044*p*p);ok('120: a little less sharp, and it holds',!q.half&&q.px<1.45,q.px.toFixed(2));}
 {const q=mk({beat:1/120,min:1.2,start:1.5,max:1.8,lite:true});b(q,()=>.0125);ok('120: too much for it, back to 60',q.half);}
 {const q=mk({beat:1/120,min:1.2,start:1.5,max:1.8,lite:true});b(q,p=>.02*p);ok('120: far too much, back to 60',q.half);}}
process.exit(bad?1:0);
