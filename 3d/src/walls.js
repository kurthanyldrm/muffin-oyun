// The flat itself: colours of every room and the drawings on its floors and walls. An ordinary apartment in İzmir, some time
// ago: finger parquet, walls in oil paint up to the shoulder and whitewash above, brown-and-orange wallpaper in the good room.
import * as T from 'three';
import {OPT,CEIL} from './light.js';
// wall: which drawing, wood: skirting and cornice, lamp: light of the wall lamps, amb: light from everywhere, dark: the far end
const LIT={lamp:'#ffe0b6',amb:'#706862',rim:'#cbb89a',dark:'#120d09'};
export const THEMES=[
 {name:'Antre',wall:'grey',floor:'laminate',wood:'#ddd8cf',...LIT},
 {name:'Misafir odası',wall:'ovals',floor:'mosaic',wood:'#5a341e',...LIT,lamp:'#ffdcae'},
 {name:'Yatak odaları',wall:'roses',floor:'mosaic',wood:'#e2d8c4',...LIT},
 {name:'Arka koridor',wall:'boards',floor:'mosaic',wood:'#5e3a20',...LIT,lamp:'#ffd8a6'},
 {name:'Mutfak',room:'kitchen',wall:'tiles',floor:'cement',wood:'#d9cfba',...LIT,lamp:'#ffe9cc',amb:'#7a7672'},
 {name:'Banyo: kaygan!',room:'bath',wall:'pink',floor:'octagon',wood:'#efe9df',...LIT,lamp:'#fff3e2',amb:'#84807e'},
 {name:'Elektrikler gitti!',room:'dark',wall:'paint',floor:'mosaic',wood:'#4a3020',lamp:'#0a0c12',amb:'#3c4a5e',rim:'#8fa2b8',dark:'#04060a'},
 {name:'Çocuk odası',room:'kids',wall:'kids',floor:'mosaic',wood:'#e8dfcc',...LIT,lamp:'#ffdcaa',amb:'#776a5c'},
 {name:'Dama çıktın!',room:'roof',open:1,wall:'paint',floor:'terrace',wood:'#8a5a42',lamp:'#ffcf94',amb:'#56616e',rim:'#a9b8c4',dark:'#0c1420'}];
export const HOME_THEME={wall:'grey',floor:'laminate',wood:'#e2ded6',trim:'#e9e5dc',ceil:'#aeaaa3',...LIT,lamp:'#ffd6a0',amb:'#7d7064'};
export const themeOf=d=>d.room?4+['kitchen','bath','dark','kids','roof'].indexOf(d.room):Math.floor(d.start/650)%4;

