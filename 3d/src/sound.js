// All sound is synthesised.
let A,out,mus,on=true,tunes=true,next=0,step=0;
try{on=localStorage.getItem('muffin3d_mute')!=='1';tunes=localStorage.getItem('muffin3d_music')!=='0';}catch{}
export const soundOn=()=>on,musicOn=()=>tunes;
export function toggleMusic(){tunes=!tunes;try{localStorage.setItem('muffin3d_music',tunes?'1':'0');}catch{}if(mus)mus.gain.setTargetAtTime(tunes?.5:0,A.currentTime,.08);}
export function toggleSound(){on=!on;try{localStorage.setItem('muffin3d_mute',on?'0':'1');}catch{}if(out)out.gain.value=on?.7:0;}
export function wake(){if(!A){const C=window.AudioContext||window.webkitAudioContext;if(!C)return;A=new C();out=A.createGain();out.gain.value=on?.7:0;const k=A.createDynamicsCompressor();out.connect(k);k.connect(A.destination);mus=A.createGain();mus.gain.value=tunes?.5:0;mus.connect(out);}if(A.state!=='running')A.resume();}
export function rest(){if(A)A.suspend();}
function tone(f,d,{type='sine',v=.2,to,t=0,dst}={}){if(!A)return;const s=A.currentTime+t,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.setValueAtTime(f,s);if(to)o.frequency.exponentialRampToValueAtTime(to,s+d);g.gain.setValueAtTime(.0001,s);g.gain.exponentialRampToValueAtTime(v,s+.008);g.gain.exponentialRampToValueAtTime(.0001,s+d);o.connect(g);g.connect(dst||out);o.start(s);o.stop(s+d+.02);}
let nb;const noise=()=>{if(!nb){nb=A.createBuffer(1,A.sampleRate,A.sampleRate);const x=nb.getChannelData(0);for(let i=0;i<x.length;i++)x[i]=Math.random()*2-1;}};function hiss(d,f,v,to,t=0,dst){if(!A)return;noise();const s=A.currentTime+t,b=A.createBufferSource(),q=A.createBiquadFilter(),g=A.createGain();b.buffer=nb;b.loop=true;q.type='bandpass';q.frequency.setValueAtTime(f,s);q.frequency.exponentialRampToValueAtTime(to||f,s+d);g.gain.setValueAtTime(v,s);g.gain.exponentialRampToValueAtTime(.0001,s+d);b.connect(q);q.connect(g);g.connect(dst||out);b.start(s);b.stop(s+d);}
const PEN=[0,2,4,7,9,12,14,16,19,21];
// Purring, as cats do it: about 23 pulses a second, 0.57 s breathing in and 0.58 s breathing out, the way out louder and
// a little faster. Each pulse rings in the throat and chest. The rings matter: a phone's speaker plays nothing below
// some 300 Hz, so the 23 Hz can only be heard as the rhythm of something higher. One buffer of three breaths, looped.
const ring=(x,at,n,sr,f,d,a)=>{const w=6.2832*f/sr,k=Math.exp(-1/(d*sr));let e=a;for(let i=0;i<n&&at+i<x.length;i++){x[at+i]+=e*Math.sin(w*i);e*=k;}};
export function purrWave(sr){const L=3*1.27,x=new Float32Array(Math.floor(L*sr));let seed=7;const r=()=>(seed=seed*16807%2147483647)/2147483647;
  for(let b=0;b<3;b++)for(const[t0,len,hz,amp,hi]of[[b*1.27,.57,23.2,.62,1.12],[b*1.27+.63,.58,24.6,1,1]]){let t=0;while(t<len){const u=t/len,env=Math.min(1,u*7,(1-u)*5)*amp*(.86+.28*r()),at=Math.floor((t0+t)*sr),n=Math.floor(.05*sr);
      ring(x,at,n,sr,92*hi,.016,env*.34);ring(x,at,n,sr,235*hi,.011,env*.5);ring(x,at,n,sr,440*hi,.009,env*.8);ring(x,at+3,n,sr,780*hi,.006,env*.6);ring(x,at+5,n,sr,1350*hi,.0035,env*.3);
      for(let i=0;i<.012*sr&&at+i<x.length;i++)x[at+i]+=(r()-.5)*env*.34*Math.exp(-i/(.004*sr));t+=(1/hz)*(.94+.12*r());}}
  let m=0;for(const v of x)m=Math.max(m,Math.abs(v));for(let i=0;i<x.length;i++)x[i]/=m;return x;}
