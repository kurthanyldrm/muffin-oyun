// The family. One of them dozes in the armchair, wakes up when the vase goes, and runs after Muffin: mother, father or
// daughter, all on the same skeleton. Cartoon figures; what makes them different is in WHO.
import {LIVE} from './shade.js';
import * as T from 'three';
import {lit,cut} from './light.js';
import {part,prop,cyl,sph,box,tor,canvasTex} from './world.js';
const D=Math.PI/180,clamp=(v,a,b)=>Math.min(b,Math.max(a,v)),clamp1=x=>clamp(x,-1,1),sm=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x);},lerp=(a,b,t)=>a+(b-a)*t;
// the trunk, from the hem up: height, half width, depth to the front, depth to the back
const W0=[[-.15,.322,.232,.262],[-.09,.348,.242,.29],[.0,.334,.236,.282],[.09,.284,.212,.23],[.18,.236,.186,.182],[.26,.23,.186,.17],[.36,.252,.208,.182],[.47,.276,.25,.2],[.56,.286,.258,.212],[.65,.284,.226,.216],[.73,.262,.182,.204],[.8,.2,.142,.166],[.86,.135,.11,.13],[.92,.09,.085,.095]],
  M0=[[-.14,.312,.232,.24],[-.08,.326,.24,.25],[.04,.322,.248,.238],[.16,.318,.25,.226],[.28,.336,.256,.23],[.4,.372,.272,.244],[.5,.402,.288,.258],[.6,.424,.284,.268],[.69,.424,.254,.262],[.77,.385,.204,.232],[.84,.27,.156,.186],[.9,.145,.122,.14],[.94,.115,.105,.12]],
  // thigh and shin: radius, height below the joint
  WL=[[[.001,.17],[.135,.13],[.186,.03],[.172,-.09],[.132,-.27],[.106,-.42]],[[.106,0],[.114,-.09],[.092,-.23],[.076,-.36]]],
  ML=[[[.001,.17],[.13,.13],[.18,.04],[.18,-.08],[.156,-.26],[.13,-.42]],[[.13,0],[.138,-.1],[.118,-.24],[.106,-.36]]],
  WA=[[.001,.095],[.062,.07],[.09,-.005],[.086,-.08],[.078,-.25],[.07,-.42]],MA=[[.001,.125],[.095,.09],[.142,-.005],[.136,-.1],[.122,-.24],[.104,-.42]];
export const WHO={
  mother:{size:1,skin:'#f5c6a5',hair:'#94502e',tail:'#c07842',light:'#dda066',top:'#169a7c',band:'#0f7a63',legs:'#414c80',hem:'#333c68',sash:'#33407a',body:W0,limb:WL,arms:WA,hip:.158,sway:1.45,head:.92,vee:.6,wrap:1,shoulder:.262,arm:.86,gold:'#ffc64a',hoops:.105,style:'pony',jaw:.27,nose:1,slip:'#b5362a',sock:'#c9b98f',
    face:{brow:1,browC:'#54291a',iris:['#5b3219','#8a5228'],liner:8,wing:1,lip:'#cf2f47',lipD:'#8e1730',blush:.42,shade:.38}},
  father:{size:1.1,skin:'#ebb796',hair:'#3a393f',tail:'#3a393f',light:'#8b8f9b',top:'#a3213f',band:'#7e1730',legs:'#454d61',hem:'#383f50',body:M0,limb:ML,arms:MA,hip:.165,sway:.6,head:.94,vee:.64,seam:1,shoulder:.385,arm:1.24,style:'short',glasses:'#1d1b20',man:1,jaw:0,nose:1.35,slip:'#8a5f45',sock:'#6f7786',
    face:{browC:'#2b2523'}},
  daughter:{size:.98,skin:'#f8cfb4',hair:'#54301f',tail:'#5f3824',light:'#80502f',top:'#363843',band:'#1c1d25',legs:'#44588c',hem:'#36477a',body:W0,limb:WL,arms:WA,hip:.155,sway:1.5,head:.92,vee:.7,shoulder:.258,arm:.82,gold:'#d8dbe4',hoops:.1,style:'long',jaw:.31,nose:.8,slip:'#c98a74',sock:'#e6e0d2',
    face:{brow:1.05,browC:'#38211a',iris:['#4a2a18','#7a4a2a'],liner:7,wing:1.2,lip:'#d0393f',lipD:'#8e1b28',blush:.4,shade:.3}}};
