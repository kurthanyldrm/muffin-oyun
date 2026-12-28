// Sky, clouds, quilt road, props. Every prop is one merged mesh with vertex colours.
import * as T from 'three';
import {mergeGeometries,mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {RoundedBoxGeometry} from './rbox.js';
import {lit,frame,actor,HALF,WALL,EDGE,CEIL,GAP,FIRST,cut,OPT} from './light.js';
export {HALF,WALL,EDGE,CEIL,GAP,FIRST};
import {LANE,ROAD} from './sim.js';
export {LANE,ROAD};
// wallpaper, wood, floor (light plank, dark plank, inlay, inlay line), lamp light, ambient, rim
export const THEMES=[
 {name:'Yeşil koridor',paper:'#2f6a55',wood:'#5a3524',floor:['#b9783f','#8f5529','#4a2814','#e0b15c'],lamp:'#ffab55',amb:'#2b3557',rim:'#6f92d8',dark:'#070a14'},
 {name:'Gece mavisi',paper:'#33489a',wood:'#e4dccb',floor:['#c39a6c','#9a744c','#3b2a20','#e8cf9a'],lamp:'#ffc07a',amb:'#27305f',rim:'#86a4ff',dark:'#060819'},
 {name:'Bordo salon',paper:'#8b2942',wood:'#3d2218',floor:['#96552f','#6b371d','#2b140b','#d99b4a'],lamp:'#ff9a4d',amb:'#3a2a50',rim:'#a98be0',dark:'#0d060f'},
 {name:'Mor kat',paper:'#6a479e',wood:'#2c2740',floor:['#8d6a78','#66495c','#281c2e','#f0b49a'],lamp:'#ff9f86',amb:'#2e2c66',rim:'#7fd6e8',dark:'#090618'},
 {name:'Mutfak',room:'kitchen',wall:'tile',paper:'#c9dcd2',wood:'#3f8f86',floor:['#f3ead6','#c8503f'],lamp:'#ffd9a0',amb:'#3d4668',rim:'#9fd8ff',dark:'#0b0d18'},
 {name:'Banyo: kaygan!',room:'bath',wall:'tile',paper:'#8cc4e8',wood:'#e8f2f8',floor:['#eaf6fb','#5aa9d6'],lamp:'#fff4e0',amb:'#565f80',rim:'#b8f0ff',dark:'#07101f'},
 {name:'Elektrikler gitti!',room:'dark',paper:'#34406a',wood:'#2a2438',floor:['#5a4a4a','#40343a','#17121a','#7f6a5a'],lamp:'#0a0d1c',amb:'#3a4796',rim:'#8fb4ff',dark:'#020308'},
 {name:'Çocuk odası',room:'kids',wall:'stars',paper:'#f29ac0',wood:'#ffd76b',floor:['#ffd98f','#7fcfc4'],lamp:'#ffd0b0',amb:'#4a3f78',rim:'#ffd0f0',dark:'#120a1e'},
 {name:'Çatıya çıktın!',room:'roof',open:1,paper:'#8a4a44',wood:'#6b3a3a',floor:['#e4ecfa','#7f8ba8'],lamp:'#ffc27a',amb:'#5468a8',rim:'#bcd4ff',dark:'#1b2450'}];
export const themeOf=d=>d.room?4+['kitchen','bath','dark','kids','roof'].indexOf(d.room):Math.floor(d.start/650)%4;
export function canvasTex(w,h,draw,mirror){const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=OPT.lite?2:4;return t;}
const shade=(c,k)=>'#'+new T.Color(c).multiplyScalar(k).getHexString();
function grain(g,x,y,w,h,n,a){for(let i=0;i<n;i++){g.fillStyle=`rgba(${Math.random()<.5?'0,0,0':'255,235,200'},${Math.random()*a})`;if(w>h)g.fillRect(x+Math.random()*w*.7,y+Math.random()*h,w*.3*Math.random()+8,1.4);else g.fillRect(x+Math.random()*w,y+Math.random()*h*.7,1.4,h*.3*Math.random()+8);}}
// polished herringbone parquet, 8.8 m square and seamless; thin inlays mark the three lanes
const checkTex=th=>canvasTex(512,512,(g,W)=>{const n=12,c=W/n;for(let y=0;y<n;y++)for(let x=0;x<n;x++){g.fillStyle=shade(th.floor[(x+y)&1],.86+((x*7+y*13)%10)*.02);g.fillRect(x*c,y*c,c,c);g.strokeStyle='rgba(20,20,40,.45)';g.lineWidth=2;g.strokeRect(x*c,y*c,c,c);g.fillStyle='rgba(255,255,255,.16)';g.fillRect(x*c+3,y*c+3,c-6,3);}
  for(const x of[64,192,320,448]){g.fillStyle='#ffcf5e';g.fillRect(x-2,0,4,W);}});
// stone slabs under trodden snow
const snowTex=()=>canvasTex(1024,1024,(g,W)=>{g.fillStyle='#e2eafa';g.fillRect(0,0,W,W);const blob=(x,y,q,c)=>{for(const dx of[-W,0,W])for(const dy of[-W,0,W]){const e=g.createRadialGradient(x+dx,y+dy,0,x+dx,y+dy,q);e.addColorStop(0,c);e.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=e;g.fillRect(x+dx-q,y+dy-q,q*2,q*2);}};
  for(let l=0;l<3;l++)for(let y=0;y<4;y++)for(let x=0;x<2;x++){const X=128+l*256+16+x*114,Y=y*256+14+(l&1)*60,k=96+((x*37+y*61+l*29)%30);g.fillStyle=`rgb(${k},${k+12},${k+38})`;for(const dy of[0,-W])g.fillRect(X,Y+dy,104,228);}
  for(let i=0;i<150;i++)blob(Math.random()*W,Math.random()*W,30+Math.random()*90,`rgba(${232+Math.random()*20|0},${240+Math.random()*14|0},255,.62)`);
  for(const x of[128,384,640,896])for(let y=0;y<W;y+=26)blob(x+Math.sin(y*.03)*5,y,30,'rgba(246,250,255,.9)');
  for(let l=0;l<3;l++)for(let y=0;y<W;y+=64)for(const s of[-1,1]){const cx=256+l*256+s*22,cy=y+(s>0?32:0);g.fillStyle='rgba(70,84,130,.38)';g.beginPath();g.ellipse(cx,cy,9,11,0,0,7);g.fill();for(const d of[-9,0,9]){g.beginPath();g.arc(cx+d,cy-14+Math.abs(d)*.4,4,0,7);g.fill();}}});
// parquet takes a while to draw, so it can also be done a few rows at a time: see warm()
const BIG=()=>OPT.lite?512:1024;
const floorTex=th=>th.open?snowTex():th.floor.length<4?checkTex(th):canvasTex(BIG(),BIG(),(g,W)=>{const job=parquet(th,g,W);while(!job.next().done);});
const NOISE=new Float32Array(4096),SIN=new Float32Array(1024);{let q=1;for(let i=0;i<4096;i++)NOISE[i]=(q=q*16807%2147483647)/2147483647;for(let i=0;i<1024;i++)SIN[i]=Math.sin(i/1024*6.2831853);}
function* parquet(th,g,W){ // everything that is the same for a whole plank is worked out once per plank, the rest comes from tables
  const n=5,pw=W/(4*n)/Math.SQRT2,im=g.createImageData(W,W),d=new Uint32Array(im.data.buffer),st=1/Math.SQRT2/pw,q=pw/Math.SQRT2,hx=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),[a0,a1,a2]=hx(th.floor[0]),[b0,b1,b2]=hx(th.floor[1]),D0=b0-a0,D1=b1-a1,D2=b2-a2;
  for(let y=0;y<W;y++){if(y%16===0)yield;let I0=1e9,J0=1e9,oa=0,oc=0,flat=false,id=0,t=0,k0=0,s1=0,s2=0;const row=y*W;
    for(let x=0;x<W;x++){const i=(y+x)*st,j=(y-x)*st,I=Math.floor(i),J=Math.floor(j);
      if(I!==I0||J!==J0){I0=I;J0=J;const r=(((I-J)%(2*n))+2*n)%(2*n);let ci,cj;flat=r<n;if(flat){oa=r-I;oc=-J;ci=I-r+n/2;cj=J+.5;}else{const k=2*n-1-r;oa=k-J;oc=-I;ci=I+.5;cj=J-k+n/2;}
        const u=((Math.round((ci+cj)*q)%W)+W)%W,v=((Math.round((ci-cj)*q)%W)+W)%W;id=(u*73+v*179)&4095;t=NOISE[id];k0=.84+NOISE[(id*7+9)&4095]*.26;s1=t*20;s2=t*9;}
      const al=(flat?i:j)+oa,ac=(flat?j:i)+oc;
      let k=k0*(.95+.1*NOISE[(Math.floor(ac*13+SIN[((al*1.3+s1)*162.97)&1023]*1.1)*31+id*5+4096)&4095]+.035*SIN[((ac*22+SIN[((al*2+s2)*162.97)&1023]*2.2+12.566)*162.97)&1023]);
      const e=Math.min(ac,1-ac,al,n-al);if(e<.05)k*=.42;else if(e<.1)k*=1.1;
      const c0=(a0+D0*t)*k,c1=(a1+D1*t)*k,c2=(a2+D2*t)*k;d[row+x]=0xff000000|(c2>255?255:c2)<<16|(c1>255?255:c1)<<8|(c0>255?255:c0);}}
  g.putImageData(im,0,0);
  const z=W/1024;for(const x of[128,384,640,896]){g.fillStyle=th.floor[2];g.fillRect((x-7)*z,0,14*z,W);g.fillStyle=th.floor[3];g.fillRect((x-2.5)*z,0,5*z,W);}
}
// wall: panels below, damask paper above; light grey so vertex colours tint it
const wallTex=()=>canvasTex(512,1024,(g,W,H)=>{const y0=H*.7;g.fillStyle='#b8b8b8';g.fillRect(0,0,W,y0);
  g.fillStyle='#dedede';const leaf=(x,y,s,a)=>{g.save();g.translate(x,y);g.rotate(a);g.beginPath();g.moveTo(0,0);g.bezierCurveTo(s*.6,-s*.3,s*.5,-s,0,-s*1.35);g.bezierCurveTo(-s*.5,-s,-s*.6,-s*.3,0,0);g.fill();g.restore();};
  for(let r=0;r<6;r++)for(let c=-1;c<3;c++){const x=c*256+(r%2)*128+64,y=r*y0/5+60;for(let i=0;i<8;i++)leaf(x,y,i%2?26:42,i*Math.PI/4);leaf(x,y+92,20,Math.PI);leaf(x-22,y+88,16,2.3);leaf(x+22,y+88,16,-2.3);g.save();g.fillStyle='#8f8f8f';g.beginPath();g.arc(x,y,11,0,7);g.fill();g.restore();}
  g.fillStyle='rgba(0,0,0,.09)';for(let x=0;x<W;x+=32)g.fillRect(x,0,14,y0);
  g.fillStyle='#c9c9c9';g.fillRect(0,y0,W,H-y0);grain(g,0,y0,W,H-y0,260,.12);
  for(const x of[24,280]){const a=y0+34,w=208,h=H-y0-90;g.fillStyle='#5b5b5b';g.fillRect(x-7,a-7,w+14,h+14);g.fillStyle='#f3f3f3';g.fillRect(x-2,a-2,w+9,h+9);g.fillStyle='#a9a9a9';g.fillRect(x,a,w,h);g.fillStyle='#c4c4c4';g.fillRect(x+16,a+16,w-32,h-32);grain(g,x+16,a+16,w-32,h-32,70,.12);}
});
const tileTex=()=>canvasTex(512,1024,(g,W,H)=>{g.fillStyle='#8f959c';g.fillRect(0,0,W,H);const c=64;for(let y=0;y<H;y+=c)for(let x=0;x<W;x+=c){const k=205+((x*5+y*3)/64%5)*9;g.fillStyle=`rgb(${k},${k},${k})`;g.fillRect(x+2,y+2,c-4,c-4);g.fillStyle='rgba(255,255,255,.5)';g.fillRect(x+6,y+6,c-26,4);}
  g.fillStyle='#fff';for(let x=0;x<W;x+=128){g.save();g.translate(x+64,H*.7-96);g.rotate(.785);g.fillRect(-18,-18,36,36);g.restore();}});