let pur=null;export function purr(v){if(!A)return;if(!pur){if(v<=0)return;const sr=22050,x=purrWave(sr),buf=A.createBuffer(1,x.length,sr),b=A.createBufferSource(),g=A.createGain();buf.getChannelData(0).set(x);b.buffer=buf;b.loop=true;g.gain.value=0;b.connect(g);g.connect(out);b.start();pur=g;}pur.gain.setTargetAtTime(v*.95,A.currentTime,.18);}
// A voice: a buzzing throat whose pitch follows f, shaped by a mouth whose resonances follow F. am: rolled, like an r
const curve=(p,l,s,k=1)=>{p.setValueAtTime(l[0][1]*k,s+l[0][0]);for(const[t,v]of l.slice(1))p.linearRampToValueAtTime(v*k,s+t);};
function voice({f,a,F,v=.4,am,rough=0,breath=0,t=0}){if(!A)return;const s=A.currentTime+t+.01,end=a[a.length-1][0],o=A.createOscillator(),src=A.createGain(),env=A.createGain();o.type='sawtooth';curve(o.frequency,f,s);o.connect(src);
  const extra=[];if(rough){const m=A.createOscillator(),g=A.createGain();m.type='sawtooth';m.frequency.value=71;g.gain.value=rough*f[0][1];m.connect(g);g.connect(o.frequency);extra.push(m);}
  {const w=A.createOscillator(),g=A.createGain();w.frequency.value=6.3;g.gain.value=f[0][1]*.012;w.connect(g);g.connect(o.frequency);extra.push(w);}
  if(breath){noise();const b=A.createBufferSource(),g=A.createGain();b.buffer=nb;b.loop=true;g.gain.value=breath;b.connect(g);g.connect(src);extra.push(b);}
  let to=env;if(am){const g=A.createGain(),m=A.createOscillator(),d=A.createGain();g.gain.value=1-am[1]/2;m.type='sine';m.frequency.setValueAtTime(am[0],s);m.frequency.linearRampToValueAtTime(am[2]||am[0],s+end);d.gain.value=am[1]/2;m.connect(d);d.connect(g.gain);g.connect(env);to=g;extra.push(m);}
  F.forEach((l,i)=>{const q=A.createBiquadFilter(),g=A.createGain();q.type='bandpass';q.Q.value=[4,6,7][i]||6;curve(q.frequency,l,s);g.gain.value=[1.5,1.25,.7][i]||.5;src.connect(q);q.connect(g);g.connect(to);});
  env.gain.setValueAtTime(.0001,s);curve(env.gain,a,s,v);env.connect(out);for(const n of[o,...extra]){n.start(s);n.stop(s+end+.03);}}