// hairline: above zero there is hair. ax and ay are the angles from the middle of the face
const hairline=(w0,ax,ay)=>{const w=Math.abs(ax);if(w0.style==='short')return Math.max(ay-(.7-.12*w*w+.15*Math.exp(-((w-.6)**2)/.05)),w-1.12-.3*sm(-.12,-.3,ay));if(w0.style==='long')return Math.max(ay-(.68-.42*w*w+.07*Math.exp(-w*w*45)),w-1.02-.34*sm(.2,-.5,ay));return Math.max(ay-(.6-.3*w*w+.04*Math.exp(-w*w*30)),w-1.1-.3*sm(.1,-.5,ay));};
// A man's face: low straight brows, narrow deep-set eyes, a long nose, thin lips and a day of beard. Same three moods.
const manFace=(g,c,k,f,soft,line,fill)=>{const ey=228,D='rgba(92,48,34,';
  // beard shadow along the jaw, over the lip and on the chin, first as a haze and then hair by hair
  const B=[[0,324,74,1.35,.4,.34],[0,436,120,1.3,.62,.36],[118,412,96,1.1,.8,.26],[190,366,88,.9,1,.24],[236,300,70,.7,1.2,.2]];for(const[x,y,R,sx,sy,a]of B)for(const q of x?[-1,1]:[1])soft(c+q*x,y,R,`rgba(70,66,78,${a})`,sx,sy);
  let seed=7;const rnd=()=>(seed=seed*16807%2147483647)/2147483647;g.fillStyle='rgba(52,46,52,.3)';for(let i=0;i<2600;i++){const b=B[i%5],a=rnd()*6.28,d=Math.sqrt(rnd())*b[2]*.8,q=rnd()<.5?-1:1,x=q*b[0]+Math.cos(a)*d*b[3],y=b[1]+Math.sin(a)*d*b[4];if(Math.abs(x)<62&&y>334&&y<392)continue;g.fillRect(c+x,y,1.2,1.9);}
  for(const q of[-1,1]){g.save();g.translate(c,0);g.scale(q,1);
    soft(74,214,62,D+'.42)',1.25,.62);soft(30,226,34,D+'.34)',.6,1.3); // sockets and the sides of the nose bridge
    soft(128,300,46,'rgba(214,120,92,.2)',1.1,.8);
    if(k===0){const eye=()=>{g.moveTo(41,ey+7);g.quadraticCurveTo(70,ey-17,114,ey-3);g.quadraticCurveTo(82,ey+18,41,ey+7);};fill('#f6efe9',eye);g.save();g.beginPath();eye();g.clip();fill('#2e1c13',()=>g.arc(76,ey-2,15,0,7));fill('#5d3c25',()=>g.arc(76,ey+2,10,0,7));fill('#140b08',()=>g.arc(76,ey-2,7.5,0,7));g.fillStyle='rgba(40,20,16,.4)';g.fillRect(36,ey-22,90,14);g.restore();fill('#fff',()=>g.arc(76-q*5,ey-6,3.4,0,7));
      line('#2a1712',5.5,()=>{g.moveTo(40,ey+7);g.quadraticCurveTo(70,ey-18,117,ey-2);});line(D+'.5)',3,()=>{g.moveTo(46,ey-9);g.quadraticCurveTo(78,ey-27,122,ey-9);});line(D+'.4)',3,()=>{g.moveTo(50,ey+20);g.quadraticCurveTo(84,ey+31,114,ey+16);});
    }else{const up=k===1;line('#2a1712',6,()=>{g.moveTo(43,ey+6);g.quadraticCurveTo(78,ey+6-(up?20:-16),114,ey+3);});if(up)line(D+'.45)',3,()=>{g.moveTo(50,ey+18);g.quadraticCurveTo(82,ey+10,116,ey+17);});else line(D+'.4)',3,()=>{g.moveTo(46,ey-8);g.quadraticCurveTo(78,ey-20,116,ey-7);});}
    for(let i=0;i<3;i++)line(D+(k===1?'.45)':'.28)'),3,()=>{g.moveTo(126,ey-4+i*9);g.lineTo(150+(i%2)*6,ey-12+i*15);}); // crow's feet
    // brow: one thick bar, squared off at the nose, with the hairs drawn in
    const y0=k===0?202:k===1?186:192,din=k===0?11:0,top=x=>y0-12+din*(1-x)-13*Math.sin(x*2.2)*.8+(k===0?-5*x:7*x),th=x=>21-11*x*x;fill(f.browC,()=>{for(let i=0;i<=12;i++){const x=i/12;g[i?'lineTo':'moveTo'](26+104*x,top(x));}for(let i=12;i>=0;i--){const x=i/12;g.lineTo(26+104*x,top(x)+th(x));}});for(let i=0;i<34;i++){const x=i/33;line(i%4?f.browC:'#5b514e',2.4,()=>{const X=26+102*x,Y=top(x)+th(x)*(.3+.6*((i*7)%5)/5);g.moveTo(X,Y);g.lineTo(X+9,Y-5+4*x-th(x)*.12);});}
    line(D+(k===1?'.55)':'.42)'),4.5,()=>{g.moveTo(47,292);g.quadraticCurveTo(80,312,84,k===1?352:362);});if(k===0)line(D+'.55)',4,()=>{g.moveTo(9,196);g.quadraticCurveTo(13,184,10,170);});
    g.restore();}
  for(let i=0;i<2;i++)line(D+'.2)',3,()=>{g.moveTo(c-78,140-i*20);g.quadraticCurveTo(c,131-i*20,c+78,140-i*20);});
  // nose: light down the ridge, wide wings, a shadow under the tip
  soft(c,236,60,'rgba(255,244,226,.5)',.2,1);soft(c,280,17,'rgba(255,244,226,.55)',1.1,.9);soft(c,307,30,D+'.55)',1.5,.42);for(const q of[-1,1]){soft(c+q*15,302,8,'rgba(60,26,20,.85)',1.25,.7);line(D+'.6)',4,()=>{g.moveTo(c+q*30,282);g.quadraticCurveTo(c+q*41,296,c+q*28,305);});}
  const lip='#a9705f';
  if(k===0){fill(lip,()=>{g.moveTo(c-50,347);g.quadraticCurveTo(c-20,333,c,338);g.quadraticCurveTo(c+20,333,c+50,347);g.quadraticCurveTo(c+44,389,c+22,391);g.lineTo(c-22,391);g.quadraticCurveTo(c-44,389,c-50,347);});fill('#3a0d14',()=>{g.moveTo(c-43,349);g.quadraticCurveTo(c,340,c+43,349);g.quadraticCurveTo(c+37,382,c+20,383);g.lineTo(c-20,383);g.quadraticCurveTo(c-37,382,c-43,349);});fill('#f4ede4',()=>{g.moveTo(c-39,349);g.quadraticCurveTo(c,341,c+39,349);g.lineTo(c+35,358);g.quadraticCurveTo(c,355,c-35,358);});fill('#b5525c',()=>g.ellipse(c,378,20,6,0,Math.PI,0));}
  else if(k===1){fill(lip,()=>{g.moveTo(c-64,336);g.quadraticCurveTo(c,344,c+64,336);g.bezierCurveTo(c+44,382,c-44,382,c-64,336);});fill('#f4ede4',()=>{g.moveTo(c-54,342);g.quadraticCurveTo(c,349,c+54,342);g.bezierCurveTo(c+36,372,c-36,372,c-54,342);});line('rgba(120,80,70,.3)',2,()=>{for(const x of[-28,-10,10,28]){g.moveTo(c+x,347);g.lineTo(c+x*.92,361);}});}
  else{line('#7a4438',5,()=>{g.moveTo(c-42,351);g.quadraticCurveTo(c,347,c+42,352);});soft(c,362,26,'rgba(170,100,84,.55)',1.3,.3);}
  soft(c,398,24,D+'.4)',1.3,.4);};