const starTex=()=>canvasTex(512,1024,(g,W,H)=>{g.fillStyle='#c4c4c4';g.fillRect(0,0,W,H);g.fillStyle='#fff';const star=(x,y,q)=>{g.beginPath();for(let i=0;i<10;i++){const a=i*.628-1.57,d=i&1?q*.45:q;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d);}g.fill();};for(let i=0;i<16;i++)star(40+(i%4)*128+(i>>2&1)*64,70+(i>>2)*150,24-(i%3)*6);
  for(let x=0;x<W;x+=64){g.fillStyle=x/64&1?'#e6e6e6':'#fff';g.fillRect(x,H*.7,64,H*.3);}});
const artTex=img=>canvasTex(1024,512,(g)=>{const bg=(x,a,b)=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(x,0,512,512);};bg(0,'#51607e','#2b3148');if(img)g.drawImage(img,0,0,512,512);
  bg(512,'#1d2b57','#d98a5a');g.fillStyle='#ffe7a8';g.beginPath();g.arc(880,130,52,0,7);g.fill();g.fillStyle='#141a30';g.beginPath();g.ellipse(760,410,100,130,0,0,7);g.arc(760,250,74,0,7);g.fill();for(const s of[-1,1]){g.beginPath();g.moveTo(760+s*70,250);g.lineTo(760+s*62,140);g.lineTo(760+s*10,190);g.fill();}g.fillRect(512,470,512,42);});