export function canvasTex(w,h,draw){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=OPT.lite?2:4;return t;}
let seed=1;const rnd=(a=0,b=1)=>{seed=seed*16807%2147483647;return a+(b-a)*seed/2147483647;},rgb=(c,k=1)=>{const v=[1,3,5].map(i=>Math.min(255,parseInt(c.slice(i,i+2),16)*k|0));return`rgb(${v})`;};
const mix=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
// uneven light and dirt: big soft patches, then specks
function wear(g,x,y,w,h,n=26,a=.05,dark='60,40,20',light='255,248,225'){for(let i=0;i<n;i++){const q=rnd(40,170),cx=x+rnd()*w,cy=y+rnd()*h;for(const dx of[-g.canvas.width,0,g.canvas.width]){const e=g.createRadialGradient(cx+dx,cy,0,cx+dx,cy,q),c=i%2?dark:light;e.addColorStop(0,`rgba(${c},${rnd(.3,1)*a})`);e.addColorStop(1,`rgba(${c},0)`);g.fillStyle=e;g.fillRect(Math.max(x,cx+dx-q),Math.max(y,cy-q),2*q,Math.min(y+h,cy+q)-Math.max(y,cy-q));}}}
function specks(g,x,y,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=i%2?`rgba(50,34,20,${rnd()*a})`:`rgba(255,250,235,${rnd()*a})`;g.fillRect(x+rnd()*w,y+rnd()*h,rnd(1,2.6),rnd(1,2.6));}}
// wide laminate boards the way they lie in the flat where Muffin really lives: grey-beige oak, long grain that flows round
// the odd knot, boards laid with their ends out of step. Both the picture and its relief ask here where the boards are
const BOARDS=16,boards=function*(W){const w=W/BOARDS,L=W/3;for(let i=0;i<BOARDS;i++)for(let j=0;j<3;j++)yield[i*w,(j+[0,.52,.2,.74,.38,.9,.12,.63][i%8])*L,w,L,i,j];};
// ---- floors, 8.8 m square and seamless, a few rows at a time
const FLOOR={
  *laminate(g,W){const tones=['#aba7a2','#a19c97','#b2aea9','#99948e','#a8a29b','#9f9a95'],c=document.createElement('canvas'),q=c.getContext('2d'),u=W/1024;
    for(const[x,y,w,L,i,j]of boards(W)){if(j===0)yield;c.width=Math.ceil(w);c.height=Math.ceil(L);q.fillStyle=rgb(tones[rnd(0,6)|0],rnd(.95,1.05));q.fillRect(0,0,w,L);
      // the heart of the tree: arches one inside the other, off the middle of the board
      const hx=rnd(.25,.75)*w,hy=rnd(.15,.85)*L,up=rnd()<.5?-1:1,heart=rnd()<.6,bend=(a,b)=>heart?0:Math.sin(b/L*6.3+a*.07)*2.4*u;
      for(let k=0;k<70;k++){const a=rnd(0,w),d=rnd()<.62;q.strokeStyle=d?`rgba(98,84,68,${rnd(.05,.26)})`:`rgba(232,226,214,${rnd(.05,.2)})`;q.lineWidth=rnd(.5,1.7)*u;q.beginPath();const y0=rnd(-.2,.7)*L,y1=y0+rnd(.3,1)*L;for(let b=y0;b<=y1;b+=L/14){const t=heart?Math.exp(-(((b-hy)/(L*.2))**2)):0;q.lineTo(a+bend(a,b)+Math.sign(a-hx||1)*t*(w*.2)*Math.exp(-Math.abs(a-hx)/(w*.3)),b);}q.stroke();}
      if(heart)for(let k=0;k<7;k++){const r=(k+1)*w*.055;q.strokeStyle=`rgba(94,80,64,${rnd(.1,.24)})`;q.lineWidth=rnd(.6,1.4)*u;q.beginPath();for(let t=-1;t<=1.001;t+=.1)q.lineTo(hx+t*r*1.25,hy+up*(-L*.1-k*L*.034+t*t*L*(.17+k*.02)));q.stroke();}
      if(rnd()<.22){const a=rnd(.2,.8)*w,b=rnd(.1,.9)*L;for(let k=5;k>0;k--){q.fillStyle=`rgba(74,60,46,${.04+.04*(5-k)})`;q.beginPath();q.ellipse(a,b,k*1.5*u,k*4.6*u,0,0,7);q.fill();}}
      q.fillStyle='rgba(52,42,32,.62)';q.fillRect(0,0,i%4===2?2.6*u:1.2*u,L);q.fillRect(0,0,w,1.5*u);q.fillStyle='rgba(255,250,240,.2)';q.fillRect(i%4===2?2.6*u:1.2*u,0,1,L);if(i%4===1){q.fillStyle='rgba(52,42,32,.62)';q.fillRect(w-2.4*u,0,2.6*u,L);} // the joint between two lanes shows a little more
      for(const o of[-W,0])if(y+o<W&&y+o+L>0)g.drawImage(c,x,y+o,w+.5,L+.5);}
    wear(g,0,0,W,W,18,.05,'70,60,50','255,252,246');},
  // finger parquet: five short fingers to a square, every other square turned
  *mosaic(g,W){const n=16,c=W/n,f=c/5,tones=['#b58550','#a87642','#c09058','#9a6a3a','#ad7d49','#b98a56','#8f6035'];
    for(let y=0;y<n;y++){yield;for(let x=0;x<n;x++){const flip=(x+y)&1,sq=rnd(.93,1.05);for(let i=0;i<5;i++){const t=tones[rnd(0,7)|0],k=sq*rnd(.88,1.08),a=flip?x*c:x*c+i*f,b=flip?y*c+i*f:y*c,w=flip?c:f,h=flip?f:c;g.fillStyle=rgb(t,k);g.fillRect(a,b,w+.5,h+.5);
          for(let j=0;j<3;j++){g.fillStyle=`rgba(${j%2?'70,40,16':'255,226,170'},${rnd(.04,.17)})`;if(flip)g.fillRect(a,b+rnd(1,f-2),c,rnd(.7,1.6));else g.fillRect(a+rnd(1,f-2),b,rnd(.7,1.6),c);}
          g.fillStyle='rgba(48,26,10,.42)';if(flip)g.fillRect(a,b,c,1);else g.fillRect(a,b,1,c);}
        g.fillStyle='rgba(36,20,8,.55)';g.fillRect(x*c,y*c,c,1.4);g.fillRect(x*c,y*c,1.4,c);}}
    for(const q of[1,3,5,7]){const x=q*W/8;g.fillStyle='#4a2c18';g.fillRect(x-4*W/1024,0,8*W/1024,W);g.fillStyle='rgba(226,190,130,.35)';g.fillRect(x-4*W/1024,0,1.2,W);g.fillRect(x+3*W/1024,0,1.2,W);}},
  // patterned cement tiles, four to a rosette
  *cement(g,W){const c=W/8,q=document.createElement('canvas');q.width=q.height=c;const t=q.getContext('2d'),B='#e4d8bd',K='#2d2a28',O='#b8762c',P='#3f6468',h=c/2;
    t.fillStyle=B;t.fillRect(0,0,c,c);const arc=(x,y,r,col,w)=>{t.beginPath();t.arc(x,y,r,0,7);if(w){t.strokeStyle=col;t.lineWidth=w;t.stroke();}else{t.fillStyle=col;t.fill();}};
    for(const[x,y]of[[0,0],[c,0],[0,c],[c,c]]){arc(x,y,c*.46,P);arc(x,y,c*.36,B);arc(x,y,c*.29,O);arc(x,y,c*.13,K);}
    t.save();t.translate(h,h);for(let i=0;i<8;i++){t.rotate(Math.PI/4);t.beginPath();t.moveTo(0,0);t.quadraticCurveTo(c*.09,-c*.14,0,-c*(i%2?.23:.33));t.quadraticCurveTo(-c*.09,-c*.14,0,0);t.fillStyle=i%2?O:K;t.fill();}t.restore();arc(h,h,c*.05,B);
    for(let y=0;y<8;y++){yield;for(let x=0;x<8;x++){g.drawImage(q,x*c,y*c);g.fillStyle=`rgba(${rnd()<.5?'40,28,16':'255,244,220'},${rnd(.0,.13)})`;g.fillRect(x*c,y*c,c,c);g.strokeStyle='rgba(40,32,24,.5)';g.lineWidth=1.6;g.strokeRect(x*c,y*c,c,c);}}wear(g,0,0,W,W,20,.08);lanes(g,W);},
  *octagon(g,W){const c=W/32,k=c*.29;g.fillStyle='#8f8a82';g.fillRect(0,0,W,W);for(let y=0;y<32;y++){if(y%4===0)yield;for(let x=0;x<32;x++){const a=x*c,b=y*c;g.fillStyle=rgb('#e9e4da',rnd(.92,1.03));g.beginPath();g.moveTo(a+k,b+1);g.lineTo(a+c-k,b+1);g.lineTo(a+c-1,b+k);g.lineTo(a+c-1,b+c-k);g.lineTo(a+c-k,b+c-1);g.lineTo(a+k,b+c-1);g.lineTo(a+1,b+c-k);g.lineTo(a+1,b+k);g.fill();g.save();g.translate(a,b);g.rotate(.7854);g.fillStyle='#3a3431';g.fillRect(-k*.62,-k*.62,k*1.24,k*1.24);g.restore();}}lanes(g,W,'#7d3b3a');},
  // the flat roof: worn terracotta squares, patched with cement
  *terrace(g,W){const n=16,c=W/n;g.fillStyle='#7d766c';g.fillRect(0,0,W,W);for(let y=0;y<n;y++){yield;for(let x=0;x<n;x++){g.fillStyle=rgb(['#a5573c','#b06445','#97503a','#ab5f42'][rnd(0,4)|0],rnd(.84,1.06));g.fillRect(x*c+2,y*c+2,c-4,c-4);g.fillStyle=`rgba(255,220,190,${rnd(.03,.12)})`;g.fillRect(x*c+4,y*c+3,c-9,2);}}wear(g,0,0,W,W,46,.2,'50,44,38','190,184,170');specks(g,0,0,W,W,1600,.18);lanes(g,W,'#d9d0bf');}};