// Three faces painted on one smooth head: 0 cross and shouting, 1 beaming with the eyes shut, 2 asleep.
// The canvas covers the front of the head, 1.9 radians across and 1.9 high.
const FACE=1.9,FW=700/512,paint=(who,k)=>canvasTex(700,512,(g,W,H)=>{
  const c=W/2,f=who.face,soft=(x,y,r,col,sx=1,sy=1)=>{g.save();g.translate(x,y);g.scale(sx,sy);const q=g.createRadialGradient(0,0,0,0,0,r);q.addColorStop(0,col);q.addColorStop(1,col.replace(/[\d.]+\)$/,'0)'));g.fillStyle=q;g.fillRect(-r,-r,2*r,2*r);g.restore();};
  const line=(col,w,f)=>{g.strokeStyle=col;g.lineWidth=w;g.lineCap=g.lineJoin='round';g.beginPath();f();g.stroke();},fill=(col,f)=>{g.fillStyle=col;g.beginPath();f();g.closePath();g.fill();},cross=k===0,ey=226,INK='#1d0f0c';
  g.fillStyle='#fff';g.fillRect(0,0,W,W);
  if(who.man)manFace(g,c,k,f,soft,line,fill);else{
  for(const q of[-1,1]){g.save();g.translate(c+q*76,226);g.scale(1.14,1.14);g.translate(-c-q*76,-226);g.translate(c,0);g.scale(q,1);
    soft(118,296,52,`rgba(240,110,100,${f.blush})`,1.1,.8);if(f.shade)soft(74,206,58,`rgba(190,110,80,${f.shade})`,1.1,.55);
    if(cross){const eye=()=>{g.moveTo(38,ey+8);g.quadraticCurveTo(72,ey-(f.wing?40:33),116,ey-(f.wing?4:0));g.quadraticCurveTo(80,ey+30,38,ey+8);};fill('#fff',eye);g.save();g.beginPath();eye();g.clip();
      fill(f.iris[0],()=>g.arc(76,ey-3,20,0,7));fill(f.iris[1],()=>g.arc(76,ey+2,13,0,7));fill('#1a0d08',()=>g.arc(76,ey-3,10,0,7));g.restore();fill('#fff',()=>g.arc(76-q*6,ey-10,5,0,7));
      line(INK,f.liner,()=>{g.moveTo(37,ey+8);g.quadraticCurveTo(72,ey-(f.wing?41:34),117,ey-(f.wing?6:1));if(f.wing)g.lineTo(119+15*f.wing,ey-20*f.wing);});line('rgba(90,45,30,.55)',3,()=>{g.moveTo(48,ey+13);g.quadraticCurveTo(82,ey+29,114,ey-1);});
    }else{const up=k===1?1:-1;line(INK,Math.max(6,f.liner),()=>{g.moveTo(38,ey+6);g.quadraticCurveTo(76,ey+6-up*30,116,ey+2);if(up>0&&f.wing)g.lineTo(130,ey+8);});if(f.wing)for(let i=0;i<4;i++)line(INK,4,()=>{const x=66+i*17,y=ey+(up>0?-6+i*3:21-i*4);g.moveTo(x,y);g.lineTo(x+7+i*2,y+(up>0?-9:11));});}
    const by=cross?190:172,din=cross?14:0,dout=cross?-16:0,b=f.brow;fill(f.browC,()=>{g.moveTo(32,by+din-3*b);g.quadraticCurveTo(82,by-20-4*b,132,by+8+dout);g.quadraticCurveTo(84,by-20+9*b,33,by+din+9*b);});
    g.restore();}
  soft(c,292,20*who.nose,'rgba(170,85,60,.5)',1.35,.6);for(const q of[-1,1])soft(c+q*11*who.nose,290,6,'rgba(110,45,30,.7)'); // nose
  const R=f.lip,thin=f.wing?0:5;
  if(k===0){fill(R,()=>{g.moveTo(c-40+thin,350);g.bezierCurveTo(c-34,322+thin,c-12,318+thin,c,325+thin);g.bezierCurveTo(c+12,318+thin,c+34,322+thin,c+40-thin,350);g.bezierCurveTo(c+36,396-thin,c-36,396-thin,c-40+thin,350);});fill('#4a0c1c',()=>{g.moveTo(c-29,349);g.quadraticCurveTo(c,330,c+29,349);g.bezierCurveTo(c+24,382,c-24,382,c-29,349);});fill('#fff',()=>{g.moveTo(c-25,346);g.quadraticCurveTo(c,332,c+25,346);g.quadraticCurveTo(c,354,c-25,346);});fill('#e0607a',()=>g.ellipse(c,372,14,6,0,0,7));}
  else if(k===1){fill(R,()=>{g.moveTo(c-60,328);g.bezierCurveTo(c-34,326+thin,c-14,322+thin,c,330+thin);g.bezierCurveTo(c+14,322+thin,c+34,326+thin,c+60,328);g.bezierCurveTo(c+40,390-thin,c-40,390-thin,c-60,328);});fill('#fff',()=>{g.moveTo(c-46,335);g.quadraticCurveTo(c,344,c+46,335);g.bezierCurveTo(c+30,371,c-30,371,c-46,335);});line('rgba(150,90,80,.25)',2,()=>{for(const x of[-24,-8,8,24]){g.moveTo(c+x,341);g.lineTo(c+x*.9,358);}});for(const q of[-1,1])line('rgba(170,80,60,.5)',4,()=>{g.moveTo(c+q*68,318);g.quadraticCurveTo(c+q*75,328,c+q*68,338);});}
  else{fill(R,()=>{g.moveTo(c-32,346);g.bezierCurveTo(c-16,332+thin,c-8,332+thin,c,338+thin);g.bezierCurveTo(c+8,332+thin,c+16,332+thin,c+32,346);g.bezierCurveTo(c+16,366-thin,c-16,366-thin,c-32,346);});line(f.lipD,3,()=>{g.moveTo(c-29,346);g.quadraticCurveTo(c,350,c+29,346);});}
  }
  // the painted hair starts a touch below the modelled hair, so the edge stays soft; vertex colour tints the picture, so divide by it
  if(!who.mask){const im=g.createImageData(W,H),d=im.data,a=new T.Color(who.hair),b=new T.Color(who.skin),t=new T.Color(a.r/b.r*.72,a.g/b.g*.72,a.b/b.b*.72).convertLinearToSRGB(),q=[t.r*255,t.g*255,t.b*255],rag=.012,L2=new T.Color(who.hair).lerp(new T.Color(who.light),.5),t2=new T.Color(L2.r/b.r*.72,L2.g/b.g*.72,L2.b/b.b*.72).convertLinearToSRGB(),q2=[t2.r*255,t2.g*255,t2.b*255],gr=who.man?1:0;
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ax=(.5-x/W)*FACE*FW,ay=(.5-y/H)*FACE-.08;if(ay<.2&&Math.abs(ax)<.8)continue;const e=sm(-.075,-.01,hairline(who,ax,ay)+rag*Math.sin(ax*70)*Math.sin(ax*23+1));if(e>0){const o=(y*W+x)*4;const m=gr*sm(.7,1.05,Math.abs(ax));for(let j=0;j<3;j++)d[o+j]=q[j]+(q2[j]-q[j])*m;d[o+3]=e*255;}}who.mask=document.createElement('canvas');who.mask.width=W;who.mask.height=H;who.mask.getContext('2d').putImageData(im,0,0);}g.drawImage(who.mask,0,0);
});
// one smooth ball pushed into shape
const mold=(a,b,f,near=0)=>{const g=new T.SphereGeometry(1,a,b),p=g.attributes.position,v=new T.Vector3(),n=p.count,c=new Float32Array(n*3),u=new Float32Array(n*2),k=new T.Color();for(let i=0;i<n;i++){v.fromBufferAttribute(p,i);if(near){let x=Math.atan2(v.x,-v.z),y=Math.asin(clamp1(v.y));x-=near*Math.sin(x);y-=near*.35*Math.sin(2*y);v.set(Math.sin(x)*Math.cos(y),Math.sin(y),-Math.cos(x)*Math.cos(y));}const q=f(v,Math.atan2(v.x,-v.z),Math.asin(clamp1(v.y)));p.setXYZ(i,...q.p);k.set(q.c).multiplyScalar(q.k??1).toArray(c,i*3);u[i*2]=.5-Math.atan2(v.x,-v.z)/FACE/FW;u[i*2+1]=.5+(Math.asin(clamp1(v.y))+.08)/FACE;}
  g.setAttribute('color',new T.BufferAttribute(c,3));g.setAttribute('uv',new T.BufferAttribute(u,2));g.setAttribute('aGloss',new T.BufferAttribute(new Float32Array(n),1));g.computeVertexNormals();{const N=g.attributes.normal,w=a+1;for(let j=0;j<=b;j++){const x=j*w,y=x+a,t=[0,1,2].map(d=>N.array[x*3+d]+N.array[y*3+d]),l=Math.hypot(...t)||1;N.setXYZ(x,...t.map(e=>e/l));N.setXYZ(y,...t.map(e=>e/l));}}return g;};
