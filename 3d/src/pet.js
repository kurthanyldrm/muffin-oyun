// Looking after Muffin: four needs that run down with real time, food, growing up. Plain rules, no drawing.
// A need stops at the bottom and a run is always allowed, but she wants a real meal: a day without one and she sulks,
// two days and she packs, three days and she moves out. She comes to no harm, but everything earned is gone.
// Happiness (hap, 0 to 100) is slower than the needs: it drifts to where they are, rises with every kindness and falls with every
// smack. A happy cat brings home more, an unhappy one less. At 10 he packs; two days like that, or one more smack, and he
// is gone as well.
// One thing makes him ill, and only that: a tray that nobody cleans. The hours with a full tray (foul) are counted; half way there he is
// said to be in danger, after SICK of them his belly aches. He does not get well by himself, only at the vet's. Being ill costs
// happiness and pillows, but it does not drive him out of the house and he does not come to harm. Afterwards he wears a cone for a while.
export const NEEDS=['food','nap','clean','fun'],RATE={food:7,nap:18,clean:3,fun:7},FLOOR=6,NAP=45,JOY=10,LEAVE=72,PACK=48,SULK=24,BOX=6,SAD=30,LOW=10,SADLY=48,SMACK=12,FULL=4,SICK=20,WARN=9,VET=400,CONE=6; // per hour
// He sleeps when he likes, and nobody can send him to bed: awake he gets tired within some four hours (a run tires him as well), then he
// sleeps for about an hour and a half; at night he dozes off sooner and sleeps longer. Woken up he stays awake for a while.
const DROWSY=30,NIGHTLY=72,DEEP=22,AWAKE=.3,dark=t=>{const h=new Date(t).getHours();return h>=23||h<7;};
// id, name, price in food money (a hundred pillows picked up in a run are worth one), food, fun, nap, from which level
export const FOODS=[['dry','Kuru mama',2,18,0,0,1],['milk','Kedi sütü',3,12,3,10,1],['pouch','Yaş mama',5,30,4,0,1],['fish','Hamsi',6,34,8,0,1],['treat','Ödül çubuğu',5,8,24,0,1],['cuke','Salatalık',1,0,0,0,1],['chick','Haşlanmış tavuk',9,46,5,0,2],['tuna','Ton balığı',12,52,8,0,3],['shrimp','Karides',15,36,26,0,4],['salmon','Somon',20,65,14,0,5],['cake','Balıklı pasta',50,70,60,15,7]];
export const WANT={food:'Muffin acıktı, sinirleri bozuk',clean:'Tüyleri karışmış, tara',fun:'Muffin oyun istiyor',sand:'Kum kabı doldu, Muffin beğenmiyor',sad:'Muffin mutsuz. Sev, oyna, gönlünü al',vet:'Muffin hasta, karnı ağrıyor'};
const S=(b,x='')=>`<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill="currentColor" stroke="none" ${x}>${b}</svg>`;
export const ICON={eye:S('<path d="M1.500 12C4.500 7 8 4.800 12 4.800S19.500 7 22.500 12c-3 5-6.500 7.200-10.500 7.200S4.500 17 1.500 12z"/><circle cx="12" cy="12" r="4.600" fill="var(--ink2,#fff)"/><circle cx="12" cy="12" r="2.500"/>'),vet:S('<path d="M9 2.500h6v6.500h6.500v6H15v6.500H9V15H2.500V9H9z"/>'),sad:S('<path d="M11.200 21C5 16.200 2 12.800 2 8.700 2 5.500 4.400 3.200 7.300 3.200c1.500 0 2.900.6 3.900 1.700L9.300 9l3.700 2.600-2.600 3.800zM13.300 20.400c5.800-4.500 8.700-7.700 8.700-11.700 0-3.200-2.400-5.500-5.300-5.500-1.400 0-2.700.5-3.700 1.500L11.800 8.300l3.800 2.700-2.900 4.300z"/>'),sand:S('<path d="M2.500 9h19l-1.600 10a1.500 1.500 0 0 1-1.500 1.300H5.600A1.500 1.500 0 0 1 4.100 19zM6 6.800c1.500-2.600 4-3.800 6.300-3.800 2.200 0 4.400 1.300 5.700 3.800z"/><circle cx="9" cy="13.500" r="1.200" fill="var(--ink2,#fff)"/><circle cx="14.500" cy="12.800" r="1.200" fill="var(--ink2,#fff)"/><circle cx="12.300" cy="16.500" r="1.200" fill="var(--ink2,#fff)"/>'),food:S('<path d="M2 12c3.2-5.4 9.6-6.6 13.6-3L21.5 5v14l-5.9-4C11.600 18.600 5.200 17.400 2 12z"/><circle cx="7" cy="11" r="1.300" fill="var(--ink2,#fff)"/>'),nap:S('<path d="M13.500 2.500a9.600 9.600 0 1 0 8 13.200A8 8 0 0 1 13.500 2.500z"/>'),
  clean:S('<path d="M4 4h16a1.500 1.500 0 0 1 1.500 1.500v5H2.500v-5A1.500 1.500 0 0 1 4 4zM3 12h2.400v8H3zM7 12h2.400v8H7zM10.900 12h2.400v8h-2.400zM14.800 12h2.400v8h-2.400zM18.700 12h2.400v8h-2.400z"/>'),fun:S('<circle cx="12" cy="12" r="9.500"/><path d="M4 8c5 0 11 4 13 11M7 4.500c5 1 10 5 12.500 11M3 13.500c3 .3 7 3 8.500 7.500" fill="none" stroke="var(--ink2,#fff)" stroke-width="1.700" stroke-linecap="round"/>')};