const lanes=(g,W,c='#5b2a1c')=>{for(const q of[1,3,5,7]){g.fillStyle=c;g.globalAlpha=.8;g.fillRect(q*W/8-3*W/1024,0,6*W/1024,W);g.globalAlpha=1;}};
// ---- how the floors feel to the light: red and green say which way a spot leans, blue how much it shines. No finger of the
// parquet lies quite level with the next one, so the lamps break up in it; tiles have soft edges and dull joints
const lean=(x,y,gl)=>`rgb(${Math.round(127.5+x*127)},${Math.round(127.5+y*127)},${Math.round(gl*255)})`;
const slab=(g,x,y,w,h,tx,ty,gl,e,k)=>{g.fillStyle=lean(tx,ty,gl);g.fillRect(x,y,w+.5,h+.5);for(const[a,b,c,d,u,v]of[[x,y,w,e,0,k],[x,y+h-e,w,e,0,-k],[x,y,e,h,-k,0],[x+w-e,y,e,h,k,0]]){g.fillStyle=lean(tx+u,ty+v,gl*.7);g.fillRect(a,b,c,d);}};
const RELIEF={
  *laminate(g,W){for(const[x,y,w,L,,j]of boards(W)){if(j===0)yield;const a=rnd(-.018,.018),b=rnd(-.018,.018),k=rnd(.14,.26);for(const o of[-W,0])if(y+o<W&&y+o+L>0){slab(g,x,y+o,w,L,a,b,k,1.3,.4);for(let i=0;i<9;i++){g.fillStyle=lean(a+rnd(-.09,.09),b,k*rnd(.6,1));g.fillRect(x+rnd(3,w-4),y+o+rnd(0,.5)*L,1.3,rnd(.2,.5)*L);}}}},
  *mosaic(g,W){const n=16,c=W/n,f=c/5;for(let y=0;y<n;y++){if(y%3===0)yield;for(let x=0;x<n;x++){const flip=(x+y)&1,bx=rnd(-.02,.02),by=rnd(-.02,.02);for(let i=0;i<5;i++)slab(g,flip?x*c:x*c+i*f,flip?y*c+i*f:y*c,flip?c:f,flip?f:c,bx+rnd(-.05,.05),by+rnd(-.05,.05),rnd(.5,1),1.3,.34);}}for(const q of[1,3,5,7]){g.fillStyle=lean(0,0,.35);g.fillRect(q*W/8-4*W/1024,0,8*W/1024,W);}},
  *cement(g,W){const c=W/8;for(let y=0;y<8;y++){if(y%3===0)yield;for(let x=0;x<8;x++)slab(g,x*c,y*c,c,c,rnd(-.02,.02),rnd(-.02,.02),rnd(.35,.6),2.2,.4);}},
  *octagon(g,W){const c=W/32,k=c*.29;g.fillStyle=lean(0,0,.08);g.fillRect(0,0,W,W);const oct=(a,b,e)=>{g.beginPath();g.moveTo(a+k,b+e);g.lineTo(a+c-k,b+e);g.lineTo(a+c-e,b+k);g.lineTo(a+c-e,b+c-k);g.lineTo(a+c-k,b+c-e);g.lineTo(a+k,b+c-e);g.lineTo(a+e,b+c-k);g.lineTo(a+e,b+k);g.closePath();g.fill();};
    for(let y=0;y<32;y++){if(y%6===0)yield;for(let x=0;x<32;x++){const a=x*c,b=y*c,tx=rnd(-.025,.025),ty=rnd(-.025,.025);g.save();oct(a,b,1);g.clip();slab(g,a,b,c,c,tx,ty,1,2.4,.42);g.restore();g.save();g.translate(a,b);g.rotate(.7854);g.fillStyle=lean(0,0,.9);g.fillRect(-k*.62,-k*.62,k*1.24,k*1.24);g.restore();}}},
  *terrace(g,W){const n=16,c=W/n;g.fillStyle=lean(0,0,.02);g.fillRect(0,0,W,W);for(let y=0;y<n;y++){if(y%3===0)yield;for(let x=0;x<n;x++){slab(g,x*c+2,y*c+2,c-4,c-4,rnd(-.03,.03),rnd(-.03,.03),rnd(.1,.28),3,.4);for(let i=0;i<7;i++){g.fillStyle=lean(rnd(-.3,.3),rnd(-.3,.3),.1);g.fillRect(x*c+rnd(4,c-8),y*c+rnd(4,c-8),2.4,2.4);}}}}};