const bump=(x,s)=>Math.exp(-x*x/s),manShape=v=>{const{x,y}=v,t=Math.max(0,-y),z=v.z<0?1:0,fr=Math.max(0,-v.z),X=Math.abs(x),sq=Math.min(1.9,Math.pow(Math.max(1e-4,1-Math.pow(t,2.9)),.4)/Math.sqrt(Math.max(1e-4,1-t*t))),k=(1+(sq-1)*.8)*(1-.12*t);
  return[x*.312*k*(1+.05*bump(t-.62,.03)*sm(.3,.8,X/Math.max(.05,Math.sqrt(1-t*t)))),.3+y*.395*(1+.17*t)+(z?0:.16*t*t*Math.min(1,v.z*1.6)),v.z*.35*(1+(k-1)*(z?.8:.1))-z*(.05*t*fr+.02*bump(y-.17,.006)*bump(x,.2)+.035*bump(y+.8,.02)*bump(x,.05)
    +(.034+.074*sm(.16,-.2,y))*bump(x,.0035+.007*sm(.1,-.22,y))*sm(-.32,-.21,y)*sm(.26,.1,y)+.024*bump(X-.11,.003)*bump(y+.215,.004))+z*.014*bump(y-.04,.006)*bump(X-.24,.016)];};
const headShape=(who,v)=>{if(who.man)return manShape(v);const y=v.y,low=Math.max(0,-y),front=Math.max(0,-v.z),z=v.z<0?1:0;return[v.x*.335*(1-who.jaw*Math.pow(low,1.6)),.3+y*.395-low*front*.03,v.z*.35*(1-.1*low)-.035*low*front-.05*who.nose*z*Math.exp(-(v.x*v.x)/(.012*who.nose)-(y+.17)*(y+.17)/.016)-.022*who.nose*z*Math.exp(-(v.x*v.x)/.006-(y-.02)*(y-.02)/.05)];};
const V3=(...a)=>new T.Vector3(...a),caps=(r,l)=>new T.CapsuleGeometry(r,l,cut(6),cut(16));
const slipper=(c,p=[0,0,0],r=[0,0,0],pom=1)=>{const g=[part(new T.CapsuleGeometry(.15,.3,6,14),'#fff1dc',[0,.03,-.08],[Math.PI/2,0,0],[1,1,.32]),part(sph(.17),c,[0,.09,-.2],[0,0,0],[1,.62,1]),...(pom?[part(sph(.075),'#fff',[0,.2,-.24])]:[])];const m=new T.Matrix4().compose(V3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),V3(1,1,1));g.forEach(q=>q.applyMatrix4(m));return g;};
// ---- how people run. Joint angles over one stride of one leg, 0 = the foot comes down: measured curves of fast running
// (hip 45 to -9 degrees around a leaning trunk, knee 25 at contact, 40 in mid stance, over 90 in the swing, ankle 30 up in mid stance
// and pushing off at the end; 22 to 31 % of the stride on the ground)
const ON=.27,cycle=keys=>{const n=keys.length,N=96,out=new Float32Array(N+1),K=i=>{const m=((i%n)+n)%n,w=(i-m)/n;return[keys[m][0]+w,keys[m][1]];};for(let s=0;s<=N;s++){const t=s/N;let i=0;while(i<n-1&&keys[i+1][0]<=t)i++;const[a0,a1]=K(i-1),[b0,b1]=K(i),[c0,c1]=K(i+1),[d0,d1]=K(i+2),h=c0-b0,u=(t-b0)/h,m1=(c1-a1)/(c0-a0)*h,m2=(d1-b1)/(d0-b0)*h,u2=u*u,u3=u2*u;out[s]=((2*u3-3*u2+1)*b1+(u3-2*u2+u)*m1+(-2*u3+3*u2)*c1+(u3-u2)*m2)*D;}
  return p=>{p=(p%1+1)%1*N;const i=p|0;return out[i]+(out[i+1]-out[i])*(p-i);};};
const HIP=cycle([[0,34],[.14,7],[.27,-24],[.36,-27],[.5,6],[.68,58],[.8,57],[.92,41]]),KNEE=cycle([[0,22],[.12,41],[.27,15],[.36,46],[.48,102],[.6,110],[.72,80],[.86,32],[.94,17]]),ANKLE=cycle([[0,4],[.14,26],[.27,-24],[.38,-20],[.55,4],[.8,6]]);
const TH=.42,SOLE=.085;
// hip height at which this leg just touches the floor
const reach=p=>{const a=HIP(p),b=a-KNEE(p),f=b+ANKLE(p),c=Math.cos(f),s=Math.sin(f);return .2+TH*Math.cos(a)+TH*Math.cos(b)+Math.max(SOLE*c+.1*s,SOLE*c-.27*s);};
const OFF=reach(ON),DOWN=reach(0),rise=p=>{p=(p%.5+.5)%.5;if(p<ON)return reach(p);const u=(p-ON)/(.5-ON);return lerp(OFF,DOWN,u)+4*u*(1-u)*.12;}; // in the air: a throw, up and down again

