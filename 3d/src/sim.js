// The rules of the game, with no drawing, sound or clock in here. One tick is always 1/60 s and
// every random choice comes from the seed, so a seed plus the list of inputs replays a run exactly
// on any device. Only + - * / are used while running: sin/exp may differ in the last bit per browser.
export const LANE=2.2,ROAD=6.6,HALF=3.3,DT=1/60,COURSE=19; // bump COURSE whenever the generator or rules change
export const JUMP=11.2,GRAV=31,STEPS=[0,3,8,15,24],HOLD=5,CLOSE_SIDE=.45,CLOSE=.28,ZOOM_NEED=110,TOP=1.35,RAMP=2.8,CHASE=4,CUT=1.9,REVIVE=250;
const clamp=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const mix=(a,b)=>{let h=Math.imul(a^b+0x9E3779B9+(a<<6)+(a>>>2),0x85EBCA6B);h=Math.imul(h^h>>>13,0xC2B2AE35);return(h^h>>>16)|0;};
const k=rate=>Math.round((1-Math.exp(-rate/60))*1e9)/1e9; // smoothing factor per tick, rounded so all engines agree
const K={slow:k(3),fast:k(5),near:k(3.2),far:k(1.1),pull1:k(14),pull2:k(6),dead:k(6),dgap:k(4)};
const fall=x=>{let e=1-x/1024;for(let i=0;i<10;i++)e*=e;return e;}; // e^-x
// It never stops getting harder: a quick rise for the first minute, then on and on, slowly, until nobody can keep up
export const speedAt=d=>16+12.6*(1-fall(d/800))+clamp((d-600)/700,0,14);
// 0 up to 150 m on the display, 1 at 580 m: how far the second half of the climb has got
export const steep=d=>clamp((d-1500)/4300,0,1);
export const level=c=>{let l=1;while(l<5&&c>=STEPS[l])l++;return l;};
// every third corridor past 200 m is a room with its own rule: kitchen = lots of worktops, bathroom = slippery,
// dark = no lamps and nerve pays more, nursery = everything moves, roof = out in the snow, from house to house
export const ROOMS=['kitchen','bath','dark','kids','roof'];
const SKIN={kitchen:{big:['pot','kettle'],low:'pan'},bath:{big:['duck','soap'],low:'sponge'},kids:{big:['teddy','bricks'],low:'car'},roof:{big:['snowman','chimney'],low:'gift'}};
// The corridor of the day is just a seed that says so; its weekday decides the rule. Day 0 was a Thursday.
export const RULES=['dark','kids','roof','fast','kitchen','bath','tour'],daySeed=d=>0x0D000000|d,isDay=s=>s>>>24===0x0D,ruleOf=s=>isDay(s)?RULES[(s&0xFFFFFF)%7]:'';
export const WEAPONS=[['slipper',80],['pin',600],['broom',1200]];