export function reliefJob(th,g,W){seed=55;return RELIEF[th.floor](g,W);}
export const reliefTex=draw=>{const t=canvasTex(1024,1024,draw);t.colorSpace=T.NoColorSpace;t.anisotropy=2;return t;};
export const BIG=()=>OPT.lite?512:1024;
export function floorJob(th,g,W){seed=77;return FLOOR[th.floor](g,W);}
// ---- walls: 2.9 m wide, floor to ceiling
const H=1024,Y=m=>H*(1-m/CEIL); // height in metres to a row of the picture
const skirt=(g,W,c,h=.32)=>{g.fillStyle=c;g.fillRect(0,Y(h),W,H-Y(h));g.fillStyle='rgba(255,240,210,.22)';g.fillRect(0,Y(h),W,3);g.fillStyle='rgba(0,0,0,.35)';g.fillRect(0,Y(h)-4,W,4);};
const plaster=(g,W,c,y0=0,y1=H)=>{g.fillStyle=c;g.fillRect(0,y0,W,y1-y0);wear(g,0,y0,W,y1-y0,30,.09);specks(g,0,y0,W,y1-y0,2600,.07);};
const WALL={
  // dark grey, rolled on by hand: hers, as it really is
  grey(g,W){g.fillStyle='#75706a';g.fillRect(0,0,W,H);wear(g,0,0,W,H,14,.035);specks(g,0,0,W,H,5200,.035);skirt(g,W,'#e2ded6',.32);},
  // for the living room only: green damask of leaves, and a warm plain wash with a stencilled border
  leaves(g,W){g.fillStyle='#4f6a5a';g.fillRect(0,0,W,H);for(let r=0;r<15;r++)for(let c=0;c<5;c++){const x=(c+(r&1?.5:0)+.25)*W/4.5,y=r*H/14.2;g.save();g.translate(x,y);g.strokeStyle='#8aa287';g.lineWidth=3;g.beginPath();g.moveTo(0,44);g.quadraticCurveTo(6,10,0,-30);g.stroke();for(let i=0;i<4;i++)for(const s of[-1,1]){g.fillStyle=(i+s)&1?'#7d9a80':'#96ad8c';g.save();g.translate(0,30-i*18);g.rotate(s*(.9-.1*i));g.beginPath();g.ellipse(s*17,0,17-i*1.6,6.4,0,0,7);g.fill();g.restore();}g.fillStyle='#d9b36a';g.beginPath();g.arc(0,-34,5.5,0,7);g.fill();g.restore();}wear(g,0,0,W,H,26,.08);skirt(g,W,'#3a4a3e',.4);},
  sunny(g,W){plaster(g,W,'#e0b35c');const y=Y(1.3);g.fillStyle='#c98f3e';g.fillRect(0,y,W,H-y);wear(g,0,y,W,H-y,20,.1);for(let i=0;i<8;i++){const x=(i+.5)*W/8;for(const[a,b,c]of[[0,-24,'#a5472c'],[-16,-14,'#2f5358'],[16,-14,'#2f5358']]){g.fillStyle=c;g.beginPath();g.ellipse(x+a,y+b,7,11,a*.03,0,7);g.fill();}}g.fillStyle='#8f3a26';g.fillRect(0,y-4,W,6);g.fillRect(0,y-44,W,4);skirt(g,W,'#7a4a24',.36);},
  // oil paint to the shoulder, so that children and cats can be wiped off it, whitewash above, two thin lines between
  paint(g,W){const y=Y(2.25);plaster(g,W,'#ddcfae',0,y);g.fillStyle='#7d9682';g.fillRect(0,y,W,H-y);wear(g,0,y,W,H-y,24,.1,'30,44,34','226,238,220');for(let i=0;i<60;i++){g.fillStyle=`rgba(${i%2?'255,255,240':'30,50,38'},${rnd(.02,.06)})`;g.fillRect(rnd(0,W),y+rnd(0,H-y),rnd(1,3),rnd(30,150));}
    g.fillStyle='#5a2c1c';g.fillRect(0,y-5,W,9);g.fillRect(0,y-19,W,4);skirt(g,W,'#5e3a22');},
  // the good room: big ovals in brown and orange
  ovals(g,W){g.fillStyle='#c9a66c';g.fillRect(0,0,W,H);const cw=W/3,ch=H/8.5;for(let r=-1;r<10;r++)for(let c=-1;c<4;c++){const x=c*cw+(r&1?cw/2:0)+cw/2,y=r*ch*.98+ch*.4,e=(a,b,col)=>{g.fillStyle=col;g.beginPath();g.ellipse(x,y,a,b,0,0,7);g.fill();};e(cw*.47,ch*.92,'#9a6d3e');e(cw*.4,ch*.8,'#bd8c4c');e(cw*.31,ch*.62,'#d3b680');e(cw*.21,ch*.42,'#a8703a');e(cw*.1,ch*.2,'#80522c');}
    wear(g,0,0,W,H,30,.09);specks(g,0,0,W,H,1500,.05);g.fillStyle='rgba(40,20,8,.18)';g.fillRect(0,0,2,H);skirt(g,W,'#5a341e',.4);},
  roses(g,W){g.fillStyle='#d8d3bd';g.fillRect(0,0,W,H);for(let x=0;x<W;x+=W/6){g.fillStyle='rgba(116,138,132,.36)';g.fillRect(x,0,W/12,H);g.fillStyle='rgba(116,138,132,.7)';g.fillRect(x-3,0,2,H);g.fillRect(x+W/12+1,0,2,H);}
    for(let r=0;r<14;r++)for(let c=0;c<6;c++){const x=(c+.75)*W/6,y=r*H/14+(c&1)*H/28+20;g.strokeStyle='#6d7f5c';g.lineWidth=2.4;g.beginPath();g.moveTo(x-4,y+22);g.quadraticCurveTo(x+8,y+8,x,y);g.stroke();for(const[a,b]of[[-9,12],[9,14]]){g.fillStyle='#7c8f68';g.beginPath();g.ellipse(x+a,y+b,7,3.4,a*.07,0,7);g.fill();}for(let i=0;i<6;i++){g.fillStyle=['#a8483f','#c06a5a','#8f3a35'][i%3];g.beginPath();g.arc(x+Math.cos(i*1.05)*(i<5?4.6:0),y+Math.sin(i*1.05)*(i<5?4.6:0),4.7,0,7);g.fill();}}
    wear(g,0,0,W,H,30,.09);skirt(g,W,'#e2d8c4',.4);},
  boards(g,W){const y=Y(3.4),n=8,w=W/n;plaster(g,W,'#dccba6',0,y);for(let i=0;i<n;i++){g.fillStyle=rgb('#9a6335',rnd(.86,1.1));g.fillRect(i*w,y,w,H-y);for(let k=0;k<16;k++){g.fillStyle=`rgba(${k%2?'60,30,10':'255,214,150'},${rnd(.04,.14)})`;g.fillRect(i*w+rnd(3,w-3),y,rnd(.8,2.2),H-y);}for(let k=0;k<2;k++){const a=i*w+rnd(14,w-14),b=rnd(y+30,H-40);g.fillStyle='rgba(66,32,12,.6)';g.beginPath();g.ellipse(a,b,4,7,0,0,7);g.fill();}g.fillStyle='rgba(30,14,4,.75)';g.fillRect(i*w,y,3,H-y);g.fillStyle='rgba(255,220,160,.2)';g.fillRect(i*w+3,y,2,H-y);}
    g.fillStyle='#6a4024';g.fillRect(0,y-14,W,16);g.fillStyle='rgba(255,226,170,.25)';g.fillRect(0,y-14,W,3);skirt(g,W,'#4f3019',.36);},
  tiles(g,W){const y=Y(3.5),c=W/8;plaster(g,W,'#e0d6bd',0,y);for(let r=0,b=y;b<H;r++,b+=c)for(let i=0;i<8;i++){g.fillStyle=rgb('#e6e0d0',rnd(.93,1.03));g.fillRect(i*c,b,c,c);const x=i*c+c/2,m=b+c/2;if((r*3+i*5)%16===7){g.fillStyle='#a8602c';for(let k=0;k<5;k++){g.save();g.translate(x,m+14);g.rotate((k-2)*.34);g.fillRect(-1,-34,2,34);g.beginPath();g.ellipse(0,-34,3.6,8,0,0,7);g.fill();g.restore();}}g.fillStyle='rgba(255,255,255,.35)';g.fillRect(i*c+4,b+4,c-12,2.5);g.strokeStyle='#a49a86';g.lineWidth=2.6;g.strokeRect(i*c,b,c,c);}
    g.fillStyle='#8f5a34';g.fillRect(0,y,W,c*.36);g.strokeStyle='#a49a86';g.lineWidth=2;for(let i=0;i<4;i++)g.strokeRect(i*2*c,y,2*c,c*.36);wear(g,0,y,W,H-y,16,.08);},
  pink(g,W){const y=Y(3.9),c=W/8;plaster(g,W,'#e6ddcf',0,y);for(let b=y;b<H;b+=c)for(let i=0;i<8;i++){g.fillStyle=rgb('#c89a92',rnd(.93,1.05));g.fillRect(i*c,b,c,c);g.fillStyle='rgba(255,246,238,.32)';g.fillRect(i*c+4,b+4,c-12,2.5);g.strokeStyle='#e0d2c4';g.lineWidth=2.6;g.strokeRect(i*c,b,c,c);}g.fillStyle='#6e2f33';g.fillRect(0,y,W,c*.42);g.strokeStyle='#e0d2c4';for(let i=0;i<8;i++)g.strokeRect(i*c,y,c,c*.42);wear(g,0,y,W,H-y,16,.08);},
  // a child has been at it with crayons, and somebody measures how tall it gets
  kids(g,W){plaster(g,W,'#d9cf9f');g.fillStyle='#9fb3b0';g.fillRect(0,Y(1.2),W,H-Y(1.2));wear(g,0,Y(1.2),W,H-Y(1.2),12,.1);g.fillStyle='#e8dfcc';g.fillRect(0,Y(1.2)-10,W,10);
    const pen=(col,w,f)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap='round';g.beginPath();f();g.stroke();};const cx=130,cy=Y(2.0);pen('#a8372c',4,()=>{g.arc(cx,cy,30,0,6.1);g.moveTo(cx-24,cy-20);g.lineTo(cx-30,cy-50);g.lineTo(cx-6,cy-30);g.moveTo(cx+8,cy-30);g.lineTo(cx+30,cy-50);g.lineTo(cx+26,cy-18);g.moveTo(cx-10,cy-6);g.lineTo(cx-10,cy-2);g.moveTo(cx+12,cy-6);g.lineTo(cx+12,cy-2);g.moveTo(cx-10,cy+10);g.quadraticCurveTo(cx,cy+20,cx+12,cy+9);for(const s of[-1,1])for(const k of[-4,3,10]){g.moveTo(cx+s*18,cy+4);g.lineTo(cx+s*46,cy+k);}});
    pen('#35607a',4,()=>{for(let i=0;i<40;i++)g.lineTo(220+i*3.4,cy+18+Math.sin(i*1.1)*16-(i%7));});pen('#c98a24',4,()=>{g.arc(318,cy-66,16,0,6.3);for(let i=0;i<8;i++){g.moveTo(318+Math.cos(i*.785)*22,cy-66+Math.sin(i*.785)*22);g.lineTo(318+Math.cos(i*.785)*33,cy-66+Math.sin(i*.785)*33);}});
    pen('#5b4a3a',2.5,()=>{g.moveTo(452,Y(3.1));g.lineTo(452,Y(1.3));for(let i=0;i<9;i++){g.moveTo(452,Y(1.3+i*.2));g.lineTo(452+(i%3?12:24),Y(1.3+i*.2));}});skirt(g,W,'#e8dfcc',.3);}};
