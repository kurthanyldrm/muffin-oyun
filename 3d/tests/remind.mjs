// node tests/remind.mjs : what the telephone says while nobody plays. Whatever the hour and the state he is left in: at decent hours,
// not twice a day, true, and always in time before he leaves
import {reminders} from '../src/remind.js';import {Pet} from '../src/pet.js';let bad=0;const ok=(n,c,x='')=>{console.log(c?'ok  ':'FAIL',n,x);if(!c)bad++;};
const H=36e5,T0=new Date(2026,11,28,0,7).getTime(),mk=(t,o)=>new Pet({pet:{t,fed:t,food:80,nap:80,clean:80,fun:80,hap:80,...o}},()=>{},undefined,()=>t).p,show=(l,t)=>l.map(q=>`+${((q.at-t)/H).toFixed(0)}h ${new Date(q.at).toTimeString().slice(0,5)} ${q.kind}: ${q.title}. ${q.body}`).join(' | ');
{const t=T0+18*H,l=reminders(mk(t),t);console.log(show(l,t));ok('left well at six in the evening: three or four messages in three days',l.length>=3&&l.length<=4,l.length);ok('the last one says how long there is',/\d+ saat/.test(l.at(-1).body)&&l.at(-1).kind==='last');}
let n=0,night=0,close=0,late=0,none=0,wrong=0,most=0;
for(let h=0;h<24;h+=.75)for(const food of[8,30,50,90])for(const hap of[5,25,45,80,100])for(const ago of[0,10,23,40,60]){const t=T0+h*H,p=mk(t,{food,hap,fed:t-ago*H});if(p.gone)continue;n++;const l=reminders(p,t);let u=t;const q=new Pet({pet:JSON.parse(JSON.stringify(p))},()=>{},undefined,()=>u);let end=0;while(!end&&u<t+100*H){u+=H/4;q.tick();if(q.p.gone)end=u;}
  most=Math.max(most,l.length);l.forEach((m,i)=>{const o=new Date(m.at).getHours()+new Date(m.at).getMinutes()/60;if(o<9.4||o>22)night++;if(i&&m.at-l[i-1].at<16*H&&m.kind!=='last')close++;if(m.at>=end||m.at<=t)late++;const s=/(\d+) saat i|Son (\d+)/.exec(m.body);if(s&&Math.abs(+(s[1]||s[2])-(end-m.at)/H)>1.01)wrong++;});
  if(end-t>14*H&&!l.some(m=>m.kind==='last'||m.kind.startsWith('pack')))none++;}
ok('never at night',night===0,night);ok('not twice a day, but for the very last',close===0,close);ok('never after he has gone',late===0,late);ok('the hours are true',wrong===0,wrong);ok('he never leaves without a word',none===0,`${none} of ${n}`);ok('five at most',most<=5,most);
{const t=T0+12*H;ok('gone: nothing more',reminders({...mk(t),gone:true},t).length===0);const p=mk(t),a=JSON.stringify(p);reminders(p,t);ok('looking ahead changes nothing',a===JSON.stringify(p));const s=performance.now();for(let i=0;i<20;i++)reminders(p,t);ok('quick enough',(performance.now()-s)/20<8,((performance.now()-s)/20).toFixed(1)+' ms');}
process.exit(bad?1:0);
