// What time it is outside. The room follows the clock of the phone: grey mornings, white noon, a red evening over the bay, the
// lamp at night. And the weather: most days are dry, some are wet, in winter it snows now and then. Same day, same weather for everybody.
import * as T from 'three';
import {canvasTex} from './walls.js';
const lerp=(a,b,t)=>a+(b-a)*t;
// hour, lamp, light from everywhere, light through the window, sky from the top down, how many lights are on across the bay
const DAY=[[0,'#ffd6a0','#7d7064','#3d545c',['#0b1626','#13263a','#2b3a44','#4a4038'],1],[5.8,'#ffd6a0','#7d7064','#3d545c',['#0b1626','#13263a','#2b3a44','#5a4a3c'],1],[7.6,'#f6dcb6','#a69c8d','#7a5a44',['#4f6f86','#8fa3a6','#e0b48a','#eaa56a'],.45],[9.5,'#ddd2be','#d9d3c5','#6d675a',['#6f9fc0','#a3c3d0','#d5dfd8','#e6e2cf'],0],
  [15.5,'#ddd2be','#d9d3c5','#74684e',['#6b9abb','#a0c0cc','#dbdccb','#ecd9b0'],0],[17.4,'#ffd09a','#9c826e','#8a4f2c',['#3f5878','#a0706a','#e08a4e','#f2b05a'],.5],[18.9,'#ffd6a0','#7d7064','#4a4a4e',['#13243a','#2c3a52','#6a4a4a','#a8623c'],1],[20.3,'#ffd6a0','#7d7064','#3d545c',['#0b1626','#13263a','#2b3a44','#5a4a3c'],1],[24,'#ffd6a0','#7d7064','#3d545c',['#0b1626','#13263a','#2b3a44','#4a4038'],1]];
const A=new T.Color(),B=new T.Color(),mix=(a,b,t)=>'#'+A.set(a).lerp(B.set(b),t).getHexString();
export function sky(h){let i=0;while(i<DAY.length-2&&DAY[i+1][0]<=h)i++;const a=DAY[i],b=DAY[i+1],t=Math.min(1,Math.max(0,(h-a[0])/(b[0]-a[0])));return{h,lamp:mix(a[1],b[1],t),amb:mix(a[2],b[2],t),beam:mix(a[3],b[3],t),sky:a[4].map((c,k)=>mix(c,b[4][k],t)),lights:lerp(a[5],b[5],t),day:h>8&&h<17.2};}
const hash=n=>{const s=Math.sin(n*127.1+31.7)*43758.5453;return s-Math.floor(s);};
export function weather(d){const n=Math.floor((d-d.getTimezoneOffset()*6e4)/864e5),m=d.getMonth(),r=hash(n),winter=m>10||m<2;return winter&&r<.12?'snow':r<(winter||m>8&&m<11||m===3?.34:m>4&&m<8?.05:.2)?'rain':'';}
// the bay as it looks at that hour
export function bay(q,wet){return canvasTex(384,460,(g,W,H)=>{let s=9;const rnd=(a=0,b=1)=>{s=s*16807%2147483647;return a+(b-a)*s/2147483647;},G=(y0,y1,...c)=>{const l=g.createLinearGradient(0,y0,0,y1);c.forEach((k,i)=>l.addColorStop(i/(c.length-1),k));g.fillStyle=l;g.fillRect(0,y0,W,y1-y0);},Y=H*.62;
  const c=wet?q.sky.map(k=>mix(k,q.lights>.6?'#1b242c':'#8a9296',.62)):q.sky;G(0,Y,...c);const dark=q.lights;
  if(!wet&&dark>.6){g.fillStyle='rgba(255,255,240,.8)';for(let i=0;i<34;i++)g.fillRect(rnd(0,W),rnd(0,Y*.6),2,2);g.fillStyle='#f1e6c8';g.beginPath();g.arc(W*.7,H*.2,18,0,7);g.fill();}
  if(!wet&&dark<=.6){const u=Math.min(1,Math.max(0,(q.h-6.5)/11.5)),x=W*(.1+.8*u),y=Y*(1-.86*Math.sin(u*Math.PI));const r=g.createRadialGradient(x,y,6,x,y,90);r.addColorStop(0,'rgba(255,246,214,.95)');r.addColorStop(.18,'rgba(255,232,170,.55)');r.addColorStop(1,'rgba(255,220,150,0)');g.fillStyle=r;g.fillRect(0,0,W,Y);
    for(let i=0;i<5;i++){const cx=rnd(0,W),cy=rnd(Y*.12,Y*.55);g.fillStyle=`rgba(255,252,244,${rnd(.2,.45)})`;for(let k=0;k<6;k++){g.beginPath();g.ellipse(cx+rnd(-34,34),cy+rnd(-5,5),rnd(14,30),rnd(5,10),0,0,7);g.fill();}}}
  const hill=(f,col)=>{g.fillStyle=col;g.beginPath();g.moveTo(0,Y);for(let i=0;i<=24;i++)g.lineTo(i*W/24,f(i*W/24));g.lineTo(W,Y);g.fill();},h1=x=>Y-46-20*Math.sin(x*.019)-9*Math.sin(x*.061),h2=x=>Y-24-12*Math.sin(x*.027+2)-5*Math.sin(x*.09);
  hill(h1,mix('#6f8590','#0d151c',dark));hill(h2,mix('#7f8a78','#101a20',dark));
  for(let i=0;i<150;i++){const x=rnd(0,W),y=rnd(h2(x)+4,Y-3);g.fillStyle=dark>.35?['#ffd68a','#ffc05a','#fff0cc'][i%3]:['#e9e2d2','#d8c6aa','#c98f6a','#f4efe4'][i%4];g.globalAlpha=dark>.35?rnd(.35,1):.8;const z=dark>.35?2.2:3.4;g.fillRect(x,y,z,z);}g.globalAlpha=1;
  G(Y,H,mix(mix(c[3],'#5f8a96',.55),'#1c2a34',dark),mix('#3f6a76','#0a141d',dark));for(let i=0;i<44;i++){g.fillStyle=dark>.35?`rgba(255,200,120,${rnd(.05,.24)})`:`rgba(255,255,250,${rnd(.05,.22)})`;if(dark>.35)g.fillRect(rnd(0,W),Y+2,rnd(1.5,3.4),rnd(16,96));else g.fillRect(rnd(0,W),rnd(Y+4,H),rnd(14,46),1.6);}
  // the ferry to Karşıyaka
  {const x=W*(.2+.6*((q.h*1.7)%1)),y=Y+16;g.fillStyle=mix('#f2efe6','#3a4148',dark);g.fillRect(x-22,y-7,44,7);g.fillRect(x-13,y-13,24,6);g.fillStyle=mix('#b5362a','#4a1f1c',dark);g.fillRect(x-22,y-1,44,3);g.fillRect(x+3,y-20,5,7);if(dark>.35){g.fillStyle='#ffd68a';for(let i=0;i<6;i++)g.fillRect(x-18+i*7,y-5,2.4,2.4);}}
});}