// what a cat says: i, then the mouth opens to a, then closes to u
const MIAU=(d,k=1)=>[[[0,380*k],[d*.25,900*k],[d*.6,950*k],[d,420*k]],[[0,2500*k],[d*.25,1900*k],[d*.6,1500*k],[d,900*k]],[[0,3500*k],[d*.4,3300*k],[d,2700*k]]];
export const S={
  pick:n=>tone(520*2**(PEN[n%10]/12),.13,{type:'triangle',v:.17}),gold:()=>[0,4,7,12].forEach((k,i)=>tone(660*2**(k/12),.2,{type:'triangle',v:.16,t:i*.05})),
  paw:()=>{hiss(.022,3200,.05,2200);hiss(.02,2700,.035,2000,.035);},skid:()=>hiss(.3,2600,.1,1500),
  jump:()=>tone(260,.2,{to:620,v:.16}),slide:()=>hiss(.35,1800,.2,500),turn:()=>hiss(.25,700,.22,2200),bump:()=>{tone(130,.25,{to:50,type:'square',v:.2});hiss(.2,500,.5);},
  smash:()=>{hiss(.18,900,.4,300);tone(180,.12,{to:80,type:'square',v:.1});},power:()=>[0,5,9,12,17].forEach((k,i)=>tone(440*2**(k/12),.24,{type:'triangle',v:.15,t:i*.06})),
  near:()=>{hiss(.12,2400,.2,5200);tone(880,.1,{type:'triangle',to:1320,v:.12});},up:m=>[0,4,7,12].slice(0,m).forEach((k,i)=>tone(523*2**((k+m)/12),.2,{type:'triangle',v:.16,t:i*.055})),down:()=>tone(420,.16,{to:300,v:.07}),
  lost:m=>{for(let i=0;i<m;i++)tone(520-i*70,.2,{to:260-i*40,type:'triangle',v:.13,t:i*.07});},roll:()=>{hiss(1.2,190,.7,260);tone(70,1.1,{to:95,type:'square',v:.08});},whoosh:()=>{hiss(1.1,500,.35,1900);tone(300,1,{to:620,v:.05});},huff:()=>[0,.42,.84].forEach(t=>hiss(.22,900,.16,500,t)),
  thunder:()=>{hiss(1.6,140,.9,60);tone(60,1.2,{to:34,type:'sawtooth',v:.12,t:.05});},
  // at home
  // a spit, then air pressed out between tongue and palate: loud from 2 to 8 kHz, with a flutter in it
  hiss(){if(!A)return;noise();const s=A.currentTime,b=A.createBufferSource(),g=A.createGain(),fl=A.createGain(),l=A.createOscillator(),lg=A.createGain(),hp=A.createBiquadFilter();b.buffer=nb;b.loop=true;hp.type='highpass';hp.frequency.value=1500;b.connect(hp);
    for(const[f,q,v]of[[2300,1.6,.9],[4300,1.4,1.25],[7200,1.2,.8]]){const p=A.createBiquadFilter(),k=A.createGain();p.type='bandpass';p.Q.value=q;p.frequency.setValueAtTime(f*.8,s);p.frequency.linearRampToValueAtTime(f*1.08,s+.12);p.frequency.linearRampToValueAtTime(f*.86,s+1.05);k.gain.value=v;hp.connect(p);p.connect(k);k.connect(fl);}
    l.frequency.value=31;lg.gain.value=.16;l.connect(lg);lg.connect(fl.gain);fl.gain.value=.84;fl.connect(g);g.connect(out);g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(.6,s+.018);g.gain.linearRampToValueAtTime(.28,s+.07);g.gain.linearRampToValueAtTime(.46,s+.2);g.gain.linearRampToValueAtTime(.38,s+.7);g.gain.linearRampToValueAtTime(.0001,s+1.1);for(const n of[b,l]){n.start(s);n.stop(s+1.15);}},
  // tripping over something: the rolled little brrrt, a third of a second, going up
  brrt:()=>voice({f:[[0,330],[.1,360],[.3,560],[.4,640]],a:[[0,0],[.03,1],[.3,.95],[.4,0]],F:[[[0,420],[.4,620]],[[0,1500],[.4,2100]],[[0,2900],[.4,3300]]],am:[27,1,33],v:.5,breath:.1}),
  // nam nam nam: n with the mouth shut, a open, m shut again
  nam(k=1,t=0){const p=(.92+Math.random()*.16)*k;voice({t,f:[[0,360*p],[.07,430*p],[.2,350*p]],a:[[0,0],[.02,.35],[.05,.4],[.075,1],[.13,.95],[.16,.35],[.21,0]],F:[[[0,270],[.05,280],[.08,900],[.13,880],[.17,270],[.21,260]],[[0,1250],[.05,1300],[.08,1650],[.13,1500],[.17,1050],[.21,1000]],[[0,2600],[.08,3000],[.21,2500]]],v:.34});},
  // in somebody's arms against her will: loud, long, hoarse, with a last word
  protest(){voice({f:[[0,470],[.16,760],[.55,820],[.85,610],[1.05,430]],a:[[0,0],[.05,1],[.8,1],[1.05,0]],F:MIAU(1.05,1.02),v:.95,rough:.05,breath:.12});voice({t:1.45,f:[[0,520],[.12,700],[.32,640],[.55,400]],a:[[0,0],[.04,1],[.35,.9],[.55,0]],F:MIAU(.55),v:.8,rough:.07,breath:.12});voice({t:2.2,f:[[0,430],[.2,520],[.5,330]],a:[[0,0],[.05,.9],[.35,.7],[.5,0]],F:MIAU(.5,.95),v:.6,rough:.09});},
  growl:()=>{for(const f of[92,97])tone(f,.75,{type:'sawtooth',to:128,v:.07});tone(300,.5,{type:'sawtooth',to:430,v:.045,t:.55});},
  munch:()=>{hiss(.07,1500+Math.random()*900,.13,700);hiss(.05,1900,.07,900,.13);S.nam();},scratch:()=>{for(let i=0;i<4;i++)hiss(.09,2600,.16,1500,i*.13);},pat:()=>tone(210,.09,{to:120,v:.16}),
  shutter:()=>{hiss(.05,4200,.4,2500);hiss(.07,2600,.3,1500,.09);},slide1:()=>hiss(.22,900,.16,500),crash:()=>{hiss(.5,3800,.5,900);for(let i=0;i<7;i++)tone(1400+Math.random()*2200,.16,{type:'triangle',v:.07,t:i*.035+Math.random()*.03});tone(110,.2,{to:50,v:.3});},
  lick:()=>hiss(.13,2300+Math.random()*500,.05,3400),knead:()=>hiss(.12,700,.05,420),rub:()=>hiss(.5,1500,.05,900),dig:()=>{hiss(.2,2600,.13,1300);hiss(.12,3600,.05,2200,.05);},
  yawn:()=>voice({f:[[0,420],[.3,520],[.9,300]],a:[[0,0],[.12,.5],[.6,.45],[.95,0]],F:[[[0,500],[.35,1000],[.95,480]],[[0,1500],[.35,1500],[.95,950]],[[0,2800],[.95,2500]]],v:.13,breath:.7}),
  bell:()=>{for(const[t,f]of[[0,1318],[.34,1046]]){tone(f,.7,{type:'triangle',v:.13,t});tone(f*2.01,.4,{v:.04,t});}},
  sip:()=>{hiss(.42,2300,.06,3900);hiss(.1,900,.05,500,.42);},cup:()=>{tone(2350,.16,{type:'triangle',v:.07});tone(3420,.12,{type:'triangle',v:.045,t:.015});},
  click:()=>{tone(2600,.02,{type:'square',v:.12});tone(1900,.02,{type:'square',v:.1,t:.05});},
  scoop:()=>{hiss(.32,1900,.22,3300);hiss(.16,3100,.1,2100,.2);},drop:()=>{tone(150,.11,{to:80,v:.2});hiss(.2,900,.1,500,.02);},
  snore:()=>{voice({f:[[0,78],[1,92]],a:[[0,0],[.25,.8],[.8,1],[1,0]],F:[[[0,330],[1,480]],[[0,820],[1,1050]]],am:[19,.8,24],v:.16,breath:.5});hiss(.9,620,.035,380,1.25);},buy:()=>[0,4,7,12,16].forEach((k,i)=>tone(523*2**(k/12),.28,{type:'triangle',v:.13,t:i*.07})),shout:()=>{for(const f of[420,427])tone(f,.5,{type:'sawtooth',to:640,v:.07});tone(850,.45,{type:'square',to:1150,v:.03});},
  fall:()=>tone(700,1,{to:90,v:.2}),alarm:()=>[0,.16].forEach(t=>tone(740,.12,{type:'square',v:.07,t})),
  chatter(){for(let i=0;i<10;i++){hiss(.028,2400,.11,1300,i*.072);tone(880-i*9,.03,{type:'triangle',v:.06,to:500,t:i*.072});}}, // teeth at a bird she cannot reach
  meow(){const k=.93+Math.random()*.16,d=.5+Math.random()*.14;voice({f:[[0,430*k],[d*.3,640*k],[d*.6,590*k],[d,400*k]],a:[[0,0],[.05,1],[d*.65,.85],[d,0]],F:MIAU(d),v:.42,breath:.05});}
};
// ---- music: a sneaky little swing in C minor, 32 bars (A A B A), played by a small band that is put together
// from what is going on: the multiplier adds players, rooms change the instruments, she brings the brass.
const CHORD={cm:[0,3,7,10],fm:[5,8,12,15],g7:[7,11,14,17],ab:[8,12,15,19],do:[2,5,8,12],bb:[10,14,17,20],eb:[3,7,10,14]};
const _=null,A8=[[12,_,15,14,12,_,7,_],[8,_,7,_,3,_,_,_],[5,_,8,7,5,_,0,_],[2,_,5,_,7,_,11,_],[12,_,15,14,12,_,19,_],[20,_,19,_,15,_,12,_],[14,_,17,_,11,_,14,_],[12,_,_,7,12,_,_,_]],
  B8=[[17,_,17,15,12,_,8,_],[14,_,14,12,10,_,5,_],[15,_,15,14,10,_,7,_],[12,_,8,_,3,_,_,_],[14,_,17,_,20,_,17,_],[19,_,17,_,14,_,11,_],[12,_,15,_,19,_,24,_],[23,_,19,_,17,_,14,_]],
  AC=['cm','cm','fm','g7','cm','ab','g7','cm'],BC=['fm','bb','eb','ab','do','g7','cm','g7'],TUNE=[...A8,...A8,...B8,...A8],HARM=[...AC,...AC,...BC,...AC],hz=k=>261.63*2**(k/12);