// ---- course: one stretch of corridor as plain data
export function makeSeg(seed,i,h,start,single){
  const rule=ruleOf(seed),from=start;if(rule==='fast')start+=900;
  const r=rng(mix(seed,i)),rnd=(a,b)=>a+r()*(b-a),pick=a=>a[r()*a.length|0];
  const cells=Math.round((i===0?74:start<900?rnd(60,88):rnd(74,110)*Math.max(1,speedAt(start)/29))/LANE),len=cells*LANE;
  const both=r()<.35,side=r()<.5?'L':'R',g={i,h,start:from,cells,len,holes:new Set(),items:[],blocks:[],coins:[],lines:[],slots:[],next:{},look:mix(seed,i+7777)};
  if(rule&&rule!=='fast'){if(i>0)g.room=rule==='tour'?ROOMS[(seed+i)%5]:rule;}else if(from>200&&i%3===0){const q=[...ROOMS],o=rng(mix(seed,4242));for(let a=3;a>0;a--){const b=o()*(a+1)|0;[q[a],q[b]]=[q[b],q[a]];}g.room=q[((i/3|0)+3)%5];}
  const skin=SKIN[g.room]||{big:['cucumber','cactus'],low:'books'};
  g.dirs=h===0?(both&&!single?['L','R']:[side]):[h>0?'R':'L'];
  const add=(kind,lane,s,o={})=>{const t={kind,lane,s,...o};g.items.push(t);return t;},big=(l,s)=>add(pick(skin.big),l,s),low=(l,s)=>add(skin.low,l,s,{jump:1});
  // furniture Muffin can run on top of: from a to b in one lane, with or without a cushion ramp in front
  const sofa=(lane,a,n,ramp)=>{const b={lane,a,b:a+n*2,ramp:!!ramp,style:g.room==='kitchen'?2:g.room==='bath'?3:g.room==='kids'?4:g.room==='roof'?5:r()*2|0};g.blocks.push(b);return b;};
  // a line is one set of pillows; taking all of it counts for the chain
  const put=(pts,o={})=>{if(!pts.length)return;const id=g.lines.length;g.lines.push({n:pts.length,got:0,risk:!!o.risk});pts.forEach((p,j)=>g.coins.push({s:p[0],x:p[1]*LANE,y:.62+(p[2]||0),gold:!!o.gold&&j===pts.length-1,line:id}));};
  const line=(lane,s,n,o={})=>put(Array.from({length:n},(_,j)=>{const t=n>1?j/(n-1):0;return[s+j*1.5,lane,(o.arc||0)*4*t*(1-t)+(o.up||0)];}),o);
  const v=speedAt(start),hard=clamp(start/1700,0,1),tough=steep(start),beat=v*(lerp(1.0,.70,hard)-.28*tough);
  // pillows run straight at the obstacle in lane a and only swerve to lane b at the last moment
  const dare=(a,b,s)=>{const p=[],turn=s-v*.33;for(let q=turn-4.5;q<=turn;q+=1.5)p.push([q,a]);for(let q=s-v*.08;q<s+4.6;q+=1.5)p.push([q,b]);put(p,{gold:1,risk:1});};
  let s=from<20?17:Math.max(10,v*1.02),last='',row=0,done=2,pf=0;
  const visit=start+len>90&&r()<lerp(.65,.9,hard)?1+(r()*2|0):-1,again=visit>0&&r()<tough*1.4?visit+2:-1,turnEnd=len-v*.92; // which row of this corridor is hers; past turnEnd a sideways swipe means the corner
  while(s<len-v*.42){
    const at=start+s,risky=at>250&&r()<.45,late=s>turnEnd;
    const n=late?-9:row++;
    if((n===visit||n===again)&&at>80&&s+v*1.35<turnEnd+v*.4){ // room for one of her attacks
      const w=WEAPONS.filter(x=>at>x[1]).map(x=>x[0]),kind=pick(w),duo=at>1700&&kind!=='slipper'&&s+v*2.6<turnEnd+v*.4&&r()<lerp(.45,.85,tough);
      g.slots.push({s:Math.max(0,s-v*.75),kind});if(duo)g.slots.push({s:s+v*.5,kind:kind==='pin'?'broom':'pin'});
      line(pick([-1,0,1]),s-v*.1,5);s+=v*(duo?2.6:1.35);done=s-2;last='slot';continue;}
    const pool=late?['low','high']:['low','high','two','one','ride'];
    if(!late){if(at>130)pool.push('mix','mini','ride','zig');if(at>150&&s>v*1.35)pool.push('gap','gap');if(at>220)pool.push('alley','hop','two','zig');if(at>300&&s>v*1.35)pool.push('ledge');if(at>450)pool.push('slalom','minis','combo','hop','alley');}
    if(!late&&g.room==='kitchen')pool.push('ride','alley','hop','hop','ride');if(!late&&g.room==='kids')pool.push('mini','minis','mini','minis','zig');if(!late&&g.room==='roof'){pool.push('hop','ride');if(s>v*1.35)pool.push('gap','gap','gap','ledge');}if(!late&&g.room==='dark')pool.push('two','zig','slalom');
    let t=pick(pool);if(t===last)t=pick(pool);if(t===last)t=pick(pool);
    const f=pick([-1,0,1].filter(l=>l!==pf)),others=[-1,0,1].filter(l=>l!==f),beside=f===0?pick([-1,1]):0;let e=s; // f: the lane that works, e: where the piece ends
    const room=turnEnd+v*.35-s;if((t==='ride'&&room<8)||(t==='alley'&&room<10)||(t==='hop'&&room<18)||(t==='slalom'&&room<v*1.3)||(t==='zig'&&room<v*.7)||(t==='combo'&&room<v*.8)||(t==='ledge'&&room<12))t=pick(['low','high','two','one']);
    last=t;
    if(s-done>7&&t!=='gap'&&r()<.75)line(f,done+1.5,Math.min(8,Math.floor((s-done-5.5)/1.5))); // pillows lead from one piece to the next
    if(t==='low'){add('log',0,s,{jump:1,wide:1});line(f,s-4.5,7,{arc:1.7});}
    else if(t==='high'){add('line',0,s,{slide:1,wide:1});line(f,s-3,5);}
    else if(t==='two'){others.forEach(l=>big(l,s));if(risky)dare(beside,f,s);else line(f,s-3,5);}
    else if(t==='one'){big(f,s);const o=pick(others);if(risky)dare(f,beside,s);else line(o,s-3,5);low(others.find(l=>l!==o),s);}
    else if(t==='mix'){big(others[0],s);low(others[1],s);low(f,s);line(f,s-4.5,7,{arc:1.7,gold:1});}
    else if(t==='zig'){const f2=f===0?pick([-1,1]):0;others.forEach(l=>big(l,s));e=s+v*(lerp(.68,.58,hard)-.12*tough);[-1,0,1].filter(l=>l!==f2).forEach(l=>big(l,e));line(f,s-2.5,3);line(f2,e-2.5,4,{gold:risky});}
    else if(t==='gap'){const c=Math.round(s/LANE),n=at>280&&r()<.45?2:1;for(let i=0;i<n;i++)for(let j=0;j<3;j++)g.holes.add((c+i)*3+j);line(f,(c+n/2)*LANE-4.5,7,{arc:1.9});e=(c+n)*LANE;}
    else if(t==='ledge'){const c=Math.round(s/LANE),n=3+(r()*3|0);for(let i=0;i<n;i++)others.forEach(l=>g.holes.add((c+i)*3+l+1));line(f,c*LANE,Math.floor(n*LANE/1.5),{gold:1,risk:1});e=(c+n)*LANE;}
    else if(t==='mini'){add('mini',f,s,{jump:1,move:1,s0:s});low(pick(others),s);line(pick(others),s-4,5);}
    else if(t==='minis'){others.forEach(l=>add('mini',l,s,{jump:1,move:1,s0:s}));line(f,s-4,6);}
    else if(t==='combo'){add('log',0,s,{jump:1,wide:1});line(f,s-4.5,7,{arc:1.7});e=s+v*(.82-.14*tough);add('line',0,e,{slide:1,wide:1});line(f,e-2,4,{gold:1});}
    else if(t==='ride'){ // up the ramp, along the top, off the end; the floor beside it is busy
      const n=Math.min(8,Math.max(4,Math.min(4+(r()*4|0),Math.floor(room/2)))),b=sofa(f,s,n,1);put([[s-2.2,f,.35],[s-1,f,.95]]);line(f,s+.6,Math.floor((n*2-1)/1.5),{up:TOP,gold:1});
      if(f===0)others.forEach((l,k)=>low(l,s+n*(k?1.5:.7)));else{big(0,s+n*.5);if(n>4)big(-f,s+n*1.6);else low(-f,s+n*.6);}e=b.b;}
    else if(t==='alley'){ // two walls of furniture with something to clear in between
      const n=Math.min(7,Math.max(4,Math.floor(room/2))),up=r()<.55?pick([-1,1]):0;for(const l of[-1,1])sofa(l,s,n,l===up);if(up)line(up,s+.6,Math.floor((n*2-1)/1.5),{up:TOP,gold:1,risk:1});low(0,s+n*1.05);line(0,s+n*1.05-4.5,7,{arc:1.7});e=s+n*2;}
    else if(t==='hop'){ // from one piece of furniture straight across to the next
      const f2=f===0?pick([-1,1]):0,third=[-1,0,1].find(l=>l!==f&&l!==f2);sofa(f,s,5,1);const b=sofa(f2,s+6.5,5,0);put([[s-2.2,f,.35],[s-1,f,.95],[s+1,f,TOP],[s+2.6,f,TOP],[s+4.2,f,TOP],[s+5.8,f,TOP],[s+8,f2,TOP],[s+9.6,f2,TOP],[s+11.2,f2,TOP],[s+12.8,f2,TOP],[s+14.4,f2,TOP]],{gold:1,risk:1});low(third,s+8);e=b.b;}
    else if(t==='slalom'){ // one side lane stays clear for the careful; the gold snakes through the other two
      const safe=pick([-1,1]),step=v*(.64-.14*tough),p=[];for(let j=0;j<3;j++){const bad=j%2?-safe:0,ok=j%2?0:-safe;big(bad,s+j*step);for(const q of[-3,-1.5,0,1.5])p.push([s+j*step+q,ok]);}put(p,{gold:1,risk:1});e=s+step*2;}
    if(late)break;done=e+2;pf=t==='zig'||t==='hop'?-9:t==='slalom'?-9:f;
    if(r()<.1&&at>100&&e+beat*.5<turnEnd)add(pick(['magnet','shield','double','paws','robot','robot']),f,e+beat*.5,{power:1});
    s=e+beat*rnd(1,1.12);
  }
  g.coins=g.coins.filter(c=>{const ok=c.s<=len+HALF-1;if(!ok)g.lines[c.line].n--;return ok;});
  return g;
}
// one stride of a gallop, in metres. A cat goes faster by reaching further, hardly by moving her legs faster: from three and a half
// strides a second to a good four. (At six the legs only flicker: there are ten pictures for a whole stride then.)
export const strideAt=v=>3.3+(v>9?(v-9)*.19:0);
export const holeAt=(g,s,x)=>s>=0&&s<g.len&&g.holes.has((s/LANE|0)*3+clamp(Math.round(x/LANE)+1,0,2));