const radial=()=>canvasTex(128,128,(g,W)=>{const q=g.createRadialGradient(64,64,0,64,64,64);q.addColorStop(0,'#fff');q.addColorStop(.18,'rgba(255,255,255,.55)');q.addColorStop(.5,'rgba(255,255,255,.14)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,W,W);});
const blobTex=()=>canvasTex(64,64,(g,W)=>{const q=g.createRadialGradient(32,32,4,32,32,32);q.addColorStop(0,'rgba(0,0,0,.85)');q.addColorStop(.5,'rgba(0,0,0,.5)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,W,W);});

export const mats={};let tex;const rugs=[];const pool=[];
export function makeMats(){
  tex={wall:wallTex(),tile:tileTex(),stars:starTex(),art:artTex(),halo:radial()};
  for(const[k,o]of Object.entries(KIND))mats[k]=lit({vc:1,VLIT:1,amb:1.3,...o});
  mats.glow=new T.MeshBasicMaterial({vertexColors:true});
  const soft={...frame()};soft.uAmb.value.set('#8d8078');soft.uRim.value.set('#ffd9a8');mats.free=lit({vc:1,FREE:1,amb:1.5,rim:.3,frame:soft});mats.fluff=lit({FREE:1,amb:1.6,frame:soft});
  mats.halo=new T.PointsMaterial({map:tex.halo,size:4.6,transparent:true,blending:T.AdditiveBlending,depthWrite:false,opacity:.62});
  mats.blob=new T.MeshBasicMaterial({map:blobTex(),transparent:true,depthWrite:false,opacity:.8});
  mats.moon=new T.MeshBasicMaterial({color:'#6f8fff',transparent:true,opacity:.2,blending:T.AdditiveBlending,depthWrite:false});
  mats.bubble=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;void main(){float f=pow(1.-abs(dot(normalize(n),normalize(v))),2.2);gl_FragColor=vec4(vec3(.35,.8,1.)*f*.7,1.);}'});
  const im=new Image();im.onload=()=>{const t=artTex(im);tex.art.image=t.image;tex.art.needsUpdate=true;};im.src='PHOTO';
}
const KIND={prop:{gloss:.3},fabric:{gloss:0,rim:.34},shiny:{gloss:1},art:{}};
export const HOME_THEME={paper:'#4a9a94',wood:'#5a3524',floor:['#b9783f','#8f5529','#4a2814','#e0b15c'],lamp:'#ffb35e',amb:'#5a6494',rim:'#8fb0f0',dark:'#0a0c18'};
export function segMats(ti){ // material set bound to one stretch of corridor
  let m=pool.pop();if(!m){const f=frame();m={f,floor:lit({frame:f,vc:1,SURF:1,VLIT:1,MIRROR:1,MAP:tex.wall,rim:0}),wall:lit({frame:f,vc:1,SURF:1,VLIT:1,MAP:tex.wall,rim:.02}),trim:lit({frame:f,vc:1,SURF:1,VLIT:1,rim:.03})};for(const[k,o]of Object.entries(KIND))m[k]=lit({frame:f,vc:1,VLIT:k==='shiny'?0:1,...o,...(k==='art'?{MAP:tex.art}:{})});
    m.item={};for(const[k,o]of Object.entries(KIND))m.item[k]=lit({frame:f,vc:1,VLIT:k==='shiny'?0:1,...o,amb:2.6,rim:.7});} // obstacles stand out from the dark
  const th=THEMES[ti];m.wall.uniforms.uMap.value=tex[th.wall||'wall'];m.floor.uniforms.uMirror.value=1;m.floor.uniforms.uMap.value=rugs[ti]??=floorTex(th);light(m.f,th,1);return m;}
// draw the floors ahead of time while the player is in the living room, at most `ms` per call so no frame is late.
// A run that starts before this is done goes on with it, the next corridor first.
let job=null;export const ready=ti=>!!rugs[ti];export function warm(R,ms=3,first=-1){
  if(first>=0&&!rugs[first]&&job?.i!==first)job=null;
  if(!job){let i=first>=0&&!rugs[first]?first:THEMES.findIndex((_,k)=>!rugs[k]);if(i<0)return false;const th=THEMES[i];if(th.open||th.floor.length<4){R.initTexture(rugs[i]=floorTex(th));return true;}
    const c=document.createElement('canvas');c.width=c.height=BIG();job={i,c,it:parquet(th,c.getContext('2d'),BIG())};}
  const t=performance.now();while(performance.now()-t<ms)if(job.it.next().done){if(!rugs[job.i])R.initTexture(rugs[job.i]=canvasTex(BIG(),BIG(),g=>g.drawImage(job.c,0,0)));job=null;break;}
  return true;}
export const freeMats=m=>pool.push(m);
export function light(f,th,k){for(const[u,c]of[['uLamp','lamp'],['uAmb','amb'],['uRim','rim'],['uDark','dark']])f[u].value.lerp(hue(th[c]),k);}
// colours are read from their text once and then kept
const HUES={};export const hue=c=>HUES[c]??=new T.Color(c);
class Quads{constructor(cut=1.1){this.cut=cut;this.p=[];this.n=[];this.u=[];this.c=[];this.g=[];this.i=[];this.k=new T.Color();}
  add(a,b,c,d,n,col,gl=0,uv=[0,0,1,0,1,1,0,1],mul=1){const len=(p,q)=>Math.hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]),nu=Math.max(1,Math.round(len(a,b)/this.cut)),nv=Math.max(1,Math.round(len(a,d)/this.cut)),o=this.p.length/3;this.k.set(col).multiplyScalar(mul);
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,t=j/nv,w=[(1-s)*(1-t),s*(1-t),s*t,(1-s)*t];for(let k=0;k<3;k++)this.p.push(a[k]*w[0]+b[k]*w[1]+c[k]*w[2]+d[k]*w[3]);for(let k=0;k<2;k++)this.u.push(uv[k]*w[0]+uv[2+k]*w[1]+uv[4+k]*w[2]+uv[6+k]*w[3]);this.n.push(...n);this.c.push(this.k.r,this.k.g,this.k.b);this.g.push(gl);}
    for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const q=o+j*(nu+1)+i,w=q+nu+1;this.i.push(q,q+1,w+1,q,w+1,w);}}
  mesh(mat){const g=new T.BufferGeometry();for(const[k,a,n]of[['position',this.p,3],['normal',this.n,3],['uv',this.u,2],['color',this.c,3],['aGloss',this.g,1]])g.setAttribute(k,new T.Float32BufferAttribute(a,n));g.setIndex(this.i);const m=new T.Mesh(g,mat);m.matrixAutoUpdate=false;m.renderOrder=1;return m;}} // rooms are drawn last, so nothing behind things gets shaded
// floor, walls, ceiling and mouldings of one stretch; s runs forward along -z
// with cap=true: only the corner behind the start, needed when the camera looks back
export function shell(seg,m,th,cap=false){
  const {len,cells,holes,dirs}=seg.data,F=new Quads(1.1),W=new Quads(.95),R=new Quads(2),s0=seg.s0,end=len+ROAD+EDGE;
  const fl=(x0,x1,a,b,gl,col='#fff')=>F.add([x0,0,-a],[x1,0,-a],[x1,0,-b],[x0,0,-b],[0,1,0],col,gl,[(x0+WALL)/8.8,a/8.8,(x1+WALL)/8.8,a/8.8,(x1+WALL)/8.8,b/8.8,(x0+WALL)/8.8,b/8.8]);
  // downstairs: a tiled room under every hole, so there is always something to see and to land on
  if(!cap&&holes.size){const rows=[...holes].map(h=>Math.floor(h/3)),lo=Math.max(0,Math.min(...rows)-5),hi=Math.min(cells,Math.max(...rows)+9),near=i=>rows.some(q=>i>=q-5&&i<=q+8),Y=-3.9;
    for(let i=lo;i<hi;i++)if(near(i)){for(let j=-2;j<2;j++)R.add([j*LANE,Y,-i*LANE],[(j+1)*LANE,Y,-i*LANE],[(j+1)*LANE,Y,-(i+1)*LANE],[j*LANE,Y,-(i+1)*LANE],[0,1,0],(i+j)&1?(th.open?'#e8eefc':'#e9dcc4'):th.open?'#d8344e':'#3f6f6a',.4,undefined,1.5);
      const a=-i*LANE,b=a-LANE;R.add([-WALL,Y,a],[-WALL,Y,b],[-WALL,-.3,b],[-WALL,-.3,a],[1,0,0],'#c9854a',0,undefined,1.2);R.add([WALL,Y,b],[WALL,Y,a],[WALL,-.3,a],[WALL,-.3,b],[-1,0,0],'#c9854a',0,undefined,1.2);}}
  // a wall runs from a to b (points on the floor plan), room on its left-hand normal n
  const wall=(a,b,n)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=L/2.2,y1=1.74,v=.3,at=(p,y,o=0)=>[p[0]+n[0]*o,y,p[1]+n[2]*o];
    W.add(at(a,0),at(b,0),at(b,y1),at(a,y1),n,th.wood,.25,[0,0,u,0,u,v,0,v],1.15);W.add(at(a,y1),at(b,y1),at(b,CEIL),at(a,CEIL),n,th.paper,0,[0,v,u,v,u,1,0,1],1.35);
    for(const[y,h,o]of[[0,.3,.07],[y1-.08,.16,.1],[CEIL-.32,.32,.16]]){R.add(at(a,y,o),at(b,y,o),at(b,y+h,o),at(a,y+h,o),n,th.wood,0,undefined,1.35);if(y<3)R.add(at(a,y+h,o),at(b,y+h,o),at(b,y+h),at(a,y+h),[0,1,0],th.wood,.3,undefined,1.8);else R.add(at(b,y,o),at(a,y,o),at(a,y),at(b,y),[0,-1,0],th.wood,0,undefined,1.2);}};
  if(cap){const z=ROAD+EDGE;fl(-WALL,WALL,-z,0,.55);wall([-WALL,z],[-WALL,-EDGE],[1,0,0]);wall([WALL,-EDGE],[WALL,z],[-1,0,0]);wall([WALL,z],[-WALL,z],[0,0,-1]);R.add([-WALL,CEIL,0],[WALL,CEIL,0],[WALL,CEIL,z],[-WALL,CEIL,z],[0,-1,0],'#8a7f78',0,undefined,.7);return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];}
  if(s0<0)fl(-HALF,HALF,s0,0,.55);
  for(let j=0;j<3;j++){let i=0;const x=(j-1.5)*LANE;while(i<cells){if(holes.has(i*3+j)){i++;continue;}let k=i;while(k<cells&&!holes.has(k*3+j))k++;fl(x,x+LANE,i*LANE,k*LANE,.55);i=k;}}
  const oL=dirs.includes('L'),oR=dirs.includes('R');
  for(const s of[-1,1])fl(s<0?-WALL:HALF,s<0?-HALF:WALL,Math.min(s0,0),(s<0?oL:oR)?len-EDGE:len,.55); // the side corridor owns its own mouth
  fl(oL?-HALF:-WALL,oR?HALF:WALL,len,end,.55);
  // torn, lit edges around holes
  const D=-.55,ed='#ffb867';for(const h of holes){const i=Math.floor(h/3),j=h%3,x=(j-1.5)*LANE,a=i*LANE,b=a+LANE;const near=!holes.has((i-1)*3+j),far=!holes.has((i+1)*3+j);
    if(far)R.add([x,D,-b],[x+LANE,D,-b],[x+LANE,0,-b],[x,0,-b],[0,0,1],ed,0,undefined,2.4);
    if(near){ // striped warning tape on the last stretch of floor, bright enough for the dark
      for(let q=0;q<6;q++){const w=LANE/6,u=x+q*w;R.add([u,.014,-a+1.05],[u+w,.014,-a+1.05],[u+w,.014,-a+.04],[u,.014,-a+.04],[0,1,0],q&1?'#1a1210':'#ffc21a',0,undefined,q&1?1:4.2);}}
    // side edges of a narrow ledge get the same yellow
    if(j>0&&!holes.has(h-1))R.add([x-.16,.014,-a],[x-.02,.014,-a],[x-.02,.014,-b],[x-.16,.014,-b],[0,1,0],'#ffc21a',0,undefined,3.4);if(j<2&&!holes.has(h+1))R.add([x+LANE+.02,.014,-a],[x+LANE+.16,.014,-a],[x+LANE+.16,.014,-b],[x+LANE+.02,.014,-b],[0,1,0],'#ffc21a',0,undefined,3.4);
    if(j===0||!holes.has(h-1))R.add([x,D,-a],[x,D,-b],[x,0,-b],[x,0,-a],[1,0,0],ed,0,undefined,1.6);
    if(j===2||!holes.has(h+1))R.add([x+LANE,D,-b],[x+LANE,D,-a],[x+LANE,0,-a],[x+LANE,0,-b],[-1,0,0],ed,0,undefined,1.6);}
  if(th.open){ // out on the roof: a snowy parapet instead of walls, nothing overhead
    const low=(a,b,n)=>{const at=(p,y,o=0)=>[p[0]+n[0]*o,y,p[1]+n[2]*o],H=.95;R.add(at(a,0),at(b,0),at(b,H),at(a,H),n,th.paper,0,undefined,1.1);R.add(at(a,H,.12),at(b,H,.12),at(b,H,-.5),at(a,H,-.5),[0,1,0],'#f4f8ff',0,undefined,1.25);R.add(at(a,H-.16,.12),at(b,H-.16,.12),at(b,H,.12),at(a,H,.12),n,'#f4f8ff',0,undefined,1.1);
      R.add(at(b,H,-.5),at(a,H,-.5),at(a,-7,-.5),at(b,-7,-.5),n.map(v=>-v),th.paper,0,undefined,.7);};
    low([-WALL,-EDGE],[-WALL,-(oL?len-EDGE:end)],[1,0,0]);low([WALL,-(oR?len-EDGE:end)],[WALL,-EDGE],[-1,0,0]);low([-WALL,-end],[WALL,-end],[0,0,1]);return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];}
  // seen from the roof, this house needs an outside: brick, lit windows and a snowy eave on the side the player comes from
  if(seg.data.face){const f=seg.data.face,x=f*(WALL+.35),n=[f,0,0],q=(a,b,y0,y1,c,k,o=0)=>{const X=x+f*o,A=f<0?[X,y0,-a]:[X,y0,-b],B=f<0?[X,y0,-b]:[X,y0,-a];R.add(B,A,[A[0],y1,A[2]],[B[0],y1,B[2]],n,c,0,undefined,k);};
    q(EDGE,len+ROAD,-7,CEIL+.6,'#8a4a44',15);for(let s=5;s<len-3;s+=5.5){q(s,s+1.7,1.6,3.9,'#ffcf7a',60,.03);q(s-.15,s+1.85,1.35,1.6,'#f4f8ff',16,.12);}q(EDGE,len+ROAD,CEIL+.5,CEIL+1,'#f4f8ff',16,.3);}
  const st=s0<0?s0:EDGE;wall([-WALL,-st],[-WALL,-(oL?len-EDGE:end)],[1,0,0]);wall([WALL,-(oR?len-EDGE:end)],[WALL,-st],[-1,0,0]);wall([-WALL,-end],[WALL,-end],[0,0,1]);if(s0<0)wall([WALL,-s0],[-WALL,-s0],[0,0,-1]);
  {const top=(x0,x1,a,b)=>R.add([x0,CEIL,-b],[x1,CEIL,-b],[x1,CEIL,-a],[x0,CEIL,-a],[0,-1,0],'#8a7f78',0,undefined,.7),m=len-EDGE;top(-WALL,WALL,Math.min(s0,0),m);top(oL?-HALF:-WALL,oR?HALF:WALL,m,end);}
  for(let s=Math.ceil((s0+1)/GAP)*GAP;s<len-1;s+=GAP){const y=CEIL-.34;R.add([-WALL,y,-s-.2],[WALL,y,-s-.2],[WALL,y,-s+.2],[-WALL,y,-s+.2],[0,-1,0],th.wood);R.add([-WALL,y,-s+.2],[WALL,y,-s+.2],[WALL,CEIL,-s+.2],[-WALL,CEIL,-s+.2],[0,0,1],th.wood,0,undefined,1.3);}
  return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];
}
const E=new T.Euler(),Q=new T.Quaternion(),M=new T.Matrix4();
function part(g,color,p=[0,0,0],r=[0,0,0],s=1,gain=1){
  g=g.index?g.toNonIndexed():g.clone();for(const k of Object.keys(g.attributes))if(!['position','normal','uv'].includes(k))g.deleteAttribute(k);
  const sc=Array.isArray(s)?s:[s,s,s];g.applyMatrix4(M.compose(new T.Vector3(...p),Q.setFromEuler(E.set(...r)),new T.Vector3(...sc)));
  const c=new T.Color(color),n=g.attributes.position.count,a=new Float32Array(n*3);for(let i=0;i<n;i++){a[i*3]=c.r*gain;a[i*3+1]=c.g*gain;a[i*3+2]=c.b*gain;}g.setAttribute('color',new T.BufferAttribute(a,3));return g;}