function person(who,shared){
  const {skin:SK,hair:HAIR,tail:TAIL,light:TL,top:TOP,band:TD,legs:LEG,hem:HEM,gold:GOLD,body:OUT}=who,J=(par,x,y,z,g)=>{const o=g?prop(g):new T.Group();o.position.set(x,y,z);par.add(o);return o;};
  const turn=(pts,c,x=0,y=0,flat=1)=>part(new T.LatheGeometry(new T.SplineCurve((pts[0][1]>pts[pts.length-1][1]?[...pts].reverse():pts).map(p=>new T.Vector2(...p))).getPoints(pts.length*(cut(9)/3|0)),cut(24)),c,[x,y,0],[0,0,0],[1,1,flat]);
  const tube=(pts,r,c,n=22)=>part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V3(...p))),cut(n),r,cut(6)),c);
  // the trunk at a height: a smooth curve through the rows
  const row=y=>{const n=OUT.length;let i=0;while(i<n-2&&OUT[i+1][0]<y)i++;const p=OUT[Math.max(0,i-1)],a=OUT[i],b=OUT[i+1],q=OUT[Math.min(n-1,i+2)],h=b[0]-a[0],u=clamp((y-a[0])/h,0,1),u2=u*u,u3=u2*u;return[1,2,3].map(k=>{const m1=(b[k]-p[k])/(b[0]-p[0]||1)*h,m2=(q[k]-a[k])/(q[0]-a[0]||1)*h;return(2*u3-3*u2+1)*a[k]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*b[k]+(u3-u2)*m2;});};
  const trunk=c=>{const n=cut(34),m=cut(38),y0=OUT[0][0],y1=OUT[OUT.length-1][0],p=[],ix=[],g=new T.BufferGeometry();for(let j=0;j<=m;j++){const y=y0+(y1-y0)*j/m,[w,f,b]=row(y);for(let i=0;i<n;i++){const t=i/n*Math.PI*2,co=Math.cos(t);p.push(w*Math.sin(t),y,-(co>0?f:b)*co);}}
    for(let j=0;j<m;j++)for(let i=0;i<n;i++){const a=j*n+i,b=j*n+(i+1)%n,c2=a+n,d=b+n;ix.push(a,c2,b,b,c2,d);}const low=p.length/3;p.push(0,y0+.02,0);for(let i=0;i<n;i++)ix.push(low,i,(i+1)%n);
    g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getZ((m>>1)*n)>0){for(let i=0;i<ix.length;i+=3){const t=ix[i];ix[i]=ix[i+1];ix[i+1]=t;}g.setIndex(ix);g.computeVertexNormals();}return part(g,c);};
  const root=new T.Group(),fit=new T.Group();root.add(fit);fit.scale.setScalar(who.size);const hips=J(fit,0,1.12,0),L={root,hips,tall:who.size},fb=[],y0=who.vee,yh=.885-y0;
  // how far the front of the top stands out at a given spot, so that the neckline can follow it
  const at=(x,y,o=.004)=>{const[w,f]=row(y),X=clamp(x,-w*.97,w*.97);return[X,y,-f*Math.sqrt(1-(X/w)**2)-o];};
  const V=(q,o)=>[0,.1,.2,.3,.4,.5,.6,.7,.8,.9,1].map(t=>at(q*(-.015+.165*t),y0+yh*t,o));
  const chest=(()=>{const g=new T.BufferGeometry(),p=[],ix=[],N=8,M=10;for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){const t=j/M;p.push(...at((i/N*2-1)*(.005+.15*t),y0+yh*t,.012));}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+N+1;ix.push(a,b,a+1,b,b+1,a+1);}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();if(g.attributes.normal.getZ(40)>0){g.setIndex(ix.reverse());g.computeVertexNormals();}return g;})();
  fb.push(trunk(TOP),tube(V(1,.012),.019,TD),tube(V(-1,.012),.019,TD));
  {const y=.885,[w,,b]=row(y),x=Math.min(.15,w*.97),a0=Math.acos(x/w);fb.push(tube([-1,-.8,-.5,-.2,.2,.5,.8,1].map(q=>{const a=q*(Math.PI/2+.02);return[w*Math.sin(a)*1.03,y+.012*Math.cos(a),b*Math.cos(a)*1.03];}),.019,TD));if(a0>.3)for(const q of[-1,1])fb.push(tube([at(q*x,y,.012),[q*w*1.01,y,-.02],[q*w*1.03,y,.004]],.019,TD));} // the collar goes on round the back
  if(who.wrap)fb.push(tube([[.0,.6],[-.07,.5],[-.15,.4],[-.215,.3]].map(p=>at(...p,.001)),.012,TD),tube([[.03,.44],[-.05,.38],[-.15,.31]].map(p=>at(...p,-.002)),.009,TD));
  {const h=who.shoulder,r=who.arm>1?.088:.052;fb.push(tube([[-h,.775,0],[-h*.62,.815,.01],[-h*.3,.87,.015],[0,.89,.015],[h*.3,.87,.015],[h*.62,.815,.01],[h,.775,0]],r,TOP));} // from the neck out to the arms
  if(who.seam)fb.push(tube([-.3,-.2,-.1,0,.1,.2,.3].map(x=>at(x,.5,.002)),.008,TD),part(tor(.322,.024),TD,[0,-.105,0],[Math.PI/2,0,0],[1,.76,1.6]),part(box(.075,.05,.02,.01),'#e9e2e4',at(-.17,.6,.012)));
  if(who.sash)fb.push(part(tor(.236,.032),who.sash,[0,.19,.002],[Math.PI/2,0,0],[1,.8,1.35]),part(sph(.046),who.sash,[.08,.19,-.2]),part(caps(.03,.2),who.sash,[.125,.05,-.232],[-.3,0,.22],[1,1,.6]),part(caps(.028,.15),who.sash,[.055,.07,-.236],[-.3,0,-.12],[1,1,.6]));
  const pb=[turn(who.man?[[.13,.83],[.14,.885],[.132,.95],[.128,1.17]]:[[.12,.83],[.112,.885],[.092,.94],[.088,1.08]],SK),part(chest,SK)];
  if(GOLD)pb.push(tube([[-.088,.945,.03],[-.112,.9,-.05],[-.092,.835,-.185],[0,.785,-.236],[.092,.835,-.185],[.112,.9,-.05],[.088,.945,.03]],who.wrap?.009:.006,GOLD),...(who.wrap?[tube([[-.09,.935,.03],[-.12,.89,-.05],[-.09,.79,-.215],[0,.7,-.282],[.09,.79,-.215],[.12,.89,-.05],[.09,.935,.03]],.006,GOLD),part(sph(.02,8,6),GOLD,[0,.69,-.287])]:[part(tor(.022,.006,6,14),GOLD,[0,.755,-.25])]));
  L.body=J(hips,0,0,0,{fabric:fb,prop:pb});
  // head: skin shows through the painted face; the hair is a second, slightly larger ball that sinks below the skin at the hairline
  const headG=mold(cut(who.man?52:40),cut(who.man?44:30),v=>({p:headShape(who,v),c:SK}),.45),faceM=[0,1,2].map(k=>{const t=paint(who,k);t.wrapS=t.wrapT=T.ClampToEdgeWrapping;return lit({vc:1,MAP:t,VLIT:1,amb:1.5,rim:.25});}),short=who.style==='short',grey=new T.Color(TL),dark=new T.Color(HAIR);
  const hairG=mold(cut(short?88:52),cut(short?44:36),(v,ax,ay)=>{const d=hairline(who,ax,ay),neck=sm(-.75,-.35,ay),h=sm(-.05,.13,d)*neck,q=headShape(who,v),comb=short?Math.atan2(v.x+.12+.1*Math.sin(v.z*5),.55+.6*Math.max(0,v.y)):0,tuft=short?h*((.03*Math.abs(Math.sin(comb*15+Math.sin(v.z*4)*.6))+.018*Math.sin(comb*31+2))*sm(-.1,.35,ay)+.13*sm(.42,.95,ay)*sm(.7,-.35,v.z)+.05*sm(1.25,.7,Math.abs(ax))*sm(.6,.85,ay)*sm(-.2,-.6,v.z)+.03*sm(.8,1.2,Math.abs(ax))*sm(.5,.1,ay)):0,parting=who.style==='long'&&v.y>.3?Math.exp(-(v.x*v.x)/.0022)*sm(.35,-.1,v.z):0,up=1+(-.05+(short?.07:.11)*h)+tuft-parting*.02;
    const s=short?.9*Math.abs(Math.sin(comb*15+Math.sin(v.z*4)*.6))-.35+.35*Math.sin(comb*31+2):Math.sin(ax*26+ay*3)*.5+Math.sin(ax*61+1)*.3,side=short?sm(.7,1.25,Math.abs(ax))*.45+.25*Math.max(0,Math.sin(ax*31+ay*9)):0;return{p:[q[0]*up,.3+(q[1]-.3)*up+.012*h,q[2]*up+.03*h*sm(0,.5,v.z)],c:side?dark.clone().lerp(grey,side):HAIR,k:(.92+(short?.42:.2)*s*h)*(1-.35*sm(.12,.0,d))*(1-.5*parting)};});
  const hh=[-1,1].flatMap(q=>[part(sph(.055,14,10),SK,[q*(short?.338:.325),.27,.03],[0,0,0],short?[.6,1.65,1.05]:[.5,1.15,.85]),...(who.hoops?[part(new T.TorusGeometry(who.hoops,.011,7,28),GOLD,[q*.335,.22-who.hoops,.02],[0,.8*q,0])]:[])]);
  hairG.deleteAttribute('aGloss');L.head=J(L.body,0,who.man?1.07:1,0,{prop:[hairG.toNonIndexed(),...hh]});L.head.scale.setScalar(who.head);L.faces=faceM.map(m=>{const f=new T.Mesh(headG,m);L.head.add(f);return f;});
  if(who.glasses){ // dark rectangular frames, a little down the nose, with a glint in the lenses
    const c=who.glasses,z=-.385,y=.306,bar=(w,h,x,Y,Z=z,ry=0)=>part(box(w,h,.016,.006),c,[x,Y,Z],[0,ry,0]),g=[bar(.075,.015,0,y+.014,z-.016)];for(const q of[-1,1]){const cx=q*.108,r=-q*.2,at2=(dx,dy)=>[cx+dx*Math.cos(r),y+dy,z+.012-dx*Math.sin(r)*1];for(const[dx,dy,w,h]of[[0,.043,.158,.017],[0,-.043,.158,.012],[-.073,0,.012,.092],[.073,0,.012,.092]]){const[a,b,d]=at2(dx,dy);g.push(part(box(w,h,.016,.005),c,[a,b,d],[0,r,0]));}
      {const a=V3(q*.186,y+.03,-.338),b=V3(q*.342,y+.012,.0),m=a.clone().lerp(b,.5),l=a.distanceTo(b);g.push(part(box(.012,.014,l,.004),c,m.toArray(),[Math.asin((a.y-b.y)/l)*-1,Math.atan2(b.x-a.x,b.z-a.z),0]));}}
    J(L.head,0,0,0,{shiny:g});const lens=new T.MeshBasicMaterial({color:'#bcd8ff',transparent:true,opacity:.13,depthWrite:false});for(const q of[-1,1]){const m=new T.Mesh(new T.PlaneGeometry(.142,.078),lens);m.position.set(q*.108,y,z+.008);m.rotation.set(0,Math.PI+q*.2,0);L.head.add(m);}}
  // long hair hangs from two joints so that it can swing
  const lock=(l,r0,r1,c,x=0,z=0)=>{const pts=[];for(let i=0;i<=10;i++){const t=i/10;pts.push([Math.max(.001,(r0+(r1-r0)*t)*Math.sqrt(1-Math.pow(Math.abs(t-.5)*2,8)*.96)),-l*t]);}return part(new T.LatheGeometry(pts.reverse().map(p=>new T.Vector2(...p)),cut(14)),c,[x,0,z]);};
  if(who.style==='pony'){L.tail=J(L.head,0,.34,.36,{prop:[part(tor(.06,.026),'#b5362a',[0,-.01,.03],[1.2,0,0]),lock(.44,.08,.125,TAIL,0,.05),lock(.42,.05,.085,TL,.035,.075),lock(.42,.05,.08,'#ad683c',-.04,.07)]});
    L.tip=J(L.tail,0,-.31,.05,{prop:[lock(.6,.125,.015,TAIL,0,0),lock(.54,.085,.01,TL,.035,.025),lock(.5,.08,.01,'#ad683c',-.04,.02)]});}
  else if(who.style==='long'){const ring=[-1.35,-.9,-.45,0,.45,.9,1.35],row=(l,r0,r1,R,c)=>ring.map((a,i)=>lock(l*(1-.08*Math.abs(a)),r0,r1,i%2?c[1]:c[0],Math.sin(a)*R,Math.cos(a)*R*.86));
    L.tail=J(L.head,0,.36,.045,{prop:row(.62,.1,.115,.285,[TAIL,HAIR])});L.tip=J(L.tail,0,-.5,.02,{prop:row(.6,.115,.02,.27,[TAIL,TL])});}
  L.lap=J(hips,0,0,0,{fabric:[-1,1].map(q=>part(new T.CapsuleGeometry(.165,.62,6,16),LEG,[q*.155,-.19,-.39],[1.54,0,0],[1,1,.95]))});
  const A=who.arm,arm=(s,slip)=>{const up=J(L.body,s*who.shoulder,.735,0,{fabric:[turn(who.arms,TOP)]});const lo=J(up,0,-.42,0,{fabric:[part(sph(who.arms[5][0],16,12),TOP),turn([[who.arms[5][0],0],[who.arms[5][0]*1.02,-.08],[.079*A,-.24]],TOP),part(tor(.077*A,.012,6,18),TD,[0,-.24,0],[Math.PI/2,0,0])],prop:[turn([[.062,-.2],[.055,-.3],[.045,-.4],[.05,-.42]].map(p=>[p[0]*A,p[1]]),SK),part(sph(.075*A,14,10),SK,[0,-.48,0],[0,0,0],[.75,A>1?1.1:1.22,1]),part(caps(.02*A,.07),SK,[-s*.05,-.46,-.05],[.5,0,-s*.4]),...(s<0&&GOLD?[part(tor(.056,.01,6,18),GOLD,[0,-.37,0],[Math.PI/2,0,0])]:[])]});if(slip){L.slip=J(lo,0,-.52,-.1,{fabric:slipper('#b5362a',[0,0,0],[1.2,0,0])});L.slip.scale.setScalar(1.5);}return[up,lo];};
  [L.aL,L.fL]=arm(-1);[L.aR,L.fR]=arm(1,true);
  const leg=(s,slip)=>{const[T1,T2]=who.limb,kn=T2[0][0],up=J(hips,s*who.hip,-.2,0,{fabric:[turn(T1,LEG)]});const lo=J(up,0,-TH,0,{fabric:[part(sph(kn,16,12),LEG),turn(T2,LEG),part(tor(T2[3][0]-.002,.013,6,18),HEM,[0,-.36,0],[Math.PI/2,0,0])],prop:[part(cyl(who.arm>1?.06:.045,who.arm>1?.066:.05,.14),SK,[0,-.39,0])]});
    const ft=J(lo,0,-TH,0,{fabric:slip?slipper(who.slip,[0,-.05,-.05],[0,0,0],!short):[part(caps(.095,.17),who.sock,[0,.01,-.07],[Math.PI/2,0,0])]});return[up,lo,ft];};
  [L.lL,L.sL,L.kL]=leg(-1,true);[L.lR,L.sR,L.kR]=leg(1,false);
  const JO=[hips,L.body,L.head,L.aL,L.fL,L.aR,L.fR,L.lL,L.sL,L.kL,L.lR,L.sR,L.kR],snap=JO.map(()=>new T.Quaternion()),hp=V3(),set=(b,x,y=0,z=0)=>b.rotation.set(x,y,z);let was='',tc=-9,last=0,ph=0,sway=0;
  // put a hand on a point of the world; the elbow points to pole, given in the frame of the chest
  const m1=new T.Matrix4(),m2=new T.Matrix4(),x=V3(),y=V3(),z=V3(),v=V3(),p=V3();
  const grab=(s,w,px=s*.6,py=-.8,pz=.35)=>{const up=s<0?L.aL:L.aR,lo=s<0?L.fL:L.fR,b=.48;L.body.updateWorldMatrix(true,false);L.body.worldToLocal(v.copy(w)).sub(up.position);const d=clamp(v.length(),.16,TH+b-.004),e=Math.PI-Math.acos(clamp1((TH*TH+b*b-d*d)/(2*TH*b)));v.normalize();
    p.set(0,-TH-b*Math.cos(e),-b*Math.sin(e)).normalize();y.copy(p).negate();z.set(0,-TH,0).addScaledVector(p,TH*p.y).normalize();if(e<.02)z.set(0,0,1);x.crossVectors(y,z);m1.makeBasis(x,y,z).transpose();
    y.copy(v).negate();z.set(px,py,pz);z.addScaledVector(v,-z.dot(v)).normalize();x.crossVectors(y,z);m2.makeBasis(x,y,z).multiply(m1);up.quaternion.setFromRotationMatrix(m2);set(lo,e);};
  // thr: 1 just thrown, falling to 0. o: speed in m/s, turn -1 to 1, grab: two points to hold on to, side: where Muffin is
  L.pose=(mode,t,thr=0,o={})=>{const dt=clamp(t-last,0,.05),S=Math.sin,run=mode==='run',nap=mode==='sleep',glad=mode==='hug'||mode==='win',F=nap?2:glad?1:0;last=t;if(mode!==was){JO.forEach((b,i)=>snap[i].copy(b.quaternion));hp.copy(hips.position);tc=was&&!nap&&was!=='sleep'?t:-9;was=mode;}
    L.faces.forEach((f,i)=>f.visible=i===F);L.lap.visible=nap;L.sL.position.y=L.sR.position.y=nap?-.76:-TH;hips.position.set(0,1.12,0);set(hips,0);for(const k of[L.kL,L.kR])set(k,0);
    if(run){const v=o.speed||16;ph=(ph+dt*lerp(2.35,3.1,clamp((v-14)/15,0,1)))%1;const c=Math.cos(ph*2*Math.PI),st=Math.cos((ph-.13)*2*Math.PI),b2=Math.cos((ph-.13)*4*Math.PI),tr=o.turn||0,P=-.1; // ph: the left leg; the right one is half a stride away
      for(const[l,s,k,q]of[[L.lL,L.sL,L.kL,ph],[L.lR,L.sR,L.kR,ph+.5]]){set(l,HIP(q)-P,0,0);set(s,-KNEE(q));set(k,ANKLE(q));}
      hips.position.set(-.035*st,rise(ph),0);const sw=who.sway;set(hips,P,-.17*c*(.6+.4*sw),-.07*st*sw-tr*.12);hips.position.x*=sw; // the hip goes forward with its leg, and drops on the side that is in the air
      set(L.body,-.14+.035*b2,(.23*(.6+.4*sw)+.17*(1.5-.5*sw))*c,.075*st*sw-tr*.06);set(L.head,.17-.03*b2,-.2*c,.02*st+tr*.1); // the chest turns the other way, the head stays quiet
      const fw=-c;set(L.aL,-.08+.78*fw,0,(who.arm>1?-.3:-.12)+.2*Math.max(0,fw));set(L.fL,1.6+.32*fw,0,.22); // elbow near 90 degrees, tighter in front
      if(thr>0){const k=1-thr,u=k<.25?k/.25:1,w=k<.25?0:(k-.25)/.75;set(L.aR,lerp(2.5,3.05,u)-w*w*(3-2*w)*3.1,-.3*u*(1-w),.12);set(L.fR,lerp(.9,1.5,u)*(1-w));L.body.rotation.y+=.5*(u*(1-w))-.45*w*(1-w)*2;} // wind up, then through
      else{set(L.aR,2.45+.2*c+.12*S(t*17),0,.42);set(L.fR,.75-.2*c+.25*S(t*17+1));}}
    else if(mode==='win'){hips.position.y=1.12+Math.abs(S(t*6))*.05;set(L.body,0,S(t*2)*.1);set(L.head,.22,S(t*2)*.15);[L.lL,L.sL,L.lR,L.sR].forEach(b=>set(b,0));set(L.aL,-.1,0,-.75);set(L.fL,.3,0,1.6);set(L.aR,2.7+S(t*9)*.25,0,.3);set(L.fR,.3);}
    else if(nap){const b=S(t*1.7);hips.position.y=1.3;set(L.body,.24+b*.02,0,.05);set(L.head,-.1+b*.05,.1,-.28);set(L.lL,1.52);set(L.sL,-1.5);set(L.lR,1.5);set(L.sR,-1.32);set(L.aL,.5,0,-.3);set(L.fL,.9,0,.6);set(L.aR,.5,0,.3);set(L.fR,.9,0,-.6);}
    else if(mode==='hold'){const w=S(t*9);hips.position.y=1.06;set(hips,-.05);set(L.body,-.2,w*.05);set(L.head,.16,w*.08);set(L.lL,.42);set(L.sL,-.5);set(L.kL,.1);set(L.lR,-.2);set(L.sR,-.28);set(L.kR,.5);if(o.grab){grab(-1,o.grab[0]);grab(1,o.grab[1]);}}
    else if(mode==='hug'){const q=o.side||1,w=S(t*3.2),sq=S(t*6.4);hips.position.set(0,1.1-.012*sq,0);set(L.body,.04-.02*sq,q*.05,-q*(.03+.05*w));set(L.head,-.12+.03*w,q*.1,-q*(.2+.05*w));set(L.lL,.1,0,-.06);set(L.sL,-.14);set(L.kL,.04);set(L.lR,.02,0,.06);set(L.sR,-.12);set(L.kR,.1);if(o.grab){grab(-1,o.grab[0],-1,-.5,.35);grab(1,o.grab[1],1,-.5,.35);}}
    else if(mode==='leap'){const u=(t*2.1)%1,cr=Math.pow(Math.max(0,Math.cos(u*2*Math.PI)),2),air=Math.max(0,-Math.cos(u*2*Math.PI));hips.position.y=1.12-.17*cr+.3*air;set(L.body,-.12-.18*cr,S(t*18)*.05);set(L.head,.08+.1*cr,S(t*22)*.07);for(const[l,s,k,e]of[[L.lL,L.sL,L.kL,.1],[L.lR,L.sR,L.kR,-.06]]){set(l,.62*cr+e*air+.12*air);set(s,-1.2*cr-.45*air);set(k,.58*cr-.55*air);}set(L.aL,2.6+S(t*16)*.2-.5*cr,0,-.35);set(L.fL,.3+.4*cr);set(L.aR,2.7+S(t*15)*.3-.5*cr,0,.3);set(L.fR,.4+.4*cr);}
    else{set(L.body,0,S(t)*.05);set(L.head,.1,S(t*.9)*.1,.06);[L.lL,L.sL,L.lR].forEach(b=>set(b,0));set(L.sR,S(t*6)>.3?-.18:0);set(L.aL,-.1,0,-.75);set(L.fL,.3,0,1.6);set(L.aR,.5+S(t*4)*.18,0,.25);set(L.fR,1.2+S(t*4+1)*.25);}
    const u=(t-tc)/.2;if(u<1){const k=1-u*u*(3-2*u);JO.forEach((b,i)=>b.quaternion.slerp(snap[i],k));hips.position.lerp(hp,k);} // from one thing to the next without a jump
    if(L.tail){const on=run||mode==='leap',b=Math.cos((ph-.05)*4*Math.PI),c=Math.sin((ph-.08)*2*Math.PI);sway=lerp(sway,on?1:0,1-Math.exp(-6*dt));
      if(who.style==='pony'){if(on){L.tail.position.set(0,.34,.36);set(L.tail,-.62-.2*b,.1*c,.34*c);set(L.tip,.24+.28*Math.cos((ph-.17)*4*Math.PI),0,.3*Math.sin((ph-.2)*2*Math.PI));}else{const w=S(t*1.7);L.tail.position.set(.2,.28,.3);set(L.tail,.75,.2,.35+w*.04);set(L.tip,-.15,0,-.45);}}
      else{set(L.tail,-.3*sway-.09*b*sway-(nap?.1:0),0,.13*c*sway);set(L.tip,(-.24+.16*Math.cos((ph-.17)*4*Math.PI))*sway,0,.17*Math.sin((ph-.2)*2*Math.PI)*sway);}}
    L.slip.visible=!(shared.hide>0)&&mode!=='hug'&&mode!=='hold';};
  return L;
}
// The whole family behind one handle. Only one is there at a time; the others are built when it is their turn.
export function makeFamily(first){const root=new T.Group(),made={},all=Object.keys(WHO),L={root,hide:0,who:''};L.throwable=prop({fabric:slipper('#b5362a')});
  {const a=[part(cyl(.07,.07,7.4,12),'#e0a35c',[0,0,0],[0,0,1.57]),part(new T.CylinderGeometry(.16,.5,1.15,14),'#f0c25a',[3.7,0,0],[0,0,1.57],[1,1,.55]),part(tor(.17,.06),'#ff5f93',[3.1,0,0],[0,1.57,0])];for(let i=0;i<4;i++)a.push(part(cyl(.085,.085,.16,12),'#ff5f93',[-3+i*1.7,0,0],[0,0,1.57]));L.broom=prop({prop:a});}
  L.pin=prop({prop:[part(cyl(.42,.42,5.2,26),'#d99a5b',[0,0,0],[0,0,1.57]),...[-1,1].flatMap(s=>[part(cyl(.13,.13,.34,14),'#8a4f2a',[s*2.75,0,0],[0,0,1.57]),part(new T.CapsuleGeometry(.19,.5,6,14),'#ff5f93',[s*3.1,0,0],[0,0,1.57])]),...[-1.9,-.6,.7,2].map((x,i)=>part(box(.5,.05,.12,.02),'#b87a40',[x,Math.cos(i*2)*.4,Math.sin(i*2)*.4],[i*2,0,0]))]});
  L.prepare=(id,R)=>{let p=made[id];if(!p){p=made[id]=person(WHO[id],L);p.root.traverse(m=>{if(m.isMesh&&!m.material.transparent)m.layers.enable(LIVE);});}if(R)for(const f of p.faces)R.initTexture(f.material.uniforms.uMap.value);return p;};
  L.call=id=>{const p=L.prepare(id);if(!p.root.parent)root.add(p.root);for(const k in made)made[k].root.visible=k===id;L.who=id;L.now=p;L.pose=p.pose;};
  L.other=()=>{const l=all.filter(k=>k!==L.who);return l[Math.random()*l.length|0];};L.any=()=>all[Math.random()*all.length|0];L.call(first||L.any());return L;}