export const wallTex=k=>{seed=31;return canvasTex(512,H,g=>WALL[k](g,512));};
// ---- pictures: the photograph, a travel poster of the clock tower, and the view over the bay at night
export const artTex=img=>canvasTex(1536,512,g=>{const sky=(x,...c)=>{const q=g.createLinearGradient(0,0,0,512);c.forEach((k,i)=>q.addColorStop(i/(c.length-1),k));g.fillStyle=q;g.fillRect(x,0,512,512);};g.fillStyle='#6b655c';g.fillRect(0,0,512,512);if(img)g.drawImage(img,0,0,512,512);
  {sky(512,'#e6cf9a','#e2b36a','#d8894a');const x=768;g.fillStyle='#f3e4bd';g.beginPath();g.arc(x+120,150,54,0,7);g.fill();g.fillStyle='#2f5f68';g.fillRect(512,372,512,60);g.fillStyle='#24474f';for(let i=0;i<9;i++)g.fillRect(530+i*56,384+(i%3)*14,34,4);
    g.fillStyle='#5b3320';g.fillRect(x-62,330,124,106);g.fillRect(x-38,196,76,140);g.fillRect(x-28,120,56,80);g.beginPath();g.arc(x,120,28,Math.PI,0);g.fill();g.fillRect(x-3,64,6,34);for(const s of[-1,1]){g.fillRect(x+s*52-9,286,18,50);g.beginPath();g.arc(x+s*52,286,11,Math.PI,0);g.fill();}g.fillStyle='#e6cf9a';g.beginPath();g.arc(x,226,20,0,7);g.fill();g.strokeStyle='#5b3320';g.lineWidth=4;g.beginPath();g.moveTo(x,226);g.lineTo(x,212);g.moveTo(x,226);g.lineTo(x+10,230);g.stroke();g.fillStyle='#e6cf9a';for(const s of[-1,0,1]){g.fillRect(x+s*36-8,372,16,64);g.beginPath();g.arc(x+s*36,372,8,Math.PI,0);g.fill();}
    g.fillStyle='#5b3320';g.fillRect(512,432,512,80);g.fillStyle='#f0dfb4';g.font='400 62px S,serif';g.textAlign='center';g.fillText('İZMİR',x,492);}
  {sky(1024,'#0b1626','#13263a','#2b3a44','#5a4a3c');seed=9;g.fillStyle='rgba(255,255,240,.8)';for(let i=0;i<34;i++)g.fillRect(1024+rnd(0,512),rnd(0,190),2,2);g.fillStyle='#f1e6c8';g.beginPath();g.arc(1390,96,22,0,7);g.fill();
    g.fillStyle='#0d151c';g.beginPath();g.moveTo(1024,300);for(let i=0;i<=16;i++)g.lineTo(1024+i*32,262-26*Math.sin(i*.55)-14*Math.sin(i*1.7));g.lineTo(1536,330);g.lineTo(1024,330);g.fill();const h=x=>262-26*Math.sin((x-1024)/32*.55)-14*Math.sin((x-1024)/32*1.7);for(let i=0;i<260;i++){const x=1024+rnd(0,512),y=rnd(h(x)+8,326);g.fillStyle=['#ffd68a','#ffc05a','#fff0cc','#f0a85a'][i%4];g.globalAlpha=rnd(.35,1);g.fillRect(x,y,2.4,2.4);}g.globalAlpha=1;
    const w=g.createLinearGradient(0,326,0,512);w.addColorStop(0,'#1c2a34');w.addColorStop(1,'#0a141d');g.fillStyle=w;g.fillRect(1024,326,512,186);for(let i=0;i<46;i++){const x=1024+rnd(0,512),l=rnd(20,120);g.fillStyle=`rgba(255,200,120,${rnd(.05,.26)})`;g.fillRect(x,328,rnd(1.5,4),l);}for(let i=0;i<14;i++){g.fillStyle='rgba(241,230,200,.3)';g.fillRect(1390-rnd(2,18),340+i*11,rnd(8,32),2);}}});
