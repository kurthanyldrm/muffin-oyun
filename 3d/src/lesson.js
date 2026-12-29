// The very first run teaches the four swipes. The corridor is always the same: something to go round, a rolled rug, a washing line, a
// corner. In front of each the time slows down and then stands still until the right swipe comes, so nothing can go wrong. No drawing here.
import {LANE,HALF,mix} from './sim.js';
const SLOW=6,EARLY=2.6; // metres of slow motion before it stops; how much before the stop a swipe is good enough
export function lessonSeg(seed){
  const cells=54,len=cells*LANE,dir=mix(seed,99)&1?'R':'L',g={i:0,h:0,start:0,cells,len,holes:new Set(),items:[],blocks:[],coins:[],lines:[],slots:[],next:{},look:mix(seed,7777),dirs:[dir]};
  const put=pts=>{const id=g.lines.length;g.lines.push({n:pts.length,got:0,risk:false});for(const[s,l,y]of pts)g.coins.push({s,x:l*LANE,y:.62+(y||0),gold:false,line:id});};
  g.items.push({kind:'basket',lane:0,s:31},{kind:'log',lane:0,s:57,jump:1,wide:1},{kind:'line',lane:0,s:83,slide:1,wide:1});
  put([8,9.5,11,12.5,14,15.5].map(s=>[s,0]));for(const l of[-1,1]){put([36,37.5,39,40.5,42].map(s=>[s,l]));put([-4.5,-3,-1.500,0,1.500,3,4.5].map(d=>[57+d,l,1.7*(1-d*d/20.25)]));put([88,89.5,91,92.5,94].map(s=>[s,l]));}
  return g;}
export class Lesson{
  constructor(P){this.P=P;const d=P.seg.dirs[0];this.k=0;this.early='';this.gates=[{s:31,ways:['L','R'],lead:8,what:'side'},{s:57,ways:['U'],lead:5.5,what:'up'},{s:83,ways:['D'],lead:4.6,what:'down'},{s:P.seg.len+HALF,ways:[d],lead:HALF+6.5,what:'corner'}];this.first=P.seg;}
  get gate(){return this.gates[this.k];}
  get over(){return!this.gate;}
  // how far it is to the point where time stands still
  get far(){return this.gate.s-this.P.s-this.gate.lead;}
  // is there something to be shown
  get asks(){return!this.over&&!this.gate.ok&&this.far<=SLOW;}
  // how fast time goes: 1, slow, or not at all
  get pace(){if(this.over||this.gate.ok)return 1;const f=this.far;return f>SLOW?1:f>.02?.32:0;}
  // before every tick: a swipe that came a little early, and what lies behind
  tick(){const P=this.P,g=this.gate;if(!g)return'';if(this.early&&this.far<=EARLY){const a=this.early;this.early='';this.take(a);}
    if(P.seg!==this.first||P.s>g.s+1){this.k++;this.early='';return g.ok?'next':'passed';}
    if(g.what==='side'&&!g.ok&&P.lane!==0&&this.far<=SLOW){g.ok=1;return'did';}return'';}
  take(a){this.gate.ok=1;this.P.input(a);}
  // a swipe: 'did' it was the right one, 'no' the wrong one, 'free' nothing was asked
  input(a){const P=this.P,g=this.gate;if(!g){P.input(a);return'free';}
    if(g.what==='side'&&P.lane!==0&&!g.ok&&this.asks)g.ok=1; // he stands beside it already
    if(this.asks){if(!g.ways.includes(a))return'no';if(this.far>EARLY&&g.what!=='side'&&g.what!=='corner')this.early=a;else this.take(a);return'did';}
    // between two of them he may do as he likes, as long as he is back on his feet in time
    const room=g.s-P.s,wall=(a==='L'||a==='R')&&P.lane===(a==='L'?-1:1)&&!(g.what==='corner'&&a===g.ways[0]&&g.s-P.s<HALF+P.speed*1.4);if(wall||(a==='U'||a==='D')&&(g.ok||room<g.lead+14))return'free';
    if((a==='L'||a==='R')&&g.what==='side'&&g.ok&&P.s<g.s+1&&P.lane+(a==='L'?-1:1)===0)return'free'; // not back into what he has just gone round
    P.input(a);return'free';}
}