function prop(groups){const o=new T.Group();for(const[m,parts]of Object.entries(groups)){const x=new T.Mesh(mergeGeometries(parts),mats[m]);x.userData.k=m;o.add(x);}return o;}
export {part,prop,Quads,yarn};
// The living room: open towards the camera, half as wide as `w`, from z=0 back to z=-d
export function roomShell(m,th,w,d){const F=new Quads(1),W=new Quads(.9),R=new Quads(1.6),front=9;
  F.add([-w,0,front],[w,0,front],[w,0,-d],[-w,0,-d],[0,1,0],'#fff',.55,[(-w+4.4)/8.8,-front/8.8,(w+4.4)/8.8,-front/8.8,(w+4.4)/8.8,d/8.8,(-w+4.4)/8.8,d/8.8]);
  const wall=(a,b,n)=>{const L=Math.hypot(b[0]-a[0],b[1]-a[1]),u=L/2.2,y1=1.74,v=.3,at=(p,y,o=0)=>[p[0]+n[0]*o,y,p[1]+n[2]*o];
    W.add(at(a,0),at(b,0),at(b,y1),at(a,y1),n,th.wood,.25,[0,0,u,0,u,v,0,v],1.15);W.add(at(a,y1),at(b,y1),at(b,CEIL),at(a,CEIL),n,th.paper,0,[0,v,u,v,u,1,0,1],1.35);
    for(const[y,h,o]of[[0,.3,.07],[y1-.08,.16,.1],[CEIL-.32,.32,.16]]){R.add(at(a,y,o),at(b,y,o),at(b,y+h,o),at(a,y+h,o),n,th.wood,0,undefined,1.35);if(y<3)R.add(at(a,y+h,o),at(b,y+h,o),at(b,y+h),at(a,y+h),[0,1,0],th.wood,.3,undefined,1.8);}};
  wall([-w,front],[-w,-d],[1,0,0]);wall([w,-d],[w,front],[-1,0,0]);wall([-w,-d],[w,-d],[0,0,1]);
  R.add([-w,CEIL,-d],[w,CEIL,-d],[w,CEIL,front],[-w,CEIL,front],[0,-1,0],'#8a7f78',0,undefined,.7);
  for(const z of[-6.6,-3.2]){const y=CEIL-.34;R.add([-w,y,z-.2],[w,y,z-.2],[w,y,z+.2],[-w,y,z+.2],[0,-1,0],th.wood);R.add([-w,y,z+.2],[w,y,z+.2],[w,CEIL,z+.2],[-w,CEIL,z+.2],[0,0,1],th.wood,0,undefined,1.3);}
  return[F.mesh(m.floor),W.mesh(m.wall),R.mesh(m.trim)];}
export function pillowGeo(w,h,d,n=10){
  let g=new T.BoxGeometry(2,2,2,n,4,n);g.deleteAttribute('normal');const p=g.attributes.position;
  for(let i=0;i<p.count;i++){let x=p.getX(i),y=p.getY(i),z=p.getZ(i);const e=Math.sqrt(Math.max(0,(1-x**4)*(1-z**4))),pin=1-.13*(1-Math.abs(x*z));
    p.setXYZ(i,x*pin*w/2*(1-.05*Math.cos(z*3)),y*h/2*(.1+.9*e),z*pin*d/2);}
  g=mergeVertices(g,1e-3);g.computeVertexNormals();return g;}
export const cyl=(a,b,h,s=20)=>new T.CylinderGeometry(a,b,h,cut(s)),sph=(r,a=r>.45?18:12,b=r>.45?12:8)=>new T.SphereGeometry(r,cut(a),cut(b)),box=(x,y,z,r=.08)=>new RoundedBoxGeometry(x,y,z,r>=.12?2:1,r),tor=(r,t,a=10,b=26)=>new T.TorusGeometry(r,t,cut(a),cut(b));
function book(x,y,w,h,d,c,ry){return[part(box(w,h,d,.05),c,[x,y,0],[0,ry,0]),part(box(w*.97,h*.72,d*.96,.02),'#fff6e2',[x,y,.05],[0,ry,0]),part(box(w*.16,h*1.02,d*1.01,.03),'#ffd56b',[x-w*.3,y,0],[0,ry,0])];}
function yarn(r,c,p=[0,0,0]){const a=[part(sph(r*.96,24,16),c,p)];for(let i=0;i<11;i++)a.push(part(tor(r*.97,r*.055,6,28),c,p,[i*1.1,i*1.9,i*.7],1,i%3?1.12:.82));return a;}