let bus,echo;function band(){bus=A.createGain();bus.connect(mus);echo=A.createDelay(.6);echo.delayTime.value=.27;const f=A.createGain(),l=A.createBiquadFilter();f.gain.value=.26;l.type='lowpass';l.frequency.value=2200;bus.connect(l);l.connect(echo);echo.connect(f);f.connect(l);f.connect(mus);}
// one note: oscillator(s) through a filter that closes, with its own attack and length
function note(k,t,len,{type='triangle',v=.1,cut=0,q=1,a=.006,vib=0,oct=0}={}){const s=A.currentTime+t,o=A.createOscillator(),g=A.createGain();o.type=type;o.frequency.value=hz(k+12*oct);if(vib){o.frequency.setValueAtTime(hz(k+12*oct)*.985,s);o.frequency.linearRampToValueAtTime(hz(k+12*oct),s+.05);}
  g.gain.setValueAtTime(.0001,s);g.gain.linearRampToValueAtTime(v,s+a);g.gain.setTargetAtTime(vib?v*.6:.0001,s+a,vib?.2:len*.32);if(vib)g.gain.setTargetAtTime(.0001,s+len*.8,.03);
  if(cut){const f=A.createBiquadFilter();f.type='lowpass';f.Q.value=q;f.frequency.setValueAtTime(cut,s);f.frequency.exponentialRampToValueAtTime(cut*.35,s+len);o.connect(f);f.connect(g);}else o.connect(g);g.connect(bus);o.start(s);o.stop(s+len+.2);}
