// The living room as it is in the flat where Muffin really lives, drawn by eye after photos of it: a big off-white corner sofa
// under the window, dark curtains with a white net between them, the round grey table that slides over the seat, a low walnut
// cabinet with the television, a tall plant next to it, a black radiator, a black lamp with amber bulbs, white mouldings.
import * as T from 'three';
import {part,prop,canvasTex,pillowGeo,cyl,sph,box,tor} from './world.js';
import {lit,cut} from './light.js';
import {mergeVertices} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
const PI=Math.PI,Y90=PI/2,V=(...a)=>new T.Vector3(...a),lathe=(p,n=22)=>new T.LatheGeometry(p.map(q=>new T.Vector2(...q)),cut(n)),tube=(pts,r,n=16,k=6)=>new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(...p))),cut(n),r,cut(k));
const WHITE='#dad5cc',SEAM='#bdb7ac',GREY='#3c3b39',WALNUT='#7a5342',DARK='#2b2724',GREIGE='#6b6459';
// where one sits, where Muffin lies on a lap, the long end of the sofa, the television
export const SEAT={x:2.1,y:.02,z:-7.85,h:PI},LAP=[2.1,.79,-7.36],COUCH=[3.32,.55,-6.1],TV=[-1.25,-8.55];
// a person of 2.9 is 1.70 m tall, so everything here is measured at 1.7 to the metre: seat 31 cm, table 46 cm, ceiling 2.80 m
export const TOP=4.75,TABLE_TOP=.78;
// strokes of navy, stone and olive on cream: the cushions
const camo=()=>canvasTex(192,192,(g,W)=>{let s=23;const R=(a=0,b=1)=>{s=s*16807%2147483647;return a+(b-a)*s/2147483647;};g.fillStyle='#d6cdb8';g.fillRect(0,0,W,W);for(let r=0;r<8;r++)for(let c=0;c<6;c++){const x=(c+(r&1?.5:0))*W/6+R(-3,3),y=(r+.5)*W/8;g.fillStyle=['#343947','#6e7480','#8b8867','#a7a491','#434a5a'][R(0,5)|0];for(const d of[-W,0]){g.beginPath();for(let i=0;i<=14;i++){const a=i/14*6.283,k=1+R(-.16,.16);g.lineTo(x+d+Math.cos(a)*15.5*k,y+Math.sin(a)*10*k);}g.fill();}}});
const throwOver=()=>{const n=cut(26),m=16,w=.86,q=new T.PlaneGeometry(w,1.5,n,m),p=q.attributes.position,X=3.18,out=[],bend=(u,x)=>{const f=.022*Math.sin(x*21+.6)+.013*Math.sin(x*39);if(u<.8){return[.556+Math.max(0,f)*1.1,-6.06+u*.96];}const v=(u-.8)/.7,a=Math.min(1,v*5);return[.558-.07*(1-Math.cos(a*Y90))*1.4-Math.max(0,v-.2)*.3,-5.29+.05*Math.sin(a*Y90)+f*1.4*v];};
  for(let k=0;k<p.count;k++){const x=p.getX(k),u=.75-p.getY(k),[y,z]=bend(u,x);p.setXYZ(k,X+x*(1-.05*Math.max(0,u-.8)),y,z);}q.computeVertexNormals();out.push(part(q,'#91877f'));for(let i=0;i<13;i++){const x=(i/12-.5)*w*.95,[y,z]=bend(1.5,x);out.push(part(cyl(.016,.01,.16,5),'#e6e0d2',[X+x*.965,y-.07,z],[.1*Math.sin(i*5),0,.14*Math.sin(i*3)]));}return out;};