export function makeProps(){
  const P={},cols=['#e8536f','#3aa6a0','#f5a742','#6d6bd6','#8ccf6b'];
  // jump over
  P.books=prop({prop:[...book(0,.2,1.95,.36,1.2,'#e8536f',.08),...book(.05,.54,1.75,.3,1.1,'#3f7fd0',-.1)]});
  P.log=prop({prop:[...[-2.2,0,2.2].flatMap((x,i)=>yarn(.52,cols[(i*2)%5],[x,.5,0]))]});
  // slide under: laundry line
  {const pr=[],fa=[];for(const s of[-1,1]){pr.push(part(cyl(.11,.14,4.3),'#c98a5a',[s*3.5,1.9,0]),part(sph(.22),'#ffd56b',[s*3.5,4.1,0]));}pr.push(part(cyl(.035,.035,7),'#fff',[0,3.55,0],[0,0,Math.PI/2]));
   [['#fff6ea',-2.1],['#ff8fab',0],['#7fd0e8',2.1]].forEach(([c,x],i)=>{const g=new T.BoxGeometry(1.95,2.05,.07,10,8,1),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,p.getZ(k)+Math.sin(p.getX(k)*4+i)*.13*(1-p.getY(k)/1.4));g.computeVertexNormals();fa.push(part(g,c,[x,2.5,0]));for(const s of[-.7,.7])pr.push(part(box(.1,.3,.16,.03),'#f5a742',[x+s,3.5,0]));});
   P.line=prop({prop:pr,fabric:fa});}
  // go around
  {const a=[],g='#4fa648';a.push(part(new T.CapsuleGeometry(.62,2.1,10,20),g,[0,1.62,0],[.06,0,.1]));for(let i=0;i<34;i++){const y=.5+((i*.618)%1)*2.3,t=i*2.4;a.push(part(sph(.07,6,5),i%2?'#8ed66f':'#358a3c',[Math.cos(t)*.6+(1.6-y)*.1,y,Math.sin(t)*.6]));}a.push(part(sph(.2),'#ffe06b',[-.18,3.02,.1]));P.cucumber=prop({prop:a});}
  {const a=[part(cyl(.78,.55,.95,24),'#e27a4e',[0,.48,0]),part(tor(.78,.1),'#f0936a',[0,.95,0],[Math.PI/2,0,0]),part(cyl(.7,.7,.1,24),'#5b3b32',[0,.93,0]),part(new T.CapsuleGeometry(.45,1,8,18),'#3f9d78',[0,1.75,0]),part(new T.CapsuleGeometry(.2,.4,6,12),'#3f9d78',[.62,1.85,0]),part(new T.CapsuleGeometry(.18,.3,6,12),'#3f9d78',[-.58,1.55,0])];for(let i=0;i<8;i++)a.push(part(sph(.14,8,6),'#ff8fc0',[Math.cos(i*.8)*.2,2.65,Math.sin(i*.8)*.2],[0,0,0],[1,.6,1]));P.cactus=prop({prop:a});}
  {const a=[part(cyl(.95,1,.36,32),'#f3f1f7',[0,.28,0]),part(cyl(.8,.84,.14,32),'#cfcbe0',[0,.5,0]),part(cyl(.26,.26,.16,20),'#8d88a8',[0,.6,0])];P.mini=prop({shiny:a,glow:[part(box(.7,.09,.1,.04),'#ff3b4e',[0,.32,.95],[0,0,0],1,3.2),part(tor(.3,.03,6,24),'#ff5b6e',[0,.62,0],[Math.PI/2,0,0],1,2.4)]});}
  // furniture to run on, in 2 m lengths, with a front end and a cushion ramp
  {const seg=(m,parts)=>prop({[m]:parts});
   P.sofa0=prop({fabric:[part(box(2.08,.95,2.02,.1),'#1f7f86',[0,.62,0]),part(box(2.0,.34,1.96,.15),'#35b3b0',[0,1.19,0]),part(box(2.12,.16,2.02,.05),'#ffcf5e',[0,.2,0])],prop:[-1,1].map(s=>part(sph(.07,8,6),'#ffcf5e',[s*.5,1.37,0]))});
   P.sofa0end=prop({fabric:[part(box(2.16,1.5,.5,.2),'#e0476b',[0,.76,0]),part(box(1.7,.9,.12,.05),'#ff7f9c',[0,.8,.24])],prop:[part(sph(.1),'#ffcf5e',[0,.8,.32])]});
   P.sofa1=prop({fabric:[part(box(2.06,1.2,2.02,.05),'#f4e7cf',[0,.68,0]),part(box(2.1,.2,2.02,.04),'#d8344e',[0,.3,0]),part(box(.8,.03,2.02,.01),'#d8344e',[0,1.31,0])],prop:[part(box(2.16,.1,2.02,.03),'#8a4f2a',[0,1.27,0])].concat(part(box(.7,.04,.7,.02),'#fff',[0,1.33,0]))});
   P.sofa1end=prop({fabric:[part(box(2.12,1.3,.16,.05),'#f4e7cf',[0,.68,0]),...[-.7,0,.7].map(x=>part(box(.34,1.0,.06,.03),'#d8344e',[x,.62,.09]))],prop:[part(box(2.2,.12,.3,.04),'#8a4f2a',[0,1.3,0])]});
   const t=new T.Shape();t.moveTo(0,0);t.lineTo(2.8,0);t.lineTo(2.8,.07);t.lineTo(0,1.33);const w=new T.ExtrudeGeometry(t,{depth:1.9,bevelEnabled:true,bevelSize:.05,bevelThickness:.06,bevelSegments:2}).rotateY(-Math.PI/2).translate(.95,0,0);
   const a=Math.atan2(1.26,2.8),ch=[];for(let i=0;i<3;i++)for(const s of[-1,1])ch.push(part(box(.72,.05,.2,.02),'#fff1dc',[s*.27,.32+i*.36,2.12-i*.8],[a,s*.55,0]));
   P.ramp=prop({fabric:[part(w,'#ff8a3d')],prop:ch});}
  // ---- rooms: furniture tops 2-4 and things in the way
  P.sofa2=prop({prop:[part(box(2.04,1.15,2.0,.04),'#4aa79c',[0,.6,0]),...[-.5,.5].map(x=>part(box(.86,.8,.04,.02),'#6cc4b8',[x,.62,0]))],shiny:[part(box(2.16,.14,2.02,.03),'#dfe5ee',[0,1.28,0])]});
  P.sofa2end=prop({prop:[part(box(2.08,1.2,.12,.04),'#2f8076',[0,.62,0]),...[-.5,.5].map(x=>part(box(.84,.86,.06,.03),'#6cc4b8',[x,.62,.07]))],shiny:[part(box(2.2,.16,.2,.03),'#dfe5ee',[0,1.28,0]),...[-.14,.14].map(x=>part(sph(.06,8,6),'#ffd24a',[x,.72,.14]))]});
  P.sofa3=prop({shiny:[part(box(2.1,1.05,2.02,.12),'#f4f8ff',[0,.62,0]),part(box(1.7,.06,2.02,.02),'#7fd0ee',[0,1.18,0])],fabric:[-.6,0,.6].flatMap((z,i)=>[part(sph(.36,10,8),'#ffffff',[-.35+i*.3,1.17,z],[0,0,0],[1,.45,1]),part(sph(.28,10,8),'#f0fbff',[.45-i*.35,1.17,z+.3],[0,0,0],[1,.5,1])])});
  P.sofa3end=prop({shiny:[part(box(2.2,1.4,.4,.18),'#ffffff',[0,.72,0]),part(cyl(.07,.07,.5,10),'#ffd24a',[0,1.55,0]),part(cyl(.05,.05,.3,10),'#ffd24a',[0,1.75,-.12],[1.57,0,0])]});
  {const c=['#ff5f6d','#ffd24a','#4aa8ff','#5fd08a'];P.sofa4=prop({prop:[0,1].flatMap(i=>[part(box(2.06,1.28,.98,.05),c[i],[0,.66,-.5+i]),...[-.6,0,.6].map(x=>part(cyl(.17,.17,.12,14),c[i],[x,1.32,-.5+i]))])});P.sofa4end=prop({prop:[part(box(2.12,1.32,.16,.05),c[2],[0,.68,0]),...[-.6,0,.6].map(x=>part(cyl(.2,.2,.1,14),c[3],[x,.68,.1],[1.57,0,0]))]});}
  P.pot=prop({shiny:[part(cyl(.78,.7,1.5,28),'#d8405a',[0,.8,0]),part(tor(.78,.06),'#f4f6ff',[0,1.55,0],[1.57,0,0]),part(cyl(.8,.8,.12,28),'#b02d46',[0,1.66,0]),part(sph(.13),'#ffd24a',[0,1.82,0]),...[-1,1].map(s=>part(tor(.2,.06,8,16),'#f4f6ff',[s*.86,1.15,0]))],fabric:[[.2,2.2,.3],[-.25,2.5,.38],[.1,2.95,.3]].map(q=>part(sph(q[2],10,8),'#ffffff',[q[0],q[1],0]))});
  P.kettle=prop({shiny:[part(sph(.78,24,16),'#5a8fd6',[0,.85,0],[0,0,0],[1,1.05,1]),part(cyl(.5,.62,.3,20),'#3f6fb0',[0,1.6,0]),part(sph(.12),'#ffd24a',[0,1.84,0]),part(new T.CylinderGeometry(.1,.2,.8,12),'#5a8fd6',[.85,1.15,0],[0,0,-.9]),part(tor(.5,.07,8,20),'#2a2438',[0,1.95,0])]});
  P.pan=prop({shiny:[part(cyl(.8,.7,.2,26),'#3a3a4c',[-.1,.2,0]),part(box(.9,.1,.2,.04),'#c98a4b',[1,.28,0])],fabric:[part(cyl(.6,.6,.05,20),'#fff',[-.1,.32,0]),part(sph(.24,12,8),'#ffb81f',[-.05,.36,.05],[0,0,0],[1,.6,1])]});
  P.duck=prop({shiny:[part(sph(.8,22,16),'#ffdc3a',[0,.8,0],[0,0,0],[1,.95,1.15]),part(sph(.52,20,14),'#ffdc3a',[0,1.85,.3]),part(sph(.24,12,8),'#ff7a2a',[0,1.78,.82],[0,0,0],[1.1,.45,1]),part(sph(.2,10,8),'#ffdc3a',[0,1.2,-.95],[0,0,0],[1,1,1.3]),...[-1,1].map(s=>part(sph(.08,8,6),'#1c1826',[s*.24,2.0,.72]))]});
  P.soap=prop({shiny:[part(cyl(.5,.55,1.7,22),'#8fe0c8',[0,.88,0]),part(cyl(.2,.2,.3,12),'#fff',[0,1.88,0]),part(box(.2,.14,.7,.05),'#fff',[0,2.08,.2]),part(cyl(.52,.55,.6,22),'#ffffff',[0,.9,0],[0,0,0],1.02)],fabric:[[.6,.2,.3,.25],[-.6,.18,.2,.22],[.3,.15,.6,.2],[-.3,.2,-.6,.24]].map(q=>part(sph(q[3],10,8),'#ffffff',[q[0],q[1],q[2]]))});
  P.sponge=prop({fabric:[part(box(1.6,.36,1,.1),'#ffd24a',[0,.24,0]),part(box(1.6,.14,1,.05),'#4fb87a',[0,.48,0])]});
  P.teddy=prop({fabric:[part(sph(.72,20,14),'#b9783f',[0,.75,0]),part(sph(.55,20,14),'#c98a4b',[0,1.75,.05]),part(sph(.24,12,8),'#f0cfa0',[0,1.62,.52],[0,0,0],[1.1,.8,.8]),part(sph(.45,14,10),'#f0cfa0',[0,.75,.36],[0,0,0],[1,1.1,.8]),...[-1,1].flatMap(s=>[part(sph(.2,12,8),'#b9783f',[s*.42,2.2,0]),part(sph(.27,12,8),'#b9783f',[s*.68,1.0,.25]),part(sph(.3,12,8),'#b9783f',[s*.45,.25,.5])])],prop:[...[-1,1].map(s=>part(sph(.07,8,6),'#1c1826',[s*.2,1.9,.52])),part(sph(.08,8,6),'#1c1826',[0,1.72,.72])]});
  P.bricks=prop({prop:[['#ff5f6d',0,.45,.1],['#4aa8ff',.05,1.3,-.2],['#ffd24a',-.04,2.15,.3]].map(q=>part(box(1.3,.82,1.1,.08),q[0],[q[1],q[2],0],[0,q[3],0])).concat([['#fff',.45],['#fff',1.3],['#fff',2.15]].map(q=>part(box(.5,.5,1.16,.05),q[0],[0,q[1],0])))});
  P.car=prop({prop:[part(box(.95,.34,1.5,.12),'#e8405a',[0,.34,0]),part(box(.75,.26,.7,.1),'#bfe6ff',[0,.58,-.05]),...[-1,1].flatMap(s=>[-.48,.48].map(z=>part(cyl(.2,.2,.14,14),'#2a2438',[s*.48,.2,z],[0,0,1.57])))]});
  P.robot=prop({shiny:[part(cyl(.92,.97,.26,34),'#f3f1f7',[0,-.12,0]),part(cyl(.78,.82,.1,34),'#cfcbe0',[0,.05,0])],glow:[part(box(.7,.08,.08,.03),'#4aeaa0',[0,-.1,-.94],[0,0,0],1,2.2),part(tor(.95,.035,6,34),'#4aeaa0',[0,-.24,0],[1.57,0,0],1,1.6)]});
  P.double=prop({shiny:[part(cyl(.46,.46,.14,30),'#ffd24a',[0,0,0],[1.57,0,0])],prop:[part(box(.1,.42,.06,.02),'#7a1f38',[-.17,0,.09],[0,0,.6]),part(box(.1,.42,.06,.02),'#7a1f38',[-.17,0,.09],[0,0,-.6]),part(box(.24,.08,.06,.02),'#7a1f38',[.17,.15,.09]),part(box(.24,.08,.06,.02),'#7a1f38',[.17,-.15,.09]),part(box(.08,.3,.06,.02),'#7a1f38',[.17,0,.09],[0,0,-.7])]});
  P.paws=prop({fabric:[part(sph(.26,14,10),'#ff8fc0',[0,-.08,0],[0,0,0],[1.1,.9,.6]),...[-.3,-.1,.1,.3].map((x,i)=>part(sph(.11,10,8),'#ffc3dc',[x,.25+(i%3?.1:0),0],[0,0,0],[1,1.15,.6]))]});
  // ---- the roof
  P.sofa5=prop({fabric:[part(box(2.06,1.14,2.02,.04),'#9a4f46',[0,.6,0]),...[.32,.72].flatMap((y,j)=>[-.6,.05,.7].map(x=>part(box(.52,.26,2.04,.02),j?'#b2625a':'#a9584f',[x*(j?1:.92),y,0]))),part(box(2.16,.3,2.04,.14),'#f6faff',[0,1.21,0])]});
  P.sofa5end=prop({fabric:[part(box(2.1,1.2,.14,.03),'#7d3d38',[0,.62,0]),part(box(2.2,.34,.4,.14),'#f6faff',[0,1.22,.02])],shiny:[part(cyl(.36,.36,.1,20),'#3b4362',[0,.65,.08],[1.57,0,0])],glow:[part(new T.CircleGeometry(.27,18),'#ffb84a',[0,.65,.14],[0,0,0],1,1.5)]});
  P.snowman=prop({fabric:[part(sph(.85,20,14),'#f8fbff',[0,.75,0]),part(sph(.62,18,12),'#f8fbff',[0,1.85,0]),part(sph(.44,18,12),'#f8fbff',[0,2.66,0]),part(tor(.42,.12,8,20),'#e0476b',[0,2.26,0],[1.57,0,0]),part(box(.24,.7,.12,.04),'#e0476b',[.28,1.95,.5],[.1,0,.2]),part(new T.ConeGeometry(.08,.5,10),'#ff8a3d',[0,2.64,.62],[1.57,0,0])],prop:[...[-1,1].map(s=>part(sph(.06),'#1c1826',[s*.16,2.8,.38])),...[1.6,1.9].map(y=>part(sph(.07),'#1c1826',[0,y,.6])),part(cyl(.34,.34,.45,18),'#262440',[0,3.2,0]),part(cyl(.52,.52,.07,20),'#262440',[0,3.0,0]),...[-1,1].map(s=>part(cyl(.035,.05,1.1,6),'#6b4a34',[s*.95,2.05,0],[0,0,-s*1.0]))]});
  P.chimney=prop({fabric:[part(box(1.5,2.3,1.2,.05),'#a9584f',[0,1.15,0]),...[.4,1,1.6].map(y=>part(box(1.54,.07,1.24,.01),'#d9b0a6',[0,y,0])),part(box(1.8,.28,1.5,.1),'#8a4540',[0,2.4,0]),part(box(1.84,.26,1.54,.12),'#f6faff',[0,2.62,0]),...[[0,3.1,.3],[.2,3.55,.38],[-.05,4.05,.3]].map(q=>part(sph(q[2],10,8),'#c9d2ea',[q[0],q[1],0]))]});
  P.gift=prop({shiny:[part(box(1,.62,.9,.05),'#e0344e',[-.2,.33,0],[0,.2,0]),part(box(.7,.5,.66,.05),'#2f9d6a',[.6,.27,.15],[0,-.3,0])],prop:[part(box(.18,.64,.92,.02),'#ffd24a',[-.2,.335,0],[0,.2,0]),part(box(1.02,.64,.16,.02),'#ffd24a',[-.2,.335,0],[0,.2,0]),part(box(.14,.52,.68,.02),'#fff',[.6,.275,.15],[0,-.3,0]),...[-1,1].map(s=>part(tor(.13,.04,6,14),'#ffd24a',[-.2+s*.13,.72,0],[0,.5,0]))]});
  // power-ups
  {const h=new T.TorusGeometry(.42,.16,12,24,Math.PI);P.magnet=prop({shiny:[part(h,'#ff3f5f',[0,.1,0]),part(cyl(.16,.16,.42),'#ff3f5f',[.42,-.1,0]),part(cyl(.16,.16,.42),'#ff3f5f',[-.42,-.1,0]),part(cyl(.165,.165,.2),'#f5f5ff',[.42,-.36,0]),part(cyl(.165,.165,.2),'#f5f5ff',[-.42,-.36,0])]});}
  {P.shield=prop({shiny:[part(sph(.3),'#8fe9ff',[0,0,0])]});const b=new T.Mesh(sph(.62,24,16),mats.bubble);P.shield.add(b);}
  // things on the walls: built facing +z, back at z=0
  const W={},gold='#d9a441',wd='#7a4a2c',wl='#a86a3f';
  {const a=[part(box(2.5,4.35,.16,.03),'#e9dcc4',[0,2.17,.06]),part(box(2.02,4,.16,.03),wd,[0,2,.13])];for(const x of[-.47,.47])for(const[y,h]of[[1.05,1.5],[2.85,1.75]]){a.push(part(box(.74,h,.05,.02),'#4e2c19',[x,y,.21]),part(box(.6,h-.16,.06,.03),wl,[x,y,.225]));}a.push(part(sph(.1),gold,[.82,1.95,.32]),part(cyl(.13,.13,.04,16),gold,[.82,1.95,.22],[1.57,0,0]));
   W.door=prop({prop:a,glow:[part(box(1.9,.05,.02,.005),'#ffb45a',[0,.035,.225],[0,0,0],1,2.2)]});}
  {const f=(i,w)=>{const g=new T.PlaneGeometry(w,w),u=g.attributes.uv;for(let k=0;k<4;k++)u.setX(k,u.getX(k)*.496+.002+i*.5);return prop({art:[part(g,'#ffffff',[0,3.45,.1],[0,0,0],1,1.2)],shiny:[part(box(w+.42,.2,.14,.05),gold,[0,3.45+w/2+.1,.08]),part(box(w+.42,.2,.14,.05),gold,[0,3.45-w/2-.1,.08]),part(box(.2,w+.3,.14,.05),gold,[-w/2-.1,3.45,.08]),part(box(.2,w+.3,.14,.05),gold,[w/2+.1,3.45,.08])]});};W.photo=f(0,1.5);W.art=f(1,1.35);}
  {const pr=[part(box(2.7,.22,.36,.05),'#efe4cf',[0,1.95,.16]),part(box(2.6,.2,.2,.04),'#efe4cf',[0,4.95,.1]),part(box(.1,2.8,.12,.02),'#efe4cf',[0,3.45,.08]),part(box(2.3,.1,.12,.02),'#efe4cf',[0,3.6,.08]),part(cyl(.05,.05,3.5,8),gold,[0,5.1,.3],[0,0,1.57])];for(const s of[-1,1])pr.push(part(box(.16,3,.2,.03),'#efe4cf',[s*1.2,3.45,.1]));
   const fa=[];for(const s of[-1,1]){const g=new T.PlaneGeometry(.95,3.7,14,1),p=g.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getX(k)*21)*.09);g.computeVertexNormals();fa.push(part(g,'#b5485f',[s*1.45,3.25,.32]));}
   const pane=new T.PlaneGeometry(2.3,2.8);W.window=prop({prop:pr,fabric:fa,glow:[part(pane,'#2f4fa8',[0,3.45,.03],[0,0,0],1,1.5),part(new T.CircleGeometry(.34,22),'#fff3cf',[.5,4.25,.04],[0,0,0],1,1.6),...[[-.7,4.4],[-.3,3.1],[.8,3.2],[-.85,2.6],[.25,2.5],[-.35,4],[.95,2.4]].map(q=>part(new T.CircleGeometry(.03,6),'#ffffff',[q[0],q[1],.04],[0,0,0],1,1.8))]});
   const pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute([-1.1,.03,1.1,.05,.03,1.1,-.35,.03,4.6,-1.6,.03,4.6, .2,.03,1.1,1.2,.03,1.1,.95,.03,4.6,-.1,.03,4.6],3));pg.setIndex([0,2,1,0,3,2,4,6,5,4,7,6]);const pm=new T.Mesh(pg,mats.moon);pm.renderOrder=2;W.window.add(pm);}
  {const a=[part(box(2.2,.12,.82,.03),wl,[0,1.62,.45]),part(box(2,.34,.7,.03),wd,[0,1.4,.42]),part(sph(.06),gold,[-.5,1.4,.8]),part(sph(.06),gold,[.5,1.4,.8]),part(new T.SphereGeometry(.24,18,12),'#3a7ca5',[-.55,1.92,.42],[0,0,0],[1,1.15,1]),part(cyl(.1,.12,.25),'#3a7ca5',[-.55,2.2,.42]),part(box(.6,.12,.42,.02),'#c4483f',[.45,1.74,.42]),part(box(.52,.12,.4,.02),'#e0b04a',[.47,1.86,.42],[0,.2,0])];for(const x of[-.95,.95])for(const z of[.14,.74])a.push(part(cyl(.045,.03,1.3,8),wd,[x,.65,z]));for(let i=0;i<7;i++){const t=i*2.4,r=.1+i*.035;a.push(part(cyl(.012,.012,.5,5),'#4c8a52',[-.55+Math.cos(t)*r*.6,2.5,.42+Math.sin(t)*r*.6]),part(sph(.11,9,7),i%2?'#ff8fab':'#ffd9e2',[-.55+Math.cos(t)*r*1.2,2.72+(i%3)*.1,.42+Math.sin(t)*r*1.2]));}W.console=prop({prop:a});}
  {const a=[part(box(2.6,4.4,.1,.02),'#3d2215',[0,2.2,.06])];for(const x of[-1.27,1.27])a.push(part(box(.12,4.4,.62,.03),wd,[x,2.2,.32]));for(let r=0;r<5;r++){a.push(part(box(2.55,.1,.62,.02),wd,[0,.12+r*1.05,.32]));if(r<4)for(let x=-1.12,i=0;x<1.05;i++){const w=.13+((i*37+r*17)%7)*.022,h=.6+((i*53+r*29)%9)*.03;if((i*7+r*3)%11!==4)a.push(part(new T.BoxGeometry(w,h,.42),['#a53a3f','#2f6f8f','#c98f35','#5b4a94','#3f7f58','#d8c8a8'][(i*5+r*2)%6],[x+w/2,.17+r*1.05+h/2,.34]));x+=w+.012;}}W.shelf=prop({prop:a});}
  {const a=[part(box(1.05,.5,.62,.05),wd,[0,.25,.34]),part(box(.8,2.4,.5,.04),wl,[0,1.7,.3]),part(box(.5,1.7,.05,.02),'#20140e',[0,1.65,.55]),part(box(1.05,1.1,.6,.06),wd,[0,3.35,.33]),part(new T.ConeGeometry(.72,.5,4),wd,[0,4.12,.33],[0,.785,0],[1,1,.6])];W.clock=prop({prop:a,shiny:[part(sph(.17),gold,[.07,1.2,.6],[0,0,0],[1,1,.3]),part(box(.04,1.1,.03,.01),gold,[.03,1.8,.59])],glow:[part(new T.CircleGeometry(.4,28),'#ffe9bd',[0,3.35,.645],[0,0,0],1,.8),part(box(.04,.3,.02,.005),'#2a1a10',[0,3.47,.66]),part(box(.2,.04,.02,.005),'#2a1a10',[.09,3.35,.66])]});}
  {const a=[part(cyl(.4,.3,.75,20),'#c9683f',[0,.38,.52]),part(tor(.4,.05),'#e08a5c',[0,.75,.52],[1.57,0,0])],fa=[];for(let i=0;i<11;i++){const t=i*2.4,l=1+((i*7)%5)*.22;fa.push(part(sph(.5,10,6),i%2?'#3f8f5c':'#2f7550',[Math.cos(t)*.2,.55+l*.55,.52+Math.sin(t)*.16],[Math.sin(t)*.55,0,-Math.cos(t)*.55],[.2,l*1.1,.09]));}W.plant=prop({prop:a,fabric:fa});}
  W.fridge=prop({shiny:[part(box(2,4.2,.75,.12),'#ffb3c4',[0,2.1,.4]),part(box(1.9,.05,.78,.01),'#d9829a',[0,2.75,.4]),part(box(.08,.9,.1,.03),'#f4f6ff',[-.75,3.3,.82]),part(box(.08,1.3,.1,.03),'#f4f6ff',[-.75,1.8,.82])],prop:[part(box(.3,.36,.03,.01),'#ffe08a',[.3,3.4,.79],[0,0,.12]),part(box(.26,.26,.03,.01),'#8edcc6',[-.1,3.1,.79],[0,0,-.1])]});
  W.stove=prop({shiny:[part(box(2.2,1.9,.72,.05),'#f0f2f8',[0,.95,.38]),part(box(1.6,.9,.05,.04),'#262436',[0,.85,.76]),part(cyl(.05,.05,1.5,8),'#ffd24a',[0,1.45,.82],[0,0,1.57]),part(box(2,.7,.5,.05),'#cfd5e0',[0,4.6,.28])],glow:[part(box(1.2,.5,.02,.01),'#ff8a3d',[0,.85,.79],[0,0,0],1,1.1)],prop:[-.5,.5].map(x=>part(cyl(.3,.27,.35,16),x<0?'#e8536f':'#3aa6a0',[x,2.1,.4]))});
  W.pans=prop({shiny:[part(cyl(.04,.04,2.6,8),'#ffd24a',[0,4.2,.25],[0,0,1.57]),...[-.9,-.3,.35,.95].map((x,i)=>part(cyl(.26+i%2*.1,.26+i%2*.1,.09,18),['#e08a5c','#8d88a8','#e08a5c','#565077'][i],[x,3.45,.2],[1.57,0,0])),...[-.9,-.3,.35,.95].map(x=>part(box(.06,.55,.05,.01),'#3d3759',[x,3.95,.22]))]});
  W.sink=prop({shiny:[part(box(2,.35,.75,.12),'#ffffff',[0,1.5,.42]),part(cyl(.2,.3,1.35,14),'#f0f4fa',[0,.68,.35]),part(cyl(.05,.05,.4,8),'#ffd24a',[0,1.85,.25]),part(cyl(.04,.04,.3,8),'#ffd24a',[0,2.03,.38],[1.57,0,0]),part(cyl(.85,.85,.08,32),'#ffd24a',[0,3.4,.06],[1.57,0,0],[1,1,1.25])],glow:[part(new T.CircleGeometry(.76,30),'#9fc8e8',[0,3.4,.115],[0,0,0],[1,1.25,1],.55)]});
  W.towel=prop({shiny:[part(cyl(.045,.045,2,8),'#ffd24a',[0,3.1,.3],[0,0,1.57])],fabric:[part(box(.85,1.7,.12,.05),'#ff8fab',[-.48,2.3,.3]),part(box(.8,1.4,.12,.05),'#fff3dc',[.48,2.45,.3]),part(box(.85,.14,.13,.02),'#fff',[-.48,1.7,.3])]});
  W.toys=prop({prop:[part(box(2.4,2.6,.6,.06),'#fff3dc',[0,1.3,.32]),...[0,1,2,3].map(i=>part(box(1.05,1.05,.1,.03),['#ff7f9c','#7fd0e8','#ffcf5e','#8edcc6'][i],[i%2?.57:-.57,i<2?.7:1.9,.62])),...[0,1,2,3].map(i=>part(sph(.07,8,6),'#fff',[i%2?.57:-.57,i<2?.7:1.9,.7])),part(sph(.35),'#ff5f6d',[-.6,2.95,.32]),part(box(.5,.5,.5,.05),'#4aa8ff',[.5,2.85,.32],[0,.4,0])]});
  W.tree=prop({fabric:[part(cyl(.14,.18,.6,10),'#6b4a34',[0,.3,.7]),...[[1.0,1.3,1.1],[.8,1.2,1.95],[.55,1.1,2.8]].map(q=>part(new T.ConeGeometry(q[0]*.78,q[1],12),'#2f7a52',[0,q[2],.7])),...[[.74,1.5],[.58,2.35],[.38,3.15]].map(q=>part(new T.ConeGeometry(q[0]*.72,.34,12),'#f4f8ff',[0,q[1]+.12,.7]))],glow:[part(sph(.13),'#ffe27a',[0,3.5,.7],[0,0,0],1,2.4),...Array.from({length:12},(_,i)=>part(sph(.055,6,5),['#ff5f6d','#ffd24a','#6fb8ff','#8effa0'][i%4],[Math.cos(i*2.4)*(.74-i*.045),.85+i*.2,.7+Math.sin(i*2.4)*(.74-i*.045)],[0,0,0],1,2))]});
  W.antenna=prop({shiny:[part(cyl(.04,.05,3.4,8),'#8d96b8',[0,1.7,.4]),...[0,1,2,3].map(i=>part(cyl(.025,.025,1.5-i*.25,6),'#8d96b8',[0,2.5+i*.25,.4],[0,0,1.57])),part(new T.SphereGeometry(.5,16,8,0,6.3,0,1),'#c9d2ea',[.35,1.3,.6],[1.9,0,.4])]});
  W.snowpile=prop({fabric:[[0,.25,.6,.7],[.6,.15,.5,.45],[-.6,.18,.55,.5]].map(q=>part(sph(q[3],12,8),'#f4f8ff',[q[0],q[1],q[2]],[0,0,0],[1,.62,.8]))});
  W.gifts=prop({shiny:[part(box(.9,.8,.7,.05),'#4a7fe0',[-.35,.4,.55],[0,.2,0]),part(box(.6,.5,.6,.05),'#e0344e',[.45,.25,.6]),part(box(.5,.4,.5,.05),'#ffd24a',[-.2,1,.5],[0,.5,0])],prop:[part(box(.14,.82,.72,.02),'#fff',[-.35,.41,.55],[0,.2,0]),part(box(.12,.52,.62,.02),'#ffd24a',[.45,.255,.6])]});
  P.post=prop({shiny:[part(cyl(.05,.08,3.4,10),'#2c3352',[0,1.7,.58]),part(box(.36,.06,.36,.02),'#2c3352',[0,3.28,.58]),part(new T.ConeGeometry(.3,.24,4),'#2c3352',[0,3.94,.58],[0,.785,0])],glow:[part(box(.27,.44,.27,.03),'#ffc56a',[0,3.55,.58],[0,0,0],1,1.9)],fabric:[part(sph(.2),'#f4f8ff',[0,4.0,.58],[0,0,0],[1,.45,1])]});
  P.bulbs=['#ff5f6d','#ffd24a','#6fb8ff','#8effa0'].map(c=>prop({glow:[part(sph(.075,8,6),c,[0,0,0],[0,0,0],1,2.3)]}).children[0].geometry);
  P.sign=prop({prop:[part(box(6.4,1.7,.12,.06),'#4a2f36',[0,2.75,-.12]),part(box(6.7,.2,.3,.08),'#f4f8ff',[0,3.68,-.08]),...[-2.6,2.6].map(x=>part(cyl(.08,.08,2.2,8),'#3a2630',[x,1.1,-.12]))]});
  // houses across the street, with lit windows
  P.house=[0,1,2].map(k=>{const w=7+k*1.5,h=16,d=7,g=[part(box(w,h,d,.05),['#5d4a72','#4a5684','#6e4a58'][k],[0,-h/2,0]),part(box(w+.5,.5,d+.5,.18),'#eaf1ff',[0,.1,0])],l=[];for(const s of[-1,1])for(let y=0;y<4;y++)for(let i=0;i<4;i++)if((i*7+y*5+k*3+(s>0?2:0))%5>1)l.push(part(new T.PlaneGeometry(.9,1.2),(i+y)%3?'#ffc76b':'#ffe9b0',[s*(w/2+.02),-1.7-y*2.4,-d/2+1.1+i*1.6],[0,s*1.57,0],1,1.2));return prop({prop:g,glow:l});});
  P.wall=W;
  P.sconce=prop({shiny:[part(cyl(.2,.2,.06,18),gold,[0,3.1,.04],[1.57,0,0]),part(cyl(.035,.035,.55,8),gold,[0,3.1,.3],[1.57,0,0]),part(cyl(.035,.035,.3,8),gold,[0,3.22,.58]),part(sph(.07),gold,[0,3.06,.58])],glow:[part(new T.CylinderGeometry(.2,.36,.5,20,1,true),'#ffc987',[0,3.55,.58],[0,0,0],1,1.9),part(new T.CircleGeometry(.2,16),'#fff0d0',[0,3.79,.58],[-1.57,0,0],1,2.4)]});
  P.pendant=prop({shiny:[part(cyl(.02,.02,.25,6),gold,[0,5.7,0]),part(sph(.12),gold,[0,5.55,0])],glow:[part(sph(.36,20,14),'#ffd9a0',[0,5.2,0],[0,0,0],1,2.2)]});
  P.pillow=(()=>{const g=mergeGeometries([part(pillowGeo(1,.44,.8,8),'#ffffff'),part(sph(.05,6,4),'#ffffff',[.47,0,.37]),part(sph(.05,6,4),'#ffffff',[-.47,0,.37]),part(sph(.05,6,4),'#ffffff',[.47,0,-.37]),part(sph(.05,6,4),'#ffffff',[-.47,0,-.37])]);return g;})();
  return P;
}
// Things Muffin can wear, placed on the head bone
export function makeHats(){const y=.47,z=-.15,G='#ffd24a',H={};
  H.flower=prop({fabric:[0,1,2,3,4].map(i=>part(sph(.075,10,8),'#ff8fc0',[-.2+Math.cos(i*1.257)*.085,y+.03+Math.sin(i*1.257)*.085,z-.13],[0,0,0],[1,1,.5])).concat(part(sph(.05,8,6),G,[-.2,y+.03,z-.17]))});
  H.party=prop({fabric:[part(new T.ConeGeometry(.17,.46,22),'#7f6bff',[0,y+.18,z]),part(tor(.13,.022),'#ff7f9c',[0,y+.1,z],[1.57,0,0]),part(tor(.085,.022),G,[0,y+.22,z],[1.57,0,0]),part(sph(.075,10,8),'#fff',[0,y+.43,z])]});
  H.beret=prop({fabric:[part(sph(.29,20,12),'#d8344e',[.05,y+.04,z],[0,0,-.18],[1.1,.4,1.05]),part(cyl(.015,.015,.09,6),'#a01f38',[.07,y+.18,z])]});
  H.glasses=prop({shiny:[...[-1,1].map(s=>part(tor(.112,.017,8,24),'#1c1826',[s*.145,.135,-.525],[0,-s*.2,0])),part(box(.09,.022,.02,.005),'#1c1826',[0,.15,-.54])]});
  H.phones=prop({prop:[part(new T.TorusGeometry(.37,.035,8,24,Math.PI),'#f4f4ff',[0,.16,z]),...[-1,1].map(s=>part(cyl(.13,.13,.1,18),'#ff5f93',[s*.37,.17,z],[0,0,1.57]))]});
  H.chef=prop({fabric:[part(cyl(.2,.19,.18,20),'#fff',[0,y+.05,z]),...[0,1,2,3,4].map(i=>part(sph(.13,12,8),'#fffdf5',[Math.cos(i*1.257)*.12,y+.2,z+Math.sin(i*1.257)*.12])),part(sph(.15,12,8),'#fff',[0,y+.27,z])]});
  H.crown=prop({shiny:[part(new T.CylinderGeometry(.2,.18,.13,20,1,true),G,[0,y+.05,z]),...[0,1,2,3,4,5].map(i=>part(new T.ConeGeometry(.05,.15,6),G,[Math.cos(i*1.047)*.185,y+.17,z+Math.sin(i*1.047)*.185])),part(sph(.035,8,6),'#ff3f5f',[0,y+.06,z-.2])]});
  H.wizard=prop({fabric:[part(cyl(.36,.36,.03,26),'#3a2f8f',[0,y-.0,z]),part(new T.ConeGeometry(.22,.62,22),'#4b3dbb',[0,y+.3,z],[.12,0,0]),part(tor(.2,.03),G,[0,y+.05,z],[1.57,0,0])],glow:[part(sph(.03,6,5),G,[.08,y+.25,z-.14],[0,0,0],1,2),part(sph(.024,6,5),'#fff',[-.07,y+.38,z-.1],[0,0,0],1,2)]});
  H.halo=prop({glow:[part(tor(.2,.028,8,30),'#ffe9a0',[0,y+.24,z],[1.45,0,0],1,2)]});
  H.santa=prop({fabric:[part(tor(.2,.06),'#fff',[0,y+.02,z],[1.57,0,0]),part(new T.ConeGeometry(.2,.42,20),'#e02f3f',[0,y+.2,z],[.25,0,.18]),part(sph(.075,10,8),'#fff',[-.09,y+.4,z+.08])]});
  return H;}
