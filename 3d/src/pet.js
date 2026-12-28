// Looking after Muffin: four needs that run down with real time, food, growing up. Plain rules, no drawing.
// A need stops at the bottom and a run is always allowed, but she wants a real meal: a day without one and she sulks,
// two days and she packs, three days and she moves out. She comes to no harm, but everything earned is gone.
export const NEEDS=['food','nap','clean','fun'],RATE={food:7,nap:5,clean:3,fun:7},FLOOR=6,NAP=45,JOY=10,LEAVE=72,PACK=48,SULK=24,BOX=6; // per hour
// id, name, price in food money (a hundred pillows picked up in a run are worth one), food, fun, nap, from which level
export const FOODS=[['dry','Kuru mama',2,18,0,0,1],['milk','Kedi sütü',3,12,3,10,1],['pouch','Yaş mama',5,30,4,0,1],['fish','Hamsi',6,34,8,0,1],['treat','Ödül çubuğu',5,8,24,0,1],['cuke','Salatalık',1,0,0,0,1],['chick','Haşlanmış tavuk',9,46,5,0,2],['tuna','Ton balığı',12,52,8,0,3],['shrimp','Karides',15,36,26,0,4],['salmon','Somon',20,65,14,0,5],['cake','Balıklı pasta',50,70,60,15,7]];
export const WANT={food:'Muffin acıktı, sinirleri bozuk',nap:'Muffin uykusunu alamadı',clean:'Tüyleri karışmış, tara',fun:'Muffin oyun istiyor',sand:'Kum kabı doldu, Muffin beğenmiyor'};
const S=(b,x='')=>`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" stroke="none" ${x}>${b}</svg>`;
export const ICON={sand:S('<path d="M2.500 9h19l-1.600 10a1.500 1.500 0 0 1-1.500 1.300H5.600A1.500 1.500 0 0 1 4.100 19zM6 6.800c1.500-2.600 4-3.800 6.300-3.800 2.200 0 4.400 1.300 5.700 3.800z"/><circle cx="9" cy="13.500" r="1.200" fill="var(--ink2,#fff)"/><circle cx="14.500" cy="12.800" r="1.200" fill="var(--ink2,#fff)"/><circle cx="12.300" cy="16.500" r="1.200" fill="var(--ink2,#fff)"/>'),food:S('<path d="M2 12c3.2-5.4 9.6-6.6 13.6-3L21.5 5v14l-5.9-4C11.600 18.600 5.200 17.400 2 12z"/><circle cx="7" cy="11" r="1.300" fill="var(--ink2,#fff)"/>'),nap:S('<path d="M13.500 2.500a9.600 9.600 0 1 0 8 13.200A8 8 0 0 1 13.500 2.500z"/>'),
  clean:S('<path d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v5H2.500v-5A1.500 1.500 0 0 1 4 4zM3 12h2.400v8H3zM7 12h2.400v8H7zM10.900 12h2.400v8h-2.400zM14.800 12h2.400v8h-2.400zM18.700 12h2.400v8h-2.400z"/>'),fun:S('<circle cx="12" cy="12" r="9.500"/><path d="M4 8c5 0 11 4 13 11M7 4.500c5 1 10 5 12.500 11M3 13.500c3 .3 7 3 8.500 7.500" fill="none" stroke="var(--ink2,#fff)" stroke-width="1.700" stroke-linecap="round"/>')};