export function makeFlat(dress){
  const F={},soft=[];
  // ---- the sofa, in the coordinates of the room
  const cushion=(w,h,d,c,p,r=[0,0,0])=>part(pillowGeo(w,h,d,9),c,p,r);
  F.sofa=prop({fabric:[part(box(3.42,.32,1.74,.1),WHITE,[2.24,.27,-8.05]),part(box(1.22,.32,2.0,.1),WHITE,[3.34,.27,-6.3]),
      part(box(1.0,.24,1.5,.1),WHITE,[1.28,.42,-7.93]),part(box(1.0,.24,1.5,.1),WHITE,[2.28,.42,-7.93]),part(box(1.17,.24,3.42,.1),WHITE,[3.36,.42,-7.0]),
      part(box(.4,.7,1.76,.16),WHITE,[.62,.46,-8.05]),part(box(3.3,.88,.4,.17),WHITE,[2.28,.68,-8.74]),
      ...[1.3,2.3,3.36].map((x,i)=>cushion(1.08,.5,.86,'#e2ded6',[x,.95,-8.42],[Y90-.2,0,(i-1)*.03])),
      cushion(.72,.32,.68,'#a4a78c',[3.34,.84,-7.97],[Y90-.5,0,.5]),
      // a throw over the corner of the long end: along the seat, over the edge, down, with a fringe
      ...throwOver()],
    prop:[[.62,-7.3],[2.6,-7.3],[2.84,-5.42],[3.84,-5.42],[.62,-8.8],[3.84,-8.8]].map(([x,z])=>part(cyl(.05,.05,.13,8),'#24211e',[x,.065,z]))});
  // seams
  F.sofa.add(prop({fabric:[...[1.28,2.28].map(x=>part(box(.9,.014,.014,.004),SEAM,[x,.5,-7.185])),part(box(.014,.014,1.7,.004),SEAM,[2.785,.5,-6.3]),part(box(3.3,.014,.014,.004),SEAM,[2.24,.14,-7.18])]}));
  const CAMO=lit({MAP:camo(),VLIT:1,vc:1,amb:1.35});const checked=(w,h,d,p,r)=>{const o=prop({fabric:[part(pillowGeo(w,h,d,9),'#ffffff')]});o.position.set(...p);o.rotation.set(...r);soft.push(o);return o;};
  F.sofa.add(checked(.7,.3,.68,[1.08,.82,-8.0],[Y90-.5,0,-.42]),checked(.74,.32,.54,[3.36,.68,-7.0],[.12,.5,0]));
  // ---- the round table: a leg like a bracket, so that it slides over the seat
  F.table=prop({prop:[part(cyl(.68,.68,.07,40),GREY,[0,TABLE_TOP-.035,0]),part(cyl(.62,.62,.06,36),'#33322f',[-.1,.05,.02]),part((()=>{const s=new T.Shape(),n=14,x=t=>-.4-.24*Math.sin(t*PI);for(let i=0;i<=n;i++)s[i?'lineTo':'moveTo'](x(i/n)-.09,.06+i/n*(TABLE_TOP-.1));for(let i=n;i>=0;i--)s.lineTo(x(i/n)+.09,.06+i/n*(TABLE_TOP-.1));const q=new T.ExtrudeGeometry(s,{depth:.3,bevelEnabled:false});q.translate(0,0,-.15);q.computeVertexNormals();return mergeVertices(q,1e-4);})(),GREY,[.06,0,.12],[0,.62,0])]});
  // ---- the window: net to the floor, dark curtains outside it
  {const pr=[part(box(2.5,.1,.3,.02),'#e6e2d8',[0,2.1,.15]),part(box(.09,2.7,.1,.01),'#e9e5dc',[0,3.5,.09]),part(box(2.3,.1,.1,.01),'#e9e5dc',[0,4.86,.08]),part(box(2.3,.1,.1,.01),'#e9e5dc',[0,2.2,.08]),part(box(4.5,.07,.1,.02),'#26262a',[0,5.34,.34])];for(const s of[-1,1])pr.push(part(box(.1,2.7,.1,.01),'#e9e5dc',[s*1.13,3.5,.08]));
    const drape=(w,x,z,c,f,a)=>{const n=cut(44),q=new T.PlaneGeometry(w,5.2,n,1),p=q.attributes.position;for(let k=0;k<p.count;k++)p.setZ(k,Math.sin(p.getX(k)*f)*a+Math.sin(p.getX(k)*f*.43+1)*a*.5);q.computeVertexNormals();return part(q,c,[x,2.68,z]);};
    const vw=new T.PlaneGeometry(2.2,2.64),vu=vw.attributes.uv;for(let q=0;q<4;q++)vu.setX(q,(vu.getX(q)*.992+.004+2)/3);
    F.window=prop({view:[part(vw,'#ffffff',[0,3.52,.03])],prop:pr,fabric:[drape(.74,-1.0,.27,'#f0ede5',44,.035),drape(.74,1.0,.27,'#f0ede5',44,.035),drape(.86,-1.68,.36,'#2a2c35',27,.075),drape(.72,1.68,.36,'#2a2c35',27,.075)]});}
  // ---- the cabinet and what stands on it
  const [tx]=TV,bronze='#8a6248',man=(x,z,s)=>[part(cyl(.13,.14,.025,14),'#4a3a30',[x,.825,z]),part(cyl(.028,.02,.2,7),bronze,[x-.05*s,.93,z],[0,0,.3*s]),part(cyl(.028,.02,.2,7),bronze,[x+.06*s,.93,z],[0,0,-.35*s]),part(sph(.062,10,8),bronze,[x,1.08,z],[0,0,.1*s],[1,1.5,.8]),part(sph(.04,10,8),bronze,[x+.01*s,1.21,z]),part(box(.02,.1,.05,.008),'#a87a5a',[x+.01*s,1.27,z]),part(cyl(.018,.014,.18,6),bronze,[x+.08*s,1.14,z+.03],[0,0,1.0*s]),part(cyl(.075,.075,.015,16),'#a87a5a',[x-.08*s,1.06,z+.06],[Y90,0,.3*s]),part(cyl(.006,.006,.42,5),'#a87a5a',[x+.15*s,1.16,z+.03],[0,0,.18*s])];
  F.tv=prop({prop:[part(box(2.0,.12,.66,.01),DARK,[tx,.07,-8.58]),part(box(2.16,.6,.78,.015),GREIGE,[tx,.43,-8.56]),part(box(1.02,.36,.03,.01),WALNUT,[tx-.525,.33,-8.16]),part(box(1.02,.36,.03,.01),'#825a48',[tx+.525,.33,-8.16]),part(box(2.06,.15,.02,.004),'#1b1815',[tx,.62,-8.165]),part(box(2.22,.07,.86,.012),'#524b44',[tx,.775,-8.55]),
      ...Array.from({length:9},(_,i)=>part(box(1.0,.006,.008,.002),i%3?'#694536':'#93694f',[tx+(i%2?.525:-.525),.18+i*.036,-8.143])),part(box(.008,.4,.01,.002),'#241c18',[tx,.33,-8.142]),
      ...[[-.98,.26,.085],[-.8,.17,.075],[-.88,.21,.07]].map(([x,h,r],i)=>part(cyl(r,r,h,14),'#e6dfcd',[tx+1.86+x,.81+h/2,-8.36-(i%2)*.14])),...man(tx-.93,-8.42,1),],
    shiny:[part(box(1.62,.95,.05,.015),'#121214',[tx-.02,1.42,-8.66]),part(box(.5,.05,.22,.01),'#121214',[tx-.02,.83,-8.64]),part(box(.1,.16,.05,.01),'#121214',[tx-.02,.9,-8.68]),part(box(.9,.08,.1,.02),'#1d1c1e',[tx-.02,.86,-8.32])]});
  // ---- the plant: big leaves on long stems, a white pot
  {const L=[[-.12,3.35,-.5,.2,.66,.3],[.34,3.0,.5,.17,.58,-.45],[-.5,2.5,-.9,.15,.5,.7],[.62,2.2,1.0,.13,.44,-.8],[.12,2.65,.2,.13,.5,.1],[-.55,1.35,-1.4,.12,.36,1.1],[.6,1.25,1.5,.11,.34,-1.2]],G=['#3f7434','#2f5c2f','#356a32','#2a5230','#4d8239','#2f5c2f','#3a6d33'],st=[],lv=[];
    L.forEach(([x,y,a,w,h,t],i)=>{const base=y-h*.9;st.push(part(tube([[0,.5,0],[x*.25,.5+(base-.5)*.5,.05*Math.cos(i)],[x,base,.12*Math.cos(i*2)]],.022,12,5),'#4a7a3c'));const m=new T.Matrix4().compose(V(x+Math.sin(-t)*h*.8,base+Math.cos(t)*h*.8,.12*Math.cos(i*2)),new T.Quaternion().setFromEuler(new T.Euler(.22*Math.cos(i),a*.5,t)),V(1,1,1));for(const q of[part(sph(1,14,12),G[i],[0,0,0],[0,0,0],[w,h,.03]),part(cyl(.014,.008,h*1.9,5),'#8fae6a',[0,0,.03])]){q.applyMatrix4(m);lv.push(q);}});
    F.plant=prop({shiny:[part(lathe([[0,0],[.24,0],[.3,.5],[.27,.5],[.24,.44],[0,.44]]),'#d9d5cc')],fabric:[part(cyl(.25,.25,.02,16),'#33261c',[0,.45,0]),...st,...lv]});F.plant.position.set(.12,0,-8.45);}
  // ---- on the walls and under the ceiling
  F.radiator=prop({shiny:[...[-1,0,1].map(i=>part(cyl(.1,.1,3.0,14),'#26282d',[-3.0+i*.215,2.15,-8.84])),part(box(.6,.05,.08,.01),'#26282d',[-3.0,1.0,-8.92]),part(box(.6,.05,.08,.01),'#26282d',[-3.0,3.2,-8.92])]});
  // the frame of thin moulding, with a little step at every corner
  {const W='#efece5',y=TOP-.03,a=2.85,b=-7.85,l=[part(box(4.5,.06,.07,.01),W,[0,y,b]),...[-1,1].flatMap(s=>[part(box(.07,.06,13,.01),W,[s*a,y,b+.6+6.5]),part(box(.36,.06,.07,.01),W,[s*2.43,y,b+.26]),part(box(.07,.06,.3,.01),W,[s*2.25,y,b+.13]),part(box(.07,.06,.4,.01),W,[s*2.61,y,b+.42]),part(box(.28,.06,.07,.01),W,[s*2.73,y,b+.6])]),part(new T.TorusGeometry(.5,.05,6,cut(34)),W,[LAMP[0],y,LAMP[2]],[Y90,0,0]),part(new T.TorusGeometry(.33,.04,6,cut(30)),W,[LAMP[0],y,LAMP[2]],[Y90,0,0]),part(cyl(.3,.3,.03,30),W,[LAMP[0],y,LAMP[2]])];F.moulding=prop({prop:l});}
  // six arms that cross each other, a loop in each, bulbs of amber glass
  {const K='#1c1b1b',ar=[],bu=[];for(let i=0;i<6;i++){const a=i*1.047+.3,c=Math.cos(a),s=Math.sin(a),e=.62+.16*(i%2),d=-1.02-.16*((i*2)%3),o=(r,y,q=0)=>[c*r-s*q,y,s*r+c*q];ar.push(part(tube([o(.03,-.22),o(-.1,-.5),o(-.02,-.72,.1),o(.12,-.6,.12),o(.08,-.48,0),o(.3,-.66,-.03),o(e,d+.16)],.017,34,5),K),part(cyl(.05,.05,.15,10),K,o(e+.03,d+.08),[s*.5,0,-c*.5]));bu.push(part(sph(.115,14,10),'#ffbf6a',o(e+.09,d-.07),[0,0,0],1,1.25));}
    F.lamp=prop({shiny:[part(cyl(.17,.17,.05,18),K,[0,-.06,0]),part(cyl(.02,.02,.2,6),K,[0,-.14,0]),part(cyl(.15,.12,.05,16),K,[0,-.23,0]),...ar],glow:bu});F.lamp.position.set(...LAMP);}
  F.window.scale.y=.86;for(const k in F)dress(F[k]);for(const o of soft)o.traverse(q=>{if(q.isMesh){q.userData.k='camo';q.material=CAMO;}});
  F.lamp.traverse(q=>{if(q.userData.k==='glow'){q.material=q.material.clone();F.bulbs=q.material;}});
  return F;
}
export const LAMP=[.3,TOP,-6.2];