const ILL=SAD+4; // as low as an illness alone takes him
const clamp=(v,a=FLOOR,b=100)=>Math.min(b,Math.max(a,v));
export const xpFor=l=>30+20*l;
export class Pet{
  constructor(rec,save,up=()=>{},now=Date.now){this.save=save;this.up=up;this.now=now;const d={t:now(),food:46,nap:72,clean:52,fun:58,xp:0,lv:1,fat:.15,joy:0,asleep:false,ate:[],fed:now(),gone:false,load:.7,box:1,hap:null,low:0,cud:12,smacks:0,up:0,foul:0,ill:0,cone:0};this.p=rec.pet=Object.assign(d,rec.pet);for(const k of NEEDS)if(!Number.isFinite(this.p[k]))this.p[k]=50;if(!Number.isFinite(this.p.joy))this.p.joy=0;for(const[k,v]of[['load',.5],['box',1]])if(!Number.isFinite(this.p[k]))this.p[k]=v;const fresh=!Number.isFinite(this.p.hap);if(fresh)this.p.hap=null;for(const k of['low','cud','smacks','up','foul','ill','cone'])if(!Number.isFinite(this.p[k]))this.p[k]=0;if(this.p.ill>now())this.p.ill=now();if(this.p.cone>now()+CONE*36e5)this.p.cone=0;if(this.p.low>now())this.p.low=now();if(this.p.up>now()+36e5)this.p.up=0;if(!Number.isFinite(this.p.t)||this.p.t>now())this.p.t=now();if(!Number.isFinite(this.p.fed)||this.p.fed>now())this.p.fed=now();this.tick();this.rested=this.dozed=false;if(fresh)this.p.hap=65;}
  // hours since the last real meal, and what she makes of it: 0 fine, 1 sulking, 2 packed, 3 gone
  get hungryFor(){return Math.max(0,(this.now()-this.p.fed)/36e5);}
  get sadFor(){return this.p.low?Math.max(0,(this.now()-this.p.low)/36e5):-1;} // hours since he packed out of sadness
  get stage(){const h=this.hungryFor,s=this.sadFor;return this.p.gone||h>=LEAVE||s>=SADLY?3:h>=PACK||s>=0?2:h>=SULK||this.sad?1:0;}
  get why(){const s=this.sadFor;return s>=0&&SADLY-s<LEAVE-this.hungryFor||this.sad&&this.hungryFor<SULK?'sad':'food';} // which of the two is more urgent
  get left(){return Math.max(1,Math.ceil(Math.min(LEAVE-this.hungryFor,this.p.low?SADLY-this.sadFor:1e9)));} // hours until she goes
  get sad(){return this.p.hap<SAD;}
  tick(){const p=this.p,n=this.now(),all=Math.min(96,(n-p.t)/36e5);if(all<=0){if(all<0)p.t=n;return;}for(let h=all;h>0;h--){this.pass(Math.min(1,h),n-(h-Math.min(1,h))*36e5);if(all>.75)while(p.load>=1&&p.box<BOX){p.load--;p.box++;}}p.t=n;
    p.load=Math.min(p.load,2);if(!p.gone&&this.stage===3){p.gone=true;p.asleep=false;this.save();}}
  // up to an hour of life, which ends at time t
  pass(h,t){const p=this.p,h0=h;let slept=0;
    // asleep and awake by turns, for as long as it lasts
    for(let i=0;h>1e-6&&i<9;i++){const at=t-h*36e5,night=dark(at);
      if(p.asleep){const r=night?DEEP:NAP,z=Math.min(h,(100-p.nap)/r);slept+=z;p.nap=clamp(p.nap+z*r);p.food=clamp(p.food-z*RATE.food*.5);p.fun=clamp(p.fun-z*RATE.fun*.3);h-=z;if(p.nap>=99.99){p.asleep=false;this.rested=true;}continue;}
      const low=night?NIGHTLY:DROWSY,z=this.busy?h:Math.min(h,Math.max((p.nap-low)/RATE.nap,(p.up-at)/36e5,0));for(const k of NEEDS)p[k]=clamp(p[k]-z*RATE[k]);h-=z;if(h>1e-6||!this.busy&&p.nap<=low&&t>=p.up){p.asleep=true;this.dozed=true;}}
    p.fat=clamp(p.fat-h0*.004,0,1);p.joy=clamp(p.joy-h0/JOY,0,1);p.load+=h0*.11;if(p.box>=FULL)p.clean=clamp(p.clean-h0*3);
    p.foul=p.box>=FULL?Math.min(SICK,p.foul+h0):Math.max(0,p.foul-h0*2);if(p.foul>=SICK&&!p.ill&&p.hap!==null){p.ill=t;this.fell=true;}if(p.ill&&p.hap>ILL)this.cheer(-Math.min(h0,p.hap-ILL),t);
    const m=this.mood;this.cheer((m<60?-(60-m)*.025:(m-60)*.05)*(h0-slept*.7),t);p.cud=Math.min(12,p.cud+h0*3);}
  // kindness and its opposite
  cheer(v,t=this.now()){const p=this.p,was=p.hap;if(was===null)return 0;p.hap=clamp(p.hap+v,0,100);if(p.hap>LOW){p.low=0;if(p.hap>=60)p.smacks=0;}else if(!p.low)p.low=t;return p.hap-was;}
  // stroked for so many seconds: there is only so much of it that counts, and it comes back within hours
  stroke(s){const p=this.p,v=Math.min(p.cud,s*1.1);p.cud-=v;return this.cheer(v);}
  // a smack with the slipper. Caught in the act he takes it for what it is; with his things packed it is the last one
  smack(fair){const p=this.p;if(!fair&&p.low){p.hap=0;p.smacks++;p.gone=true;p.asleep=false;this.save();return 0;}p.smacks+=fair?0:1;const d=this.cheer(fair?-3:-SMACK);this.save();return d;}
  // weight: 4,2 kg is trim, from about 6 kg on it slows her down, 9,8 kg is as far as it goes. heavy: 0 to 15, for the rules
  get kg(){return 4.2+this.p.fat*5.6;}
  get heavy(){return Math.round(clamp((this.p.fat-.32)/.63,0,1)*15);}
  get size(){return this.heavy>10?'obez':this.heavy>3?'kilolu':'';}
  // the tray: she goes a few times a day and after a good meal, whether anybody is looking or not. sand: how fresh it is
  get sand(){return clamp(100-this.p.box*19);}
  get due(){return this.p.load>=1;}
  went(){const p=this.p;p.load=Math.max(0,p.load-1);p.box=Math.min(BOX,p.box+1);this.save();}
  scoop(){const p=this.p;if(p.box<=0)return false;p.box--;if(!p.box)p.foul=0;this.gain(3);this.cheer(1);this.save();return true;}
  get mood(){const p=this.p;return(p.food*1.2+p.clean*.8+p.fun)/3-(p.box>=FULL?12:0);} // sleep is his own affair
  // being spoiled (fed on a full stomach) makes her happy for some hours, and a happy cat brings home more: that is what the weight buys
  get bonus(){const m=this.p.hap;if(this.p.ill)return-.25;return Math.round(((m>=75?.25:m>=50?.1:m<SAD?-.25:0)+.4*this.p.joy)*100)/100;}
  get want(){const p=this.p;if(p.ill)return'vet';const k=['food','clean','fun'].reduce((a,b)=>p[b]<p[a]?b:a);return p.box>=FULL&&p.food>=25?'sand':p[k]<35?k:this.sad?'sad':'';}
  // how near he is to falling ill, 0 to 1; from WARN hours on it is said aloud
  get foul(){return this.p.foul/SICK;}
  get risky(){return!this.p.ill&&this.p.foul>=WARN;}
  get cone(){return this.p.cone>this.now();}
  // back from the vet: well again, not amused, and with a cone round his neck
  cure(){const p=this.p;p.ill=0;p.foul=0;p.cone=this.now()+CONE*36e5;p.nap=clamp(p.nap-8);this.cheer(6);this.gain(8);this.save();}
  get cross(){return this.p.food<35;} // a hungry cat is an angry cat
  gain(x){const p=this.p;p.xp+=x;while(p.xp>=xpFor(p.lv)){p.xp-=xpFor(p.lv);p.lv++;this.up(p.lv,40+20*p.lv,FOODS.filter(f=>f[6]===p.lv));}}
  add(k,v){const p=this.p,a=p[k];p[k]=clamp(a+v);const d=p[k]-a;if(d>0){this.gain(d*.4);this.cheer(d*.14);}return d;}
  // 'eat', 'stuffed' (she was full already and loves it), 'bored' (third time in a row counts half), or why not: 'scare', 'young'
  taste(id){const f=FOODS.find(x=>x[0]===id),p=this.p;if(p.lv<f[6])return'young';if(id==='cuke')return'scare';return p.ate.length>1&&p.ate.slice(-2).every(x=>x===id)?'bored':p.food>=80?'stuffed':'eat';}
  feed(id){const r=this.taste(id),f=FOODS.find(x=>x[0]===id);if(r==='young')return r;if(r==='scare'){this.gain(1);this.cheer(-6);this.save();return r;}const p=this.p,k=r==='bored'?.5:1;if(p.food>=80)p.joy=clamp(p.joy+(f[3]*.011+f[4]*.004)*k,0,1);p.fed=this.now();p.load+=f[3]/80;p.fat=clamp(p.fat+f[3]*(p.food<60?.0008:p.food<80?.0018:.005),0,1); // eating when not hungry is what shows
   this.add('food',f[3]*k);this.add('fun',f[4]*k);this.add('nap',f[5]*k);p.ate=[...p.ate,id].slice(-3);this.save();return r;}
  brush(v){return this.add('clean',v);}
  play(v){const p=this.p;p.nap=clamp(p.nap-v*.12);p.fat=clamp(p.fat-v*.003,0,1);return this.add('fun',v);}
  // the only thing to be done about his sleep. Out of the first half of it he gets up in a bad mood; true if so
  rouse(){this.tick();const p=this.p;if(!p.asleep)return false;const early=p.nap<65;p.asleep=false;p.up=this.now()+AWAKE*36e5;if(early)this.cheer(-2);this.save();return early;}
  run(m){const p=this.p;p.asleep=false;p.up=Math.max(p.up,this.now()+9e4);p.food=clamp(p.food-Math.min(9,m/170));p.nap=clamp(p.nap-Math.min(9,m/170));p.clean=clamp(p.clean-Math.min(6,m/300));p.fat=clamp(p.fat-m*.00008,0,1);this.add('fun',Math.min(16,m/40));}
}
