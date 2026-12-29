// What the telephone may say while the game is shut (only the app can do that: see app/native.js). Nothing happens to Muffin's
// needs while nobody is there except what pet.js says, so the whole of it is known beforehand: his life is played forward and
// the moments that matter are written down. One message a day (two on the day he leaves), none at night.
import {Pet} from './pet.js';
const H=36e5,STEP=H/4,FROM=9.5,TILL=22,APART=16*H;
const hour=t=>{const d=new Date(t);return d.getHours()+d.getMinutes()/60;},at=(t,h,day=0)=>{const d=new Date(t);d.setDate(d.getDate()+day);d.setHours(Math.floor(h),Math.round(h%1*60),0,0);return d.getTime();};
// the next decent hour; if that is too late (he leaves at `end`), the last one before the night
const decent=(t,now,end)=>{const h=hour(t);if(h>=FROM&&h<TILL)return t;const next=h<FROM?at(t,FROM):at(t,FROM,1);if(next<end-H)return next;const eve=h<FROM?at(t,TILL-.5,-1):at(t,TILL-.5);return eve>now?eve:next<end?next:0;};
const TEXT={
  food:()=>['Muffin acıktı','Boş mama kabının başında oturuyor.'],
  sulk:()=>['Muffin küstü','1 gündür mama yok. Bir kap mama gönlünü alır.'],
  sad:()=>['Muffin mutsuz','Biraz sev, biraz oyna.'],
  sand:()=>['Kum kabı çok doldu','Temizlenmezse Muffin hastalanacak.'],
  ill:()=>['Muffin hastalandı','Karnı ağrıyor. Kutusuna koyup veterinere götürmen lazım.'],
  pack:h=>['Muffin valizini topladı',`${h} saat içinde mama vermezsen evden kaçacak.`],
  packsad:h=>['Muffin valizini topladı',`${h} saat içinde gönlünü almazsan evden kaçacak.`],
  last:h=>['Muffin kapıda',`Son ${h} saat. Sonra her şeyi bırakıp gidiyor.`]};
const RANK={food:0,sad:0,sand:0,sulk:1,ill:1,pack:2,packsad:2,last:3};
// p: the state of the pet as it is saved. Gives [{at, kind, title, body}], the earliest first
export function reminders(p,now=Date.now()){
  if(p.gone)return[];let t=now;const pet=new Pet({pet:JSON.parse(JSON.stringify(p))},()=>{},undefined,()=>t),seen=[],s0=pet.stage;let hungry=pet.p.food<35,risky=pet.risky,ill=!!pet.p.ill,stage=s0,end=0;
  if(hungry&&!stage)seen.push(['food',now+4*H]); // he was hungry already when the game was shut
  while(t<now+100*H&&!end){t+=STEP;pet.tick();if(pet.p.gone||pet.stage===3){end=t;break;}
    if(!hungry&&pet.p.food<35){hungry=true;if(!pet.stage)seen.push(['food',t]);}
    if(!risky&&!ill&&pet.risky){risky=true;seen.push(['sand',t]);}if(!ill&&pet.p.ill){ill=true;seen.push(['ill',t]);}
    if(pet.stage>stage){stage=pet.stage;seen.push([stage===2?pet.why==='sad'?'packsad':'pack':pet.why==='sad'?'sad':'sulk',t]);}}
  if(p.ill)seen.push(['ill',now+20*H]); // he was ill already
  if(!end)end=now+1e4*H;else{if(s0===2)seen.push(['pack',now+4*H]);seen.push(['last',end-6*H]);}
  const l=[];for(const[kind,when]of seen){const a=decent(Math.max(when,now+H),now,end);if(!a||a<=now||a>=end)continue;l.push({at:a,kind});}
  l.sort((a,b)=>a.at-b.at||RANK[a.kind]-RANK[b.kind]);const out=[];
  for(const q of l){const b=out[out.length-1];if(b&&q.at-b.at<APART){// the last word may come on the same day as the one before: everything is at stake
    if(RANK[q.kind]===3&&RANK[b.kind]===2&&q.at-b.at>=4*H)out.push(q);else if(RANK[q.kind]>RANK[b.kind])out[out.length-1]=q;continue;}out.push(q);}
  return out.map(q=>{const[title,body]=TEXT[q.kind](Math.max(1,Math.round((end-q.at)/H)));return{...q,title,body};});}
