// node tests/race.mjs : links carry a run exactly, and broken links do no harm
import {pack,unpack,replay} from '../src/race.js';import {play,BOTS,med} from './bots.mjs';
let bad=0;const ok=(n,c,x='')=>{if(!c)bad++;console.log((c?'ok   ':'FAIL ')+n,x);};
let same=0,len=[],N=100,long=0,most=0;for(let s=1;s<=N;s++){const P=play(s*7919,Object.values(BOTS)[s%5],{max:600}),l=pack({seed:P.seed,log:P.log,name:'Çiğdem 🐈'}),r=unpack(l),q=replay(r);if(P.mode==='run')long++;else if(q.score===Math.floor(P.score)&&q.metres===Math.floor(P.d)&&r.name==='Çiğdem 🐈')same++;len.push(l.length/P.time*60);if(P.mode!=='run'&&P.time<130)most=Math.max(most,l.length);}
ok('replayed link gives the same score',same+long===N,`${same}/${N-long}`);ok('length per minute of play',med(len)<400,Math.round(med(len))+' characters, longest under 2 min '+most);
const L=pack({seed:5,log:[[10,'L'],[900,'U'],[70000,'D']],name:'<b>x</b>'}),r=unpack(L);ok('long pauses and odd names',r.log[1][0]===900&&!/[<>]/.test(r.name),JSON.stringify(r));
let threw=0;for(let i=0;i<3000;i++){const s=Array.from({length:Math.random()*60|0},()=>'ABCabc123-_'[Math.random()*11|0]).join('');try{const q=unpack(s);if(q&&q.same)replay(q,600);}catch{threw++;}}ok('garbage links never throw',!threw,threw+'');
process.exit(bad?1:0);