const clamp=(v,a=FLOOR,b=100)=>Math.min(b,Math.max(a,v));
export const xpFor=l=>30+20*l;
export class Pet{
  constructor(rec,save,up=()=>{},now=Date.now){this.save=save;this.up=up;this.now=now;const d={t:now(),food:46,nap:72,clean:52,fun:58,xp:0,lv:1,fat:.15,joy:0,asleep:false,ate:[],fed:now(),gone:false,load:.7,box:1};this.p=rec.pet=Object.assign(d,rec.pet);for(const k of NEEDS)if(!Number.isFinite(this.p[k]))this.p[k]=50;if(!Number.isFinite(this.p.joy))this.p.joy=0;for(const[k,v]of[['load',.5],['box',1]])if(!Number.isFinite(this.p[k]))this.p[k]=v;if(!Number.isFinite(this.p.t)||this.p.t>now())this.p.t=now();if(!Number.isFinite(this.p.fed)||this.p.fed>now())this.p.fed=now();this.tick();}
  // hours since the last real meal, and what she makes of it: 0 fine, 1 sulking, 2 packed, 3 gone
  get hungryFor(){return Math.max(0,(this.now()-this.p.fed)/36e5);}
  get stage(){const h=this.hungryFor;return this.p.gone||h>=LEAVE?3:h>=PACK?2:h>=SULK?1:0;}
  get left(){return Math.max(1,Math.ceil(LEAVE-this.hungryFor));} // hours until she goes
  tick(){const p=this.p,n=this.now();let h=Math.min(96,(n-p.t)/36e5);if(h<=0){if(h<0)p.t=n;return;}p.t=n;
    if(p.asleep){const z=Math.min(h,(100-p.nap)/NAP);p.nap=clamp(p.nap+z*NAP);p.food=clamp(p.food-z*RATE.food*.5);p.fun=clamp(p.fun-z*RATE.fun*.3);h-=z;if(p.nap>=99.99){p.asleep=false;this.rested=true;}}
    if(h>0&&!p.asleep)for(const k of NEEDS)p[k]=clamp(p[k]-h*RATE[k]);p.fat=clamp(p.fat-h*.004,0,1);p.joy=clamp(p.joy-h/JOY,0,1);p.load+=h*.11;if(h>.75)while(p.load>=1&&p.box<BOX){p.load--;p.box++;}p.load=Math.min(p.load,2);if(p.box>=4)p.clean=clamp(p.clean-h*3);if(!p.gone&&this.stage===3){p.gone=true;p.asleep=false;this.save();}}
  // weight: 4,2 kg is trim, from about 6 kg on it slows her down, 9,8 kg is as far as it goes. heavy: 0 to 15, for the rules
  get kg(){return 4.2+this.p.fat*5.6;}
  get heavy(){return Math.round(clamp((this.p.fat-.32)/.63,0,1)*15);}
  get size(){return this.heavy>10?'obez':this.heavy>3?'kilolu':'';}
  // the tray: she goes a few times a day and after a good meal, whether anybody is looking or not. sand: how fresh it is
  get sand(){return clamp(100-this.p.box*19);}
  get due(){return this.p.load>=1;}
  went(){const p=this.p;p.load=Math.max(0,p.load-1);p.box=Math.min(BOX,p.box+1);this.save();}
  scoop(){const p=this.p;if(p.box<=0)return false;p.box--;this.gain(3);this.save();return true;}
  get mood(){const p=this.p;return(p.food*1.2+p.nap+p.clean*.8+p.fun)/4-(p.box>=4?12:0);}
  // being spoiled (fed on a full stomach) makes her happy for some hours, and a happy cat brings home more: that is what the weight buys
  get bonus(){const m=this.mood;return Math.round(((m>=75?.25:m>=50?.1:0)+.4*this.p.joy)*100)/100;}
  get want(){const p=this.p,k=NEEDS.reduce((a,b)=>p[b]<p[a]?b:a);return p.box>=4&&p.food>=25?'sand':p[k]<35?k:'';}
  get cross(){return this.p.food<35;} // a hungry cat is an angry cat
  gain(x){const p=this.p;p.xp+=x;while(p.xp>=xpFor(p.lv)){p.xp-=xpFor(p.lv);p.lv++;this.up(p.lv,40+20*p.lv,FOODS.filter(f=>f[6]===p.lv));}}
  add(k,v){const p=this.p,a=p[k];p[k]=clamp(a+v);const d=p[k]-a;if(d>0)this.gain(d*.4);return d;}
  // 'eat', 'stuffed' (she was full already and loves it), 'bored' (third time in a row counts half), or why not: 'scare', 'young'
  taste(id){const f=FOODS.find(x=>x[0]===id),p=this.p;if(p.lv<f[6])return'young';if(id==='cuke')return'scare';return p.ate.length>1&&p.ate.slice(-2).every(x=>x===id)?'bored':p.food>=80?'stuffed':'eat';}
  feed(id){const r=this.taste(id),f=FOODS.find(x=>x[0]===id);if(r==='young')return r;if(r==='scare'){this.gain(1);this.save();return r;}const p=this.p,k=r==='bored'?.5:1;if(p.food>=80)p.joy=clamp(p.joy+(f[3]*.011+f[4]*.004)*k,0,1);p.fed=this.now();p.load+=f[3]/80;p.fat=clamp(p.fat+f[3]*(p.food<60?.0008:p.food<80?.0018:.005),0,1); // eating when not hungry is what shows
   this.add('food',f[3]*k);this.add('fun',f[4]*k);this.add('nap',f[5]*k);p.ate=[...p.ate,id].slice(-3);this.save();return r;}
  brush(v){return this.add('clean',v);}
  play(v){const p=this.p;p.nap=clamp(p.nap-v*.12);p.fat=clamp(p.fat-v*.003,0,1);return this.add('fun',v);}
  sleep(on){this.tick();this.p.asleep=on;this.save();}
  run(m){const p=this.p;p.asleep=false;p.food=clamp(p.food-Math.min(9,m/170));p.nap=clamp(p.nap-Math.min(9,m/170));p.clean=clamp(p.clean-Math.min(6,m/300));p.fat=clamp(p.fat-m*.00008,0,1);this.add('fun',Math.min(16,m/40));}
}