// the grain of things: streaks of wood, weave of cloth, smudges. Laid over every object, faintly
export const grainTex=()=>{seed=5;const n=128,d=new Uint8Array(n*n*4),low=(s,f)=>{const a=Array.from({length:f*f},()=>rnd());return(x,y)=>{const u=x/n*f,v=y/n*f,i=u|0,j=v|0,p=u-i,q=v-j,A=(a1,b1)=>a[(b1%f)*f+a1%f],e=t=>t*t*(3-2*t);return A(i,j)*(1-e(p))*(1-e(q))+A(i+1,j)*e(p)*(1-e(q))+A(i,j+1)*(1-e(p))*e(q)+A(i+1,j+1)*e(p)*e(q);};},L=low(0,8),L2=low(0,16),col=Array.from({length:n},()=>rnd());
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const o=(y*n+x)*4,m=L(x,y)*.6+L2(x,y)*.4,sx=(x+Math.round(L(x,y)*5))%n;d[o]=m*255;d[o+1]=(col[sx]*.6+col[(sx*3)%n]*.2+m*.2)*255;d[o+2]=((x+y)%4<2?.62:.38)*255*(.8+.4*rnd());d[o+3]=255;}
  const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;};
// a flat-woven rug
export const RUGS={red:['#8f2f24','#4a1a16','#c9922e','#e2d3ae','#2f5358'],petrol:['#2f5358','#17292c','#c9922e','#e6d8b4','#a5573c'],mustard:['#c08a28','#5b3a14','#8f2f24','#f0e4c4','#2f5358'],night:['#2b2724','#120f0d','#c9922e','#d8cba8','#8f2f24']};
export const kilimTex=(kind='red')=>canvasTex(768,512,(g,W,Hh)=>{const[R,D,M,C,P]=RUGS[kind]||RUGS.red;g.fillStyle=D;g.fillRect(0,0,W,Hh);g.fillStyle=M;g.fillRect(14,14,W-28,Hh-28);g.fillStyle=R;g.fillRect(22,22,W-44,Hh-44);
  const step=8,dia=(x,y,n,cs)=>{for(let k=n;k>0;k--){g.fillStyle=cs[(n-k)%cs.length];for(let i=-k;i<=k;i++){const h=(k-Math.abs(i))*step+step/2;g.fillRect(x+i*step-step/2,y-h,step,2*h);}}};
  for(let i=0;i<24;i++){const x=22+i*(W-44)/24,w=(W-44)/24;g.fillStyle=i%2?C:P;for(const y of[22,Hh-22-26]){for(let k=0;k<3;k++)g.fillRect(x+k*4,y+k*8+1,w-k*8,8);}}for(let i=0;i<15;i++){const y=50+i*(Hh-100)/15,h=(Hh-100)/15;g.fillStyle=i%2?C:P;for(const x of[22,W-22-26])for(let k=0;k<3;k++)g.fillRect(x+k*8+1,y+k*4,8,h-k*8);}
  for(let i=0;i<3;i++)dia(W*(.23+.27*i),Hh/2,16,[C,D,P,P,M,D,R,R,C,D,M]);for(let i=0;i<4;i++)for(const y of[Hh*.25,Hh*.75])dia(W*(.095+.27*i),y,7,[M,D,C,P,R]);
  g.globalAlpha=.1;for(let y=0;y<Hh;y+=3){g.fillStyle=y%2?'#000':'#fff';g.fillRect(0,y,W,1);}g.globalAlpha=1;wear(g,0,0,W,Hh,20,.1);});