// Night sky with a big moon, stars, a band of northern light and the city on the horizon; and snow that wraps round the camera
export function makeSky(scene){const u={t:{value:0},k:{value:0}},dome=new T.Mesh(new T.SphereGeometry(180,32,20),new T.ShaderMaterial({uniforms:u,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`varying vec3 d;uniform float t;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){vec3 v=normalize(d);float y=v.y,a=atan(v.x,v.z);vec3 c=mix(vec3(.10,.10,.28),vec3(.012,.018,.075),smoothstep(-.05,.65,y));c+=vec3(.34,.13,.22)*exp(-pow((y+.03)*9.,2.));
vec2 q=vec2(a*34.,y*52.),i=floor(q),f=fract(q)-.5;float r=h(i);c+=step(.8,r)*smoothstep(.12,.0,length(f-(vec2(h(i+3.),h(i+7.))-.5)*.6))*(.55+.45*sin(t*2.+r*60.))*smoothstep(.02,.2,y);
float w=sin(a*3.+t*.12)*.06+sin(a*7.-t*.2)*.025,b=exp(-pow((y-.34-w)*8.,2.));c+=(vec3(.05,.5,.34)*b+vec3(.28,.1,.5)*exp(-pow((y-.46-w)*7.,2.)))*(.35+.2*sin(a*22.+t*.7))*.8;
vec3 m=normalize(vec3(-.34,.36,-1.));float s=dot(v,m);c+=vec3(1.,.95,.82)*(smoothstep(.9925,.9932,s)*(.92-.16*h(floor(v.xy*46.)))+pow(max(s,0.),70.)*.22);
float n=floor(a*26.),H=.012+.075*h(vec2(n,1.))*step(.25,h(vec2(n,5.)));if(y<H&&y>-.35){vec2 g=vec2(fract(a*26.)*5.,y*150.);float l=step(.62,h(floor(g)+n*7.))*step(.25,fract(g.x))*step(.35,fract(g.y));c=vec3(.025,.03,.085)+vec3(1.,.7,.32)*l*.55*smoothstep(-.3,.0,y);}
gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}`}));dome.renderOrder=4;dome.frustumCulled=false;dome.visible=false;scene.add(dome);
  const N=700,p=new Float32Array(N*3);for(let i=0;i<N*3;i++)p[i]=Math.random();const snow=new T.Points(new T.BufferGeometry().setAttribute('position',new T.BufferAttribute(p,3)),new T.ShaderMaterial({uniforms:{t:u.t,c:{value:new T.Vector3()},px:{value:1}},transparent:true,depthWrite:false,
    vertexShader:'uniform float t,px;uniform vec3 c;varying float a;void main(){vec3 B=vec3(26.,13.,30.),q=position*B;q.y-=t*(2.2+position.x*1.6);q.x+=sin(t*.9+position.z*40.)*.8+t*.9;q=mod(q-c+B*.5,B)-B*.5;vec4 m=viewMatrix*vec4(c+q,1.);a=smoothstep(.6,2.5,-m.z)*(1.-smoothstep(11.,15.,-m.z));gl_PointSize=px*(26.+position.y*22.)/max(1.,-m.z);gl_Position=projectionMatrix*m;}',
    fragmentShader:'varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(.95,.97,1.,smoothstep(.5,.12,r)*a*.85);}'}));snow.frustumCulled=false;snow.visible=false;snow.renderOrder=6;scene.add(snow);
  return{update(cam,t,near,on,px){dome.visible=near;snow.visible=on;if(!near)return;u.t.value=t;dome.position.copy(cam);snow.material.uniforms.c.value.copy(cam);snow.material.uniforms.px.value=px;}};}
// Three faces painted on one smooth head: 0 cross and shouting, 1 beaming with her eyes shut, 2 asleep.
// The canvas covers the front of the head, 1.9 radians across and 1.9 high.