const hat=(t,v,d=.035)=>hiss(d,8200,v,7600,t,bus),brush=(t,v)=>hiss(.13,2600,v,1500,t,bus),kick=(t,v)=>tone(135,.16,{to:44,v,t,dst:bus}),bell=(k,t,v)=>{note(k,t,.7,{type:'sine',v,oct:1});note(k+7.02,t,.35,{type:'sine',v:v*.35,oct:2});};
let wind;function breeze(v){if(!A)return;if(!wind){if(!v)return;hiss(.01,500,.0002);const b=A.createBufferSource(),q=A.createBiquadFilter(),l=A.createOscillator(),lg=A.createGain();wind=A.createGain();wind.gain.value=0;b.buffer=nb;b.loop=true;q.type='bandpass';q.Q.value=1.6;q.frequency.value=520;l.frequency.value=.17;lg.gain.value=230;l.connect(lg);lg.connect(q.frequency);b.connect(q);q.connect(wind);wind.connect(out);b.start();l.start();}wind.gain.setTargetAtTime(v,A.currentTime,.5);}
// play: anything at all; rate: tempo; o.m multiplier, o.place 'home' or the room, o.near she is close, o.wild zoomies or robot
export function music(play,rate,o={}){if(!A||!play||!tunes||!on||A.state!=='running'){next=0;breeze(0);return;}if(!bus)band();
  const home=o.place==='home',e=(home?.33:.218)/rate;breeze(o.place==='roof'?.05:0);if(next<A.currentTime)next=A.currentTime+.05; // e: one eighth note
  while(next<A.currentTime+.2){const b8=step%8,bar=(step>>3)%32,t=next-A.currentTime,c=CHORD[HARM[bar]],mel=TUNE[bar][b8],m=home?0:o.m||1,sw=b8&1?0:0;
    if(home){ // a slow music box over soft chords
      if(mel!==null&&bar%16<8||mel!==null&&b8%4===0)bell(mel,t,.085);if(b8===0)for(const k of c.slice(0,3))note(k,t,2.6,{type:'triangle',v:.06,a:.12,oct:-1});if(b8===0||b8===4)note(c[b8?2:0],t,.9,{v:.13,oct:-2});if(b8%2===0&&bar%2)brush(t,.012);}
    else{
      // walking bass: root, third, fifth and a step into the next bar
      if(b8%2===0){const n=CHORD[HARM[(bar+1)%32]][0],w=[c[0],c[1],c[2],n+(n>c[2]?-1:1)][b8>>1];note(w>9?w-12:w,t,e*1.7,{type:'triangle',v:.16,oct:-2});note(w>9?w-12:w,t,e*.9,{type:'sawtooth',v:.075,cut:1100,oct:-1});}
      // swung brushes and hats
      if(b8%4===0)kick(t,m>1?.34:.22);if(b8%4===2)brush(t,.32);if(b8%2===0)hat(t,.11);else hat(t,.15);if(m>2&&b8===7)brush(t,.09);
      const box=o.place==='kids',cold=o.place==='roof',dark=o.place==='dark',wet=o.place==='bath';
      if(mel!==null){
        if(box||cold)bell(mel,t,.14);else if(dark)note(mel,t,e*2.2,{type:'sine',v:.2,vib:1});else note(mel,t,e*1.2,{type:'triangle',v:.24,oct:wet?1:0,cut:wet?1700:0}); // plucked by default
        if(m>3||o.wild)note(mel,t,e*1.5,{type:'square',v:.032,cut:2600,oct:1});if(m>1&&!dark)note(mel,t,e*1.6,{type:'square',v:.085,cut:2000,vib:1});}
      if(cold&&b8%2===0)hiss(.05,9500,.05,9000,t,bus); // sleigh bells
      if(m>1&&(b8===3||b8===6))for(const k of c.slice(1))note(k,t,e*.6,{type:'triangle',v:.045});
      if(m>4&&b8&1)note(c[(step>>1)%4],t,e*.6,{type:'sawtooth',v:.028,cut:3200,oct:1});
      if(o.near&&b8%2===0)note(c[0]+(b8%4?1:0),t,e*.8,{type:'sawtooth',v:.055,cut:700,oct:-1});
      if(o.wild)note(c[b8%4],t,e*.5,{type:'square',v:.03,cut:4000,oct:b8&4?2:1});}
    next+=e*(b8&1?.78:1.22);step++;}} // long-short: the swing
export const downbeat=()=>{step=0;next=0;};
