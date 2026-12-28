// A challenge is a link: the seed of the course and every move of the run, packed after "#c=".
// The score is never taken from the link; the run is played again from its moves, so it cannot be made up.
import {Sim,COURSE} from './sim.js';
const ACT='LRUD',MAX=9000;
const b64=b=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
export const cleanName=n=>[...String(n||'').replace(/[\u0000-\u001f<>&"'`]/g,'').trim()].slice(0,12).join('');
export function pack({seed,log,name,fat=0}){
  const nm=new TextEncoder().encode(cleanName(name)),o=[COURSE,seed>>>24&255,seed>>>16&255,seed>>>8&255,seed&255,nm.length,fat&15,...nm];let at=0;
  for(const[n,a]of log){let d=n-at;at=n;const k=ACT.indexOf(a)<<6;if(d<62)o.push(k|d);else if(d<318)o.push(k|62,d-62);else{d=Math.min(65535,d);o.push(k|63,d>>8,d&255);}}
  return b64(o);}
export function unpack(s){
  if(typeof s!=='string'||!s||s.length>MAX)return null;
  try{const b=unb64(s),nl=b[5];if(b.length<7||nl>48||7+nl>b.length)return null;
    const seed=b[1]<<24|b[2]<<16|b[3]<<8|b[4],name=cleanName(new TextDecoder().decode(b.slice(7,7+nl)))||'Rakip',log=[];let at=0;
    for(let i=7+nl;i<b.length;){const k=b[i++],a=ACT[k>>6];let d=k&63;if(d===62)d=62+b[i++];else if(d===63){d=b[i]<<8|b[i+1];i+=2;}if(!Number.isFinite(d))return null;at+=d;log.push([at,a]);}
    return{course:b[0],same:b[0]===COURSE,seed,fat:b[6]&15,name,log};}catch{return null;}}
// A visit is a link too: whose Muffin, what he wears, how fat he is, what he brings. #v= he comes, #b= he is back home with something
export function packVisit(v){return b64(new TextEncoder().encode(JSON.stringify([1,v.id,cleanName(v.name),v.hat|0,Math.round((v.fat||0)*9),v.lv|0,v.gift|0])));}
export function unpackVisit(s){if(typeof s!=='string'||!s||s.length>400)return null;try{const a=JSON.parse(new TextDecoder().decode(unb64(s)));if(!Array.isArray(a)||a[0]!==1)return null;const n=(x,m)=>Math.max(0,Math.min(m,Number.isFinite(+x)?+x|0:0));
  return{id:String(a[1]).replace(/[^a-z0-9]/g,'').slice(0,10),name:cleanName(a[2])||'Bir dost',hat:n(a[3],40),fat:n(a[4],9)/9,lv:n(a[5],999),gift:n(a[6],99)};}catch{return null;}}
// a name with its ending, as the language wants it: Nil'in, Bora'nın, Ziya'dan
export function named(n,k){const l=[...n.toLocaleLowerCase('tr-TR')].filter(c=>/[a-zçğıöşü]/.test(c)),v=l.filter(c=>'aeıioöuü'.includes(c)).pop()||'i',end='aeıioöuü'.includes(l[l.length-1]),hard='fstkçşhp'.includes(l[l.length-1]),I={a:'ı',ı:'ı',e:'i',i:'i',o:'u',u:'u',ö:'ü',ü:'ü'}[v],A='aıou'.includes(v)?'a':'e';return n+"'"+(k==='gen'?(end?'n':'')+I+'n':(hard?'t':'d')+A+'n');}
// one ghost: the same rules fed with the recorded moves
export class Ghost{constructor(r){this.log=r.log;this.sim=new Sim(r.seed,{fat:r.fat||0});this.i=0;}
  tick(){const s=this.sim;if(s.mode!=='run')return;while(this.i<this.log.length&&this.log[this.i][0]<=s.n+1)s.input(this.log[this.i++][1]);s.tick();}}
export function replay(r,max=60*60*20){const g=new Ghost(r);let n=0;while(g.sim.mode==='run'&&n++<max){g.tick();if(g.i>=g.log.length&&n>g.log.length&&g.sim.n>(g.log.at(-1)?.[0]||0)+60*30)break;}return{score:Math.floor(g.sim.score),metres:Math.floor(g.sim.d),dead:g.sim.mode!=='run'};}