// how high the floor is here: 0, or the top of a piece of furniture
export const blockAt=(g,s,x)=>{const l=clamp(Math.round(x/LANE),-1,1);for(const b of g.blocks)if(b.lane===l&&s<b.b&&s>=b.a-(b.ramp?RAMP:0))return b;return null;};
export const topAt=(b,s)=>!b?0:s>=b.a?TOP:TOP*(s-b.a+RAMP)/RAMP;

export class Sim{
  constructor(seed,{single=true,on=null,start=0,fat=0}={}){
    // fat: 0 to 15. The run gets faster for a heavy cat just the same, but every way out takes her longer: she changes lanes
    // at half the speed, has to gather herself before a jump, jumps lower, needs time to get down on her belly, and after a
    // trip the family stays on her heels for longer. And she runs out of breath: all of it gets worse on the way. For a cat of normal weight every course stays possible, however far; the fattest one will meet something she cannot escape, some time after 550 m
    this.fat=clamp(fat|0,0,15);this.prep=this.sink=this.puffed=0;this.weigh(0);
    Object.assign(this,{seed,single,on,mode:'run',n:0,log:[],queue:[],s:3,x:0,lane:0,y:0,vy:0,slide:0,d:0,pillows:0,speed:0,ph:0,land:0,want:null,near:2.6,gap:5,jumped:0,from:0,turnT:0,turned:'',rides:0,knock:0,kdir:0,stun:0,zoom:0,fill:0,magnet:0,shield:0,double:0,paws:0,robot:0,safe:0,buf:0,streak:0,last:-9,time:0,t:0,dead:'',why:'',air:false,dive:0,
      score:0,chain:0,hold:0,maxMult:1,nears:0,lineCount:0,evades:0,row:0,bumps:0,tired:0,sunk:0,atk:null,revived:0});
    this.rush=ruleOf(seed)==='fast'?900:0;this.old=null;this.seg=makeSeg(seed,0,0,start,single);this.grow();}
  weigh(d){const x=this.fat/15,f=Math.min(1.2,1.35*x/(1+.35*x)*(.7+clamp(d/3600,0,1)));this.hop=1-.17*f;this.side=17*(1-.5*f);this.wet=9.5*(1-.18*f);this.gather=.09*f;this.sag=.13*f;this.chase=CHASE+2*f;}
  get mult(){return level(this.chain);}
  emit(t,o){if(this.on)this.on(t,o||{});}
  grow(){const g=this.seg;for(const d of g.dirs)if(!g.next[d])g.next[d]=makeSeg(this.seed,g.i+1,g.h+(d==='L'?1:-1),g.start+g.len+ROAD,this.single);}
  hole(s,x){return holeAt(this.seg,s,x);}
  input(a){if(this.mode==='run')this.queue.push(a);}
  // ---- chain: careful play fills it to x2, only nerve takes it further
  link(n,brave,what){if(!brave){if(this.chain>=STEPS[2]-1){this.hold=HOLD;return;}}const m=this.mult;this.chain=Math.min(30,this.chain+n);this.hold=HOLD;const up=this.mult;if(up>this.maxMult)this.maxMult=up;this.emit(what,{n});if(up>m)this.emit('up',{m:up});}
  mark(kind){ // remember obstacles that were left until the very last moment
    const v=this.speed;if(this.zoom>0||this.safe>0)return;
    for(const it of this.seg.items){if(it.dead||it.power||it.fly>0)continue;const d=it.s-this.s;if(d<.85)continue;
      if(kind==='side'?!it.wide&&it.lane===this.lane&&!this.air&&d<v*CLOSE_SIDE:kind==='U'?it.jump&&(it.wide||it.lane===this.lane)&&d<v*CLOSE:it.slide&&d<v*CLOSE+.85)it.close=1;}
    if(kind==='side'&&this.y<TOP-.45)for(const b of this.seg.blocks){const d=b.a-this.s;if(!b.ramp&&b.lane===this.lane&&d>.3&&d<v*CLOSE_SIDE)b.close=1;}
    if(kind==='U'){const e=v*.12;if(this.hole(this.s+e,this.x)&&!this.hole(this.s,this.x))this.leap=1;}
  }
  act(a){this.log.push([this.n,a]);
    if(a==='L'||a==='R'){const g=this.seg,dd=this.s-(g.len+HALF);
      if(this.turnT>0&&a===this.turned)return; // a second swipe meant for the corner just taken
      // near the corner a swipe towards an opening means the turn: nothing on that last stretch has to be dodged sideways.
      // A little earlier it is both, a change of lane and the turn, so that no swipe is ever lost
      if(g.dirs.includes(a)&&dd>-(HALF+this.speed*1.4)){this.want=a;if(dd>-(HALF+this.speed*.9)||this.lane===(a==='L'?-1:1))return;}
      const n=clamp(this.lane+(a==='L'?-1:1),-1,1);if(n!==this.lane){this.mark('side');this.from=this.lane;this.lane=n;this.emit('lane',{d:a});}
      else if(this.knock<=0&&this.zoom<=0&&this.safe<=0){this.knock=.16;this.kdir=n;this.emit('side',{dir:n});this.hurt('side');}} // out of lanes: shoulder into the wall
    else if(a==='U'){if(this.air)this.buf=.16;else if(this.gather>0){if(this.prep<=0)this.prep=this.gather;}else this.jump();}
    else if(this.air){this.vy=-20;this.dive=1;}else{this.mark('D');this.prep=0;if(this.slide<=0)this.sink=this.sag;this.slide=.68+this.sink;this.emit('slide');}}
  jump(){this.mark('U');this.vy=JUMP*this.hop*(this.paws>0?1.28:1);this.air=true;this.jumped=1;this.slide=0;this.emit('jump');}
  get under(){return this.slide>0&&this.sink<=0;} // flat enough to get below things
  smash(it,by){if(it.dead)return;it.dead=1;this.emit('smash',{it,by});}
  // A trip (small things, clipping a big one, the wall in a corner, a short jump) brings her in for
  // CHASE seconds; a second one in that time ends the run. Running head-on into something big ends it at once.
  hurt(what){
    if(this.shield){this.shield=0;this.emit('saved');return;}
    if(this.robot>0){this.robot=0;this.safe=1.1;this.emit('off',{crash:1});return;} // the robot takes the blow
    this.bumps++;this.row=0;const had=this.mult;this.chain=0;this.hold=0;this.emit('bump',{had,what});
    if(this.near>0)return this.die('lady',what);
    this.near=this.chase+3*steep(this.d);this.stun=.45;this.streak=0;}
  // running into the end wall: a stumble, then round the corner on the nearer side
  bonk(){const g=this.seg;this.s=g.len+2*HALF-.35;this.want=null;this.emit('wall');this.hurt('corner');if(this.mode!=='run')return;this.speed*=.35;this.s=g.len+HALF;this.turn(g.dirs.length>1?(this.x>0?'R':'L'):g.dirs[0]);}
  // into a hole: a jump that lands short catches the edge and springs back; just running in is a fall
  get guard(){return this.shield||this.robot>0;}
  slip(){if((this.near>0||!this.jumped)&&!this.guard)return this.die('fall','hole');this.hurt('hole');this.leap=0;this.sunk=0;this.jumped=1;this.y=0;this.vy=9;this.air=true;this.safe=.7;this.emit('grab');}
  // the hole around Muffin: from, to and lane centre
  pit(){const g=this.seg,col=clamp(Math.round(this.x/LANE)+1,0,2),has=(i,j)=>g.holes.has(i*3+j);let i=Math.floor(this.s/LANE),j=col;if(!has(i,j)){if(has(i-1,j))i--;else if(has(i+1,j))i++;else for(const k of[0,1,2])if(has(i,k)||has(i-1,k)){j=k;if(!has(i,k))i--;break;}}
    let a=i,b=i+1;while(has(a-1,j))a--;while(has(b,j))b++;return{a:a*LANE,b:b*LANE,x:(j-1)*LANE};}
  // protection never runs out over a hole, at a corner or right in front of something
  clear(){const g=this.seg,v=this.speed;if(this.s-(g.len+HALF)>-(HALF+v*.55)||this.s<0)return false;for(let q=-.6;q<v*.6;q+=.7)if(this.hole(this.s+q,this.x)||this.hole(this.s+q,this.lane*LANE))return false;
    if(g.blocks.some(b=>!b.ramp&&b.lane===this.lane&&b.b>this.s&&b.a<this.s+v*.5))return false;
    return!g.items.some(i=>!i.dead&&!i.power&&i.s>this.s-1&&i.s<this.s+v*.5&&(i.wide||i.lane===this.lane));}
  die(how,what){this.mode='dead';this.dead=how;this.why=what||'';this.t=0;if(how==='fall'){this.vy=Math.min(this.vy,-1);this.at=this.pit();}this.emit('die',{how});}
  evade(kind){this.evades++;this.row++;this.link(2,true,'evade');if(this.row>=3){this.row=0;this.tired=8;this.emit('tired');}}
  turn(d){const a=this.seg,b=a.next[d],dd=this.s-(a.len+HALF),x=this.x;this.old=a;this.seg=b;this.want=null;this.atk=null;
    this.s=dd-HALF;this.x=x; // the same way goes on round the bend, at the same distance from its middle, and then drifts to the middle lane
    this.lane=0;this.turnT=.4;this.turned=d;this.knock=0;this.grow();this.emit('turn',{d,from:a});}
  // ---- her attacks. The place comes from the course, the lane from where the player is
  attack(){const g=this.seg;
    for(const q of g.slots){if(q.done||this.s<q.s)continue;q.done=1;
      if(this.zoom>0||this.safe>0||this.tired>0||this.s>q.s+3)continue;
      if(q.kind==='slipper'){const it={kind:'slipper',lane:this.lane,s:this.s+this.speed*1.75,jump:1,fly:1,x0:this.x,sf:this.s-Math.min(this.gap,7)};g.items.push(it);this.emit('throw',{it});}
      else{this.atk={kind:q.kind,warn:.5,rel:q.kind==='pin'?-6.9:-5.6,v:q.kind==='pin'?7.2:6,hit:0};this.emit('warn',{kind:q.kind});}}
    const a=this.atk;if(!a)return;
    if(a.warn>0){a.warn-=DT;return;}
    if(a.hit)a.v=Math.min(16,a.v+22*DT);a.rel+=a.v*DT;const s=this.s+a.rel;
    if(!a.hit&&a.rel>-.45){const ok=a.kind==='pin'?this.y>.35:this.under;
      if(this.zoom>0||this.safe>0)a.hit=1;else if(ok){if(a.rel>.45||a.kind==='broom'){a.hit=1;this.evade(a.kind);}}else{a.hit=1;this.hurt(a.kind);if(this.mode!=='run')return;}}
    if(a.kind==='pin'&&a.hit){for(const it of g.items)if(!it.dead&&!it.power&&!it.slide&&!(it.fly>0)&&Math.abs(it.s-s)<.9)this.smash(it,'pin');} // it clears the way on its way out
    if(a.rel>26||a.kind==='pin'&&a.rel>0&&g.blocks.some(b=>Math.abs(b.a-RAMP-s)<.8)||s>g.len+HALF||(a.kind==='pin'&&s>0&&this.hole(s,0)&&this.hole(s,LANE)&&this.hole(s,-LANE))){this.emit('gone',{kind:a.kind});this.atk=null;}}
  tick(){
    this.n++;this.time+=DT;const P=this;
    if(P.mode==='dead'){P.t+=DT;if(P.dead==='lady'){P.speed-=P.speed*K.dead;P.gap+=(1.5-P.gap)*K.dgap;}
      else{const q=P.at;P.vy-=GRAV*DT*.8;P.y=Math.max(-3.25,P.y+P.vy*DT);P.speed-=P.speed*K.dead;P.s=clamp(P.s+P.speed*DT*.4,q.a+.75,q.b-.75);P.x+=(q.x-P.x)*K.dead;if(P.y===-3.25&&!P.landed){P.landed=1;P.emit('downstairs');}}return;}
    if(P.mode!=='run')return;
    while(P.queue.length){P.act(P.queue.shift());}
    const g=P.seg,wild=P.zoom>0||P.safe>0,pace=speedAt(P.d+P.rush),target=(P.zoom>0?Math.min(pace*1.5,pace+13):P.robot>0?pace*1.1:pace)*(P.stun>0?.62:1)*(P.want&&P.s-(g.len+HALF)>-7||P.old&&P.s<3?.94:1); // a cat slows down a little for a corner
    P.speed+=(target-P.speed)*(P.speed<8?K.slow:K.fast);
    for(const f of['zoom','safe','stun','near','magnet','double','paws','robot','buf','tired'])if(P[f]>0){P[f]=Math.max(0,P[f]-DT);if(P[f]===0&&(f==='zoom'||f==='safe'||f==='robot')&&!P.clear())P[f]=DT;else if(P[f]===0&&f==='robot')P.emit('off');}
    if(P.chain>0){P.hold-=DT;if(P.hold<=0){const m=P.mult;P.chain=m>1?STEPS[m-1]-1:0;if(m>1){P.chain=Math.max(P.chain,m>2?STEPS[m-2]:0);P.emit('down',{m:P.mult});}P.hold=HOLD;}}
    const step=P.speed*DT;P.s+=step;P.d+=step;P.score+=step*P.mult*(P.double>0?2:1);
    // stride: length grows with speed, so a planted paw never slides
    {const L=strideAt(P.speed),b=P.ph%1,a=b+step/L;P.ph+=step/L;if(!P.air&&(b<.02&&a>=.02||b<.44&&a>=.44))P.emit('paw');}
    if(P.fat){P.weigh(P.d);if(P.fat>3&&!P.puffed&&P.d>1300){P.puffed=1;P.emit('pant');}}
    P.land=Math.max(0,P.land-DT*5.5);P.turnT=Math.max(0,P.turnT-DT);P.knock=Math.max(0,P.knock-DT);{const m=(P.turnT>0?6.5:P.seg.room==='bath'?Math.min(P.side,P.wet):P.side)*DT;P.x+=clamp(P.lane*LANE+(P.knock>0?P.kdir*.8:0)-P.x,-m,m);} // slower sideways in a corner, which rounds it off
    // furniture: up the ramp, along the top; too low means running into the end of it or shouldering its side
    const blk=blockAt(P.seg,P.s,P.x),top=topAt(blk,P.s);
    if(top>P.y+.45){
      if(wild)P.y=top;
      else if(P.s-blk.a<step*1.7&&Math.abs(P.x-blk.lane*LANE)<.95&&!blk.ramp){P.s=blk.a-.75;if(P.guard){P.y=top;P.hurt('sofa');P.safe=1.2;}else{P.bumps++;P.speed=0;return P.die('lady','sofa');}}
      else{const x=blk.lane*LANE,dir=P.x<x?-1:P.x>x?1:P.from<blk.lane?-1:1;P.x=x+dir*(LANE/2+.03);P.lane=clamp(blk.lane+dir,-1,1);P.emit('graze',{it:blk,dir});P.hurt('sofa');if(P.mode!=='run')return;}}
    for(const b of g.blocks)if(b.close&&P.s>b.a){b.close=0;P.nears++;P.link(2,true,'near');}
    if(P.air){P.vy-=GRAV*DT;P.y+=P.vy*DT;}
    const up=topAt(blockAt(P.seg,P.s,P.x),P.s);
    if(!P.air&&P.y>up+.3){P.air=true;P.vy=0;P.jumped=1;} // off the end
    const floor=wild||!P.hole(P.s,P.x);
    if(up>0&&P.y<=up+.001+(P.air?0:.3)&&(!P.air||P.vy<=0)){const was=P.air;P.y=up;P.vy=0;P.sunk=0;if(was)P.touch();const b=blockAt(P.seg,P.s,P.x);if(b&&!b.rid&&P.s>b.a){b.rid=1;P.rides++;P.emit('ride');}}
    else{
    if(P.y>0)P.sunk=0;
    if(P.y<=0&&floor&&!(P.sunk&&P.y<-.1)){P.sunk=0;
      if(P.air){P.y=0;P.vy=0;P.touch();}
      else{P.y=0;P.vy=0;}}
    else if(P.y<=0){P.air=true;P.sunk++;if(P.sunk>1&&(P.y<-.35||floor)){P.slip();if(P.mode!=='run')return;}}}
    P.slide=Math.max(0,P.slide-DT);P.sink=Math.max(0,P.sink-DT);if(P.prep>0&&(P.prep-=DT)<=0){P.prep=0;if(!P.air)P.jump();}
    // corner
    const dd=P.s-(g.len+HALF);if(wild&&!P.want&&dd>-.4)P.want=g.dirs[0];
    if(P.want&&dd>=-CUT)P.turn(P.want);else if(dd>HALF-.05){P.bonk();if(P.mode!=='run')return;}
    if(P.old&&P.s>14)P.old=null;
    const q=P.seg;
    for(const it of q.items){if(it.dead||it.past)continue;
      if(it.fly>0){it.fly-=DT/.95;if(it.fly<=0)P.emit('drop',{it});continue;}
      if(it.move)it.s=it.s0-clamp(24-(it.s0-P.s),0,40)*.3;
      const ds=it.s-P.s,side=Math.abs(P.x-it.lane*LANE);
      if(it.power){if(Math.abs(ds)<1&&side<1.3&&P.y<2.2){it.dead=1;P[it.kind]=it.kind==='shield'?1:it.kind==='robot'?14:9;P.emit('power',{it});}continue;}
      if(ds<-.85){it.past=1;if(it.close){P.nears++;P.link(q.room==='dark'?3:2,true,'near');}if(it.kind==='slipper')P.evade('slipper');continue;}
      if(ds>.85||it.touch||!(it.wide||side<1.2)||!(it.slide?!P.under:it.jump?P.y<.6:true))continue;
      if(wild)P.smash(it,'wild');
      else if(P.robot>0&&it.jump){P.score+=25*P.mult;P.smash(it,'robot');}
      else if(it.slide||it.jump){P.smash(it,'cat');P.hurt(it.kind);}
      else if(ds>.45&&side<.7){P.smash(it,'cat');if(P.guard)P.hurt(it.kind);else{P.bumps++;P.speed=0;return P.die('lady',it.kind);}}
      else{ // clipped its side: glance off, back to the lane Muffin came from if it was heading into it
        const x=it.lane*LANE,dir=P.x<x?-1:1;it.touch=1;it.close=0;P.x=x+dir*Math.max(side,.95);if(P.lane===it.lane)P.lane=clamp(it.lane+dir,-1,1);P.emit('graze',{it,dir});P.hurt(it.kind);}
      if(P.mode!=='run')return;}
    {const e=Math.floor((P.s+P.speed*1.05)/LANE);if(e!==P.probe&&e>=0&&e<q.cells){P.probe=e;const all=i=>q.holes.has(i*3)&&q.holes.has(i*3+1)&&q.holes.has(i*3+2);if(all(e)&&!all(e-1))P.emit('gap');}}
    P.attack();if(P.mode!=='run')return;
    const pull=P.magnet>0||P.zoom>0||P.robot>0;
    for(const c of q.coins){if(c.dead)continue;const ds=c.s-P.s;if(ds<-3||ds>14)continue;
      if(pull&&ds<10){const f=ds<4?K.pull1:K.pull2;c.x+=(P.x-c.x)*f;c.y+=(P.y+.7-c.y)*f;c.s+=(P.s+.4-c.s)*f*.8;}
      if(Math.abs(ds)<.95&&Math.abs(c.x-P.x)<1.05&&Math.abs(c.y-P.y-.6)<1.15){c.dead=1;const n=c.gold?5:1,l=q.lines[c.line];P.pillows+=n;P.score+=n*5*P.mult*(P.double>0?2:1);P.streak=P.time-P.last<1.2?P.streak+1:0;P.last=P.time;P.emit('pick',{c,n});
        if(++l.got===l.n&&l.n>2&&!pull){P.lineCount++;P.link(1,false,'line');}
        if(P.zoom<=0&&(P.fill+=n)>=ZOOM_NEED)P.startZoom();}}
    P.gap+=((P.near>0?4.3:15)-P.gap)*(P.near>0?K.near:K.far);
  }
  touch(){this.air=false;this.jumped=0;this.land=1;this.ph=Math.floor(this.ph)+.44;this.emit('land');if(this.leap){this.leap=0;this.nears++;this.link(2,true,'near');}
    if(this.dive){this.dive=0;this.sink=this.sag;this.slide=.6+this.sink;this.mark('D');this.emit('slide');}if(this.buf>0){this.buf=0;this.jump();}}
  startZoom(){this.zoom=5;this.fill=0;this.emit('zoom');}
  revive(){const g=this.seg;this.mode='run';if(this.dead==='fall')this.s=this.at.b+.4;this.landed=0;this.sunk=0;if(this.s-(g.len+HALF)>-HALF){this.s=g.len+HALF;this.x=0;this.turn(this.want&&g.next[this.want]?this.want:g.dirs[0]);}
    Object.assign(this,{lane:0,y:0,vy:0,air:false,slide:0,sink:0,prep:0,near:0,gap:14,safe:3,stun:0,dead:'',want:null,mode:'run',revived:this.revived+1,atk:null,robot:0});this.queue.length=0;this.s=Math.max(0,this.s);}
}
