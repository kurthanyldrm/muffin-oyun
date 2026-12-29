// Muffin: one smooth body grown from a distance field, skinned to a small
// skeleton and covered with shell fur.
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import * as T from 'three';
import {dist,field as makeField,grow,finish} from './grow.js';
import {makeReal} from './real.js';
import {lit,G,cut} from './light.js';
import {feeler} from './touch.js';
const V=(x,y,z)=>new T.Vector3(x,y,z);
// bone name, parent, bind position. Forward is -z, up is +y, paws touch y=0.
export const BONES=[['root',null,[0,0,0]],['hips','root',[0,.54,.34]],['chest','hips',[0,.55,-.12]],['head','chest',[0,.72,-.46]],
  ['earL','head',[-.2,1.06,-.56]],['earR','head',[.2,1.06,-.56]],
  ['fl1','chest',[-.17,.44,-.26]],['fl2','fl1',[-.17,.23,-.27]],['fr1','chest',[.17,.44,-.26]],['fr2','fr1',[.17,.23,-.27]],
  ['hl1','hips',[-.19,.46,.44]],['hl2','hl1',[-.2,.23,.52]],['hr1','hips',[.19,.46,.44]],['hr2','hr1',[.2,.23,.52]],
  ['t1','hips',[0,.62,.66]],['t2','t1',[0,.76,.88]],['t3','t2',[0,.98,1.0]],['t4','t3',[0,1.22,1.0]],['t5','t4',[0,1.42,.92]]];
// distance field parts: [bone, kind, ...]; e = ellipsoid(centre, radii), c = capsule(a, b, ra, rb)
const PARTS=[['hips','e',[0,.53,.36],[.33,.32,.38]],['hips','e',[0,.46,.1],[.29,.26,.34]],['chest','e',[0,.53,-.17],[.29,.29,.33]],['chest','e',[0,.64,-.4],[.23,.22,.2]],
  ['head','e',[0,.88,-.62],[.37,.32,.31]],['head','e',[-.18,.78,-.68],[.21,.18,.2]],['head','e',[.18,.78,-.68],[.21,.18,.2]],['head','e',[-.07,.755,-.87],[.1,.08,.075]],['head','e',[.07,.755,-.87],[.1,.08,.075]],['head','e',[0,.68,-.8],[.1,.06,.08]],
  ['earL','c',[-.2,1.07,-.55],[-.275,1.29,-.53],.105,.018],['earR','c',[.2,1.07,-.55],[.275,1.29,-.53],.105,.018],
  ['fl1','c',[-.17,.46,-.25],[-.17,.24,-.27],.12,.095],['fl2','c',[-.17,.23,-.27],[-.17,.09,-.29],.09,.085],['fl2','e',[-.17,.075,-.34],[.095,.075,.12]],
  ['fr1','c',[.17,.46,-.25],[.17,.24,-.27],.12,.095],['fr2','c',[.17,.23,-.27],[.17,.09,-.29],.09,.085],['fr2','e',[.17,.075,-.34],[.095,.075,.12]],
  ['hl1','c',[-.2,.44,.42],[-.2,.26,.5],.2,.12],['hl2','c',[-.2,.23,.52],[-.2,.09,.48],.09,.085],['hl2','e',[-.2,.075,.42],[.1,.075,.135]],
  ['hr1','c',[.2,.44,.42],[.2,.26,.5],.2,.12],['hr2','c',[.2,.23,.52],[.2,.09,.48],.09,.085],['hr2','e',[.2,.075,.42],[.1,.075,.135]],
  ['t1','c',[0,.6,.62],[0,.76,.88],.1,.1],['t2','c',[0,.76,.88],[0,.98,1.0],.1,.105],['t3','c',[0,.98,1.0],[0,1.22,1.0],.105,.11],['t4','c',[0,1.22,1.0],[0,1.42,.92],.11,.105],['t5','c',[0,1.42,.92],[0,1.56,.8],.105,.075]];
for(const p of PARTS){p.k=p[0].startsWith('ear')?.05:p[0][0]==='t'?.07:.1;if(p[0].startsWith('ear'))p.thin=1.9;}
const field=makeField(PARTS);
const EYE=[.142,.855,-.888];
let GEO=null; // the body is grown once and shared
// a see-through copy for the rival: bare body, own skeleton
export function makeGhost(mat){const c=makeCat(0);c.group.traverse(o=>{if(o.isSkinnedMesh)o.material=mat;else if(o.isMesh||o.isLine)o.visible=false;});return c;}
export function makeCat(shells=16){return rig(GEO||(shells?STUB:GEO=finish(body())),shells);}
let job=null;const STUB=new T.BufferGeometry(); // the body of the simple look is grown when it is first needed, or in a quiet moment
function*body(){
  const g=yield*grow(field,.045,[-.62,-.03,-1.06],[1.24,1.75,2.25]),n=g.pos.length/3,geo=new T.BufferGeometry();
  const nor=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),fur=new Float32Array(n),col=new Float32Array(n*3);
  const boneId=Object.fromEntries(BONES.map((b,i)=>[b[0],i]));const c=new T.Color(),base=new T.Color('#8d898b'),dark=new T.Color('#646063'),pale=new T.Color('#9c989a'),pink=new T.Color('#7d6264'),cream=new T.Color('#a5a1a3');
  for(let i=0;i<n;i++){if(i%60===0)yield;const x=g.pos[i*3],y=g.pos[i*3+1],z=g.pos[i*3+2],e=.008;
    let a=field(x+e,y,z)-field(x-e,y,z),b=field(x,y+e,z)-field(x,y-e,z),d=field(x,y,z+e)-field(x,y,z-e);const l=Math.hypot(a,b,d)||1;nor[i*3]=a/l;nor[i*3+1]=b/l;nor[i*3+2]=d/l;
    const w={};for(const p of PARTS){const q=Math.exp(-Math.max(0,dist(p,x,y,z))/.045);w[p[0]]=Math.max(w[p[0]]||0,q);}
    const top=Object.entries(w).sort((p,q)=>q[1]-p[1]).slice(0,4),sum=top.reduce((s,t)=>s+t[1],0);top.forEach((t,k)=>{si[i*4+k]=boneId[t[0]];sw[i*4+k]=t[1]/sum;});
    const eye=Math.hypot(Math.abs(x)-EYE[0],y-EYE[1],z-EYE[2]),nose=Math.hypot(x,(y-.8)*1.2,z+.93),earIn=top[0][0].startsWith('ear')&&d/l<-.35;
    let f=1;f*=T.MathUtils.smoothstep(eye,.075,.15);f*=T.MathUtils.smoothstep(nose,.03,.13);if(z<-.8)f*=.55;if(top[0][0].startsWith('ear'))f*=.35;if(y<.12)f*=.4;if(top[0][0][0]==='t')f*=1.55;if(y>.55&&y<.75&&z<-.3&&z>-.7)f*=1.25;fur[i]=f;
    c.copy(base).lerp(dark,T.MathUtils.smoothstep(y+z*.05,.62,.95)*.65);if(z<-.7&&y<.8)c.lerp(pale,.55);if(b/l<-.15&&y<.62&&y>.2)c.lerp(cream,.75*T.MathUtils.smoothstep(-b/l,.15,.6));if(top[0][0][0]==='t')c.lerp(dark,.6);if(earIn)c.copy(pink);
    col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  for(let i=1;i<n*3;i+=3)if(g.pos[i]<.012)g.pos[i]=.012+(g.pos[i]-.012)*.12; // flat soles: what stands on the floor does not reach through it
  geo.setAttribute('position',new T.Float32BufferAttribute(g.pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('color',new T.BufferAttribute(col,3));
  geo.setAttribute('furLen',new T.BufferAttribute(fur,1));geo.setAttribute('skinIndex',new T.BufferAttribute(si,4));geo.setAttribute('skinWeight',new T.BufferAttribute(sw,4));geo.setIndex(g.idx);return geo;}
function rig(geo,shells){
  const bones={},list=BONES.map(([name,par,p])=>{const b=new T.Bone();b.name=name;const q=par?BONES.find(x=>x[0]===par)[2]:[0,0,0];b.position.set(p[0]-q[0],p[1]-q[1],p[2]-q[2]);if(par)bones[par].add(b);bones[name]=b;b.userData.rest=b.position.clone();return b;});
  const group=new T.Group(),skeleton=new T.Skeleton(list);group.add(bones.root);bones.root.updateMatrixWorld(true);skeleton.calculateInverses();
  const uni=G,furMat=k=>lit({FUR:1,vc:1,k,rim:.03+.09*k,amb:1.5});
  const meshes=[];for(let i=0;i<=shells;i++){const m=new T.SkinnedMesh(geo,furMat(i/shells));m.bind(skeleton,new T.Matrix4());m.frustumCulled=false;group.add(m);meshes.push(m);}
  const mark=new Set();group.traverse(o=>mark.add(o)); // what comes after this belongs to the simple look
  // face
  const head=bones.head,hp=BONES.find(b=>b[0]==='head')[2],at=(o,x,y,z)=>{o.position.set(x-hp[0],y-hp[1],z-hp[2]);head.add(o);return o;};
  const ball=(r,mat,sx=1,sy=1,sz=1)=>{const m=new T.Mesh(new T.SphereGeometry(r,cut(24),cut(16)),mat);m.scale.set(sx,sy,sz);return m;};
  const amber=lit({color:'#ffab1c',gloss:1.01,rim:.04,amb:1.4,emit:'#ff8a00',emitK:.75}),black=lit({color:'#15131f',gloss:1.07,rim:.04,amb:1.4}),white=new T.MeshBasicMaterial({color:'#fff'}),lidM=lit({color:'#646063',gloss:0.00,rim:.04,amb:1.4}),noseM=lit({color:'#3a3348',gloss:0.65,rim:.04,amb:1.4});
  const lids=[],pupils=[];
  for(const s of[-1,1]){const eye=new T.Group();at(eye,s*EYE[0],EYE[1],EYE[2]+.02);eye.rotation.y=-s*.2;
    eye.add(ball(.09,black,1,.96,.6));const a=ball(.082,amber,1,.95,.62);a.position.z=-.012;eye.add(a);const p=ball(.04,black,1,1.15,.4);p.position.set(-s*.006,0,-.052);eye.add(p);pupils.push(p);const w=ball(.016,white);w.position.set(-.026,.028,-.068);eye.add(w);
    const lid=new T.Mesh(new T.SphereGeometry(.098,24,12,0,Math.PI*2,0,Math.PI/2),lidM);lid.scale.z=.7;lid.rotation.set(.3,0,s*.16);lid.position.y=.012;eye.add(lid);lids.push(lid);}
  at(ball(.032,noseM,1.25,.8,.7),0,.806,-.945);
  const lineM=lit({color:'#2d283a',gloss:0.13,rim:.04,amb:1.4}),tube=(pts,r)=>new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>V(p[0]-hp[0],p[1]-hp[1],p[2]-hp[2]))),14,r,6),lineM);
  head.add(tube([[0,.785,-.95],[0,.765,-.95],[-.03,.742,-.945],[-.075,.725,-.925]],.0065),tube([[0,.785,-.95],[0,.765,-.95],[.03,.742,-.945],[.075,.725,-.925]],.0065));
  const wh=new T.LineBasicMaterial({color:'#fff',transparent:true,opacity:.75});for(const s of[-1,1])for(let i=0;i<3;i++)head.add(new T.Line(new T.BufferGeometry().setFromPoints([V(s*.12,.76-i*.018-hp[1],-.9-hp[2]),V(s*.34,.77-i*.05-hp[1],-.93-hp[2]),V(s*.52,.74-i*.075-hp[1],-.86-hp[2])]),wh));
  // soles: they close the leg and carry the pink beans
  const sole=lit({color:'#6b6664',rim:.04,amb:1.4}),bean=lit({color:'#6a5560',gloss:.35,rim:.15,amb:1.7});
  for(const[n,x,z]of[['fl2',-.17,-.31],['fr2',.17,-.31],['hl2',-.2,.45],['hr2',.2,.45]]){const p=BONES.find(b=>b[0]===n)[2],o=new T.Group();o.position.set(x-p[0],.035-p[1],z-p[2]);bones[n].add(o);o.add(ball(.118,sole,1.02,.36,1.12));
    const bs=[[0,.03,.05,.95],[-.062,-.045,.026,1],[-.022,-.075,.027,1],[.022,-.075,.027,1],[.062,-.045,.026,1]].map(([a,b,q,w])=>new T.SphereGeometry(q,12,8).scale(1.15*w,.5,1).translate(a,-.038,b));const m=new T.Mesh(mergeGeometries(bs),bean);o.add(m);}
  // an open mouth, only for hissing
  const maw=new T.Group();at(maw,0,.725,-.955);{const a=ball(.078,lit({color:'#6b1230',rim:.05,amb:1.3}),1,.86,.5),t=ball(.045,lit({color:'#ff7f98',rim:.1,amb:1.6}),1,.42,.7);t.position.set(0,-.032,-.022);maw.add(a,t);const tooth=new T.MeshBasicMaterial({color:'#fffdf4'});for(const[x,y,k]of[[-.04,.042,1],[.04,.042,1],[-.03,-.05,-.7],[.03,-.05,-.7]]){const f=new T.Mesh(new T.ConeGeometry(.013,.045*Math.abs(k),8),tooth);f.position.set(x,y-.012*k,-.036);if(k>0)f.rotation.x=Math.PI;maw.add(f);}maw.visible=false;}
  // scarf
  const red=lit({color:'#9f2a20',gloss:0.25,rim:.04,amb:1.4});const scarf=new T.Mesh(new T.TorusGeometry(.25,.034,10,28),red);scarf.scale.set(1,1,1.15);scarf.rotation.x=.95;const cp=BONES.find(b=>b[0]==='chest')[2];scarf.position.set(0,.66-cp[1],-.38-cp[2]);bones.chest.add(scarf);
  const flag=[];let par=bones.chest;for(let i=0;i<0;i++){const j=new T.Group();if(i)j.position.z=.15;else j.position.set(.05,.9-cp[1],-.2-cp[2]);par.add(j);const m=new T.Mesh(new T.BoxGeometry(.15+i*.012,.03,.17),red);m.position.z=.075;j.add(m);flag.push(j);par=j;}
  const front=head.children.filter(o=>o!==maw&&!o.isLine&&!o.isBone&&!mark.has(o));const simple=[];group.traverse(o=>{if(!mark.has(o)&&mark.has(o.parent))simple.push(o);});let real=null,isReal=false,plain=null;
  const B=bones,rest={};for(const k in B)rest[k]=B[k].position.clone();
  // Legs are solved from where the paw has to be. In the side plane a vector is (y,z) and a
  // rotation about x by t is a complex multiply by e^(it), so angles simply add up.
  const bind=n=>BONES.find(x=>x[0]===n)[2],ang=(y,z)=>Math.atan2(z,y),leg=(u,l,paw)=>{const a=bind(u),b=bind(l),uy=b[1]-a[1],uz=b[2]-a[2],ly=-b[1],lz=paw-b[2];return{u,l,l1:Math.hypot(uy,uz),a1:ang(uy,uz),l2:Math.hypot(ly,lz),a2:ang(ly,lz),z0:a[2]};};
  const LEGS={fl:leg('fl1','fl2',-.3),fr:leg('fr1','fr2',-.3),hl:leg('hl1','hl2',.47),hr:leg('hr1','hr2',.47)};
  const st={name:'',left:0,ang:{}},TAU=Math.PI*2,frac=x=>x-Math.floor(x),ease=x=>x*x*(3-2*x);
  // Rotary gallop, as cats and cheetahs run it: both hind paws, extended flight, both fore paws
  // in the opposite order (round the body), then gathered flight. Touchdown times within a stride:
  const DOWN={hl:0,hr:.075,fr:.42,fl:.515};
  // A walk is four even beats, hind foot first, then the fore foot of the same side; most of the time three paws are down
  const STEP={hl:0,fl:.25,hr:.5,fr:.75},CALM={walk:1,stand:1,eat:1,sleep:1,sit:1,bat:1,rear:1,belly:1,held:1,arch:1,creep:1,stretch:1,knead:1,squat:1,dig:1,loaf:1,wash:1,flank:1,leg:1,paw:1,rim:1};
  // a leg in space: the paw goes to a point given in the frame of the whole body, the elbow up and outwards like a spider's
  const X1=new T.Matrix4(),X2=new T.Matrix4(),X3=new T.Matrix4(),Q1=new T.Quaternion(),Q2=new T.Quaternion(),EU=new T.Euler(),t0=V(),d1=V(),d2=V(),pv=V(),PAW={fl:-.32,fr:-.32,hl:.44,hr:.44};
  const spider=(k,p,m)=>{const g=LEGS[k],a=rest[g.l],l=bind(g.l),b=pv.set(0,.05-l[1],PAW[k]-l[2]),la=a.length(),lb=b.length();t0.set(p[0],p[1],p[2]).applyMatrix4(X3.copy(m).invert()).sub(rest[g.u]);const d=Math.min((la+lb)*.998,Math.max(Math.abs(la-lb)+.03,t0.length()));t0.normalize();
    const A=Math.acos(Math.min(1,Math.max(-1,(la*la+d*d-lb*lb)/(2*la*d))));d1.set(0,1,0).addScaledVector(t0,-t0.y).normalize();d1.multiplyScalar(Math.sin(A)).addScaledVector(t0,Math.cos(A));d2.copy(t0).multiplyScalar(d).addScaledVector(d1,-la).normalize();
    Q1.setFromUnitVectors(t0.copy(a).normalize(),d1);const e=EU.setFromQuaternion(Q1),u=[e.x,e.y,e.z];d2.applyQuaternion(Q1.invert());Q2.setFromUnitVectors(b.normalize(),d2);EU.setFromQuaternion(Q2);return[u,[EU.x,EU.y,EU.z]];};
  // the tail laid round his own side, flat, where there is no room behind him
  const TUCK=(()=>{const D=[[.8,-.12,.5],[.62,-.1,-.75],[-.02,-.08,-1],[-.12,-.05,-1]],A=new T.Quaternion(),out=[];D.forEach((d,i)=>{const v=rest['t'+(i+2)].clone().normalize(),w=V(...d).normalize().applyQuaternion(A.clone().invert()),q=new T.Quaternion().setFromUnitVectors(v,w);A.multiply(q);const e=new T.Euler().setFromQuaternion(q);out.push([e.x,e.y,e.z]);});return[...out,[.1,0,0]];})();
  const api={group,uni,eyeGlow:amber.uniforms.uEmit.value,bones:B,meshes,paws:{},fat:0,
    // the simple look is for running, the real one for wherever she is seen from close by. n: how many layers of fur
    get real(){return isReal;},
    // a point of the coat, for the hand of somebody: see touch.js. fresh: the bones have moved since the last time
    feel(k,x,u,out,nor,fresh){if(fresh)group.updateWorldMatrix(true,true);return(isReal?real.feel:plain??=feeler(meshes[0].geometry,skeleton))(k,x,u,out,nor);},ready(ms){if(meshes[0].geometry!==STUB)return;if(!GEO){job??=body();const t=performance.now();let r;do r=job.next();while(!r.done&&(!ms||performance.now()-t<ms));if(!r.done)return true;GEO=r.value;job=null;}for(const m of meshes)m.geometry=GEO;return true;}, // true while there was something to do
    look(on,n){if(on&&!real&&shells)real=makeReal({bones:B,list,group});on=on&&!!real;isReal=on;if(!on)this.ready();for(const o of simple)if(o!==maw)o.visible=!on;if(on){for(const m of meshes)m.visible=false;maw.visible=false;}if(real)real.show(on,n);},tone(f){if(isReal)real.tone(f);},
    // eyes, nose and mouth need not be drawn while she is only seen from behind
    face(on){if(!isReal)for(const o of front)o.visible=on;},
    pose(name,ph,time,o={}){
      const S=Math.sin,C=Math.cos,L=T.MathUtils.lerp,dt=o.dt||0,turn=o.turn||0;
      if(st.name!==name){st.left=st.name&&dt?(CALM[name]?.32:.1):0;st.name=name;}
      const q=st.left>0?Math.min(1,dt/st.left):1;st.left-=dt;
      const r=(b,x=0,y=0,z=0)=>{const e=B[b].rotation;e.set(L(e.x,x,q),L(e.y,y,q),L(e.z,z,q));};
      uni.uTime.value=time;
      let hy=rest.hips.y,hip=0,chest=0,reach=0,pawAt=null;
      if(name==='run'||name==='slide'){
        const low=name==='slide'?1:0,p=frac(ph),duty=o.duty||.17,land=o.land||0;
        // spine: rounded in the gathered flight, stretched in the extended one
        const flex=C(TAU*(p-.87)),amp=low?.45:1,pitch=.07*C(TAU*(p-.25))*amp;
        hip=(flex>0?.36:.15)*flex*amp+pitch+.1*land;chest=-(flex>0?.62:.3)*flex*amp-.12*land;reach=(flex>0?.07:.12)*flex*amp;
        hy+=(.045*C(2*TAU*(p-.365))*amp-.075)-.2*low-.12*land;
        pawAt=k=>{const g=LEGS[k],f=k[0]==='f',u=frac(p-DOWN[k]),R=.25*(low?.8:1),mid=g.z0+(f?.025:-.05);
          if(u<duty)return[0,mid-R+2*R*u/duty];           // on the floor: moves back exactly as fast as the floor does
          const w=(u-duty)/(1-duty),h=(f?.17:.15)*(low?.35:1);// swing: fold, reach past the mark, pull back to meet the floor
          return[h*Math.pow(S(Math.PI*Math.min(1,w*1.04)),.8)*(1-.35*w),mid+R-2*R*ease(Math.min(1,Math.max(0,w-.1)*1.3))
            +(w<.4?(f?.07:.2)*S(Math.PI*w/.4)**2:0)          // the pushing leg trails out behind
            -(w>.55?(f?.21:.12)*S(Math.PI*(w-.55)/.45)**2:0)];}; // the landing leg stretches ahead
      }else if(name==='air'){
        // hind legs push off, everything tucks at the top, fore paws reach for the floor first
        const k=o.vy||0,up=Math.max(0,k),dn=Math.max(0,-k),tuck=1-Math.min(1,Math.abs(k)*1.2);
        hip=.34*up-.3*dn+.16*tuck;chest=.16*up-.02*dn-.3*tuck;reach=-.06*(up+dn)+.05*tuck;
        const F=[.2*up+.17*tuck+.0*dn,-.26-.06*up-.1*tuck-.27*dn],H=[-.02*up+.17*tuck+.2*dn,.44+.34*up-.12*tuck-.1*dn];
        pawAt=j=>j==='fl'?F:j==='fr'?[F[0]+.03,F[1]+.06]:j==='hl'?H:[H[0]+.02,H[1]-.06];
      }
      const flat=name==='splat';if(flat){const w=S(time*26)*.03;hy+=-.27+.01*S(time*30);hip=-.03;chest=-.05;reach=.03;pawAt=k=>k[0]==='f'?[.045,-.78+(k[1]==='l'?w:-w)]:[.04,.95+(k[1]==='l'?-w:w)];} // on the belly, all four stretched out
      if(name==='walk'){const p=frac(ph),duty=.64;hy+=.012*C(2*TAU*p)-.03;hip=.02*S(TAU*p);chest=-.03;
        pawAt=k=>{const g=LEGS[k],f=k[0]==='f',u=frac(p-STEP[k]),R=.2,mid=g.z0+(f?-.0:-.02);if(u<duty)return[0,mid-R+2*R*u/duty];const w=(u-duty)/(1-duty);return[(f?.13:.08)*S(Math.PI*w),mid+R-2*R*ease(w)];};}
      else if(name==='stand'||name==='eat'||name==='creep'){const e=name==='eat'?1:0;hy+=.006*S(time*2.4)-.02;chest=-.26*e;pawAt=k=>[0,k==='fl'?-.28:k==='fr'?-.31:.45];}
      else if(name==='sleep'){hy+=-.215+.012*S(time*1.7);hip=.02;chest=-.03;pawAt=k=>k[0]==='f'?[.05,-.3]:[.05,.3];}
      else if(name==='belly'){hip=.12;chest=-.12-.5*(o.curl||0);pawAt=k=>{const f=k[0]==='f',kk=o.kick||0,w=S(time*(kk&&!f?22:f?5:2.4)+(k[1]==='l'?0:f?3.1:2.2));return f?[.2+.07*w,-.36-.06*w]:kk?[.2+.1*w,.3+.24*w]:[.14+.05*w,.6+.08*w];};}
      else if(name==='arch'){const w=S(time*31)*.006;hy+=.07+w;hip=.3;chest=-.62;pawAt=k=>[0,k==='fl'?-.2:k==='fr'?-.25:k==='hl'?.33:.37];} // back up, feet together, as tall as a cat can make herself
      // everyday business. stretch: k, how far down in front; back, one hind leg after the other
      else if(name==='stretch'){const k=o.k||0,b=o.back||0;hip=-.5*k;chest=.12*k;hy+=.02*k-.03*b;reach=-.07*k;pawAt=j=>j[0]==='f'?[0,-.3-.44*k]:j==='hl'?[.1*b,.45+.36*b]:[0,.45+.03*k];}
      else if(name==='knead'){const w=S(time*4.6);hy-=.05;chest=-.16;pawAt=j=>j==='fl'?[.075*Math.max(0,w),-.36]:j==='fr'?[.075*Math.max(0,-w),-.36]:[0,.42];}
      else if(name==='squat'){hy-=.15+.004*S(time*24)*(o.push||0);hip=.32;chest=-.18;pawAt=j=>j[0]==='f'?[0,j==='fl'?-.22:-.25]:[0,.36];}
      else if(name==='dig'){const u=frac(time*2.3),on=u<.5,z=on?-.6+.5*u*2*.9:-.15-.45*(u-.5)*2;hy-=.05;hip=.02;chest=-.3;const pw=(o.side||1)>0?'fr':'fl';pawAt=j=>j===pw?[on?.02:.02+.13*S(Math.PI*(u-.5)*2),z]:j[0]==='f'?[0,-.3]:[0,.46];}
      else if(name==='loaf'){hy+=-.2+.01*S(time*1.7);hip=.05;chest=-.02;pawAt=k=>k[0]==='f'?[.04,-.22]:[.05,.3];}
      if(o.low){hy-=.15*o.low;chest-=.1*o.low;hip+=.07*o.low*(o.wig||0);} // belly close to the floor; before the leap the rump comes up and sways
      // one leg, solved from where its shoulder (py,pz) and its paw (ty,tz) have to be; a is how far the body has turned
      const wrap=x=>x-TAU*Math.round(x/TAU),rot=(a,y,z)=>[y*C(a)-z*S(a),y*S(a)+z*C(a)],solve=(k,a,py,pz,ty,tz,out=0)=>{const g=LEGS[k],dy=ty-py,dz=tz-pz,d=Math.min((g.l1+g.l2)*.998,Math.max(.09,Math.hypot(dy,dz))),A=Math.acos(Math.min(1,Math.max(-1,(g.l1*g.l1+d*d-g.l2*g.l2)/(2*g.l1*d)))),K=Math.acos(Math.min(1,Math.max(-1,(g.l1*g.l1+g.l2*g.l2-d*d)/(2*g.l1*g.l2)))),up=ang(dy,dz)-A,lo=up+Math.PI-K;r(g.u,wrap(up-g.a1-a),0,out);r(g.l,wrap(lo-up-(g.a2-g.a1)));};
      let long=1; // her front legs are short: sitting up straight, the coat gives them the missing bit
      if(pawAt){
        // on her back the shoulders lead and the hips follow, then the spine snakes from side to side
        const bl=name==='belly'?1:0,tw=o.twist||0,sn=bl*.2*S(time*2.6);r('hips',hip,-turn*.12-sn+(o.wig||0)*.17*S(time*23),-tw*.35);r('chest',chest,turn*.3+sn*1.7,tw);
        r('head',-(hip+chest)*.92+(name==='slide'?-.05:flat?-.12:.02)+(o.nod||0),turn*.34+(o.yaw||0),-turn*.12+(o.tilt||0));if(bl)r('head',-.05+(o.nod||0)+.42*(o.curl||0),(o.yaw||0)+.3*S(time*1.3),tw*.7+(o.tilt||0));if(name==='sleep'){r('chest',chest,.3);r('head',-.3,.55,.25);} // the head stays level while the body works
        const by=L(B.hips.position.y,hy,q),bz=rest.hips.z,cz=L(B.chest.position.z,rest.chest.z+reach,q);
        B.hips.position.y=by;B.chest.position.z=cz;const c0=rot(hip,rest.chest.y,cz),cy=by+c0[0],czw=bz+c0[1];
        for(const k in LEGS){const f=k[0]==='f',a=f?hip+chest:hip,j=rest[LEGS[k].u],o0=rot(a,j.y,j.z),t=pawAt(k);solve(k,a,(f?cy:by)+o0[0],(f?czw:bz)+o0[1],t[0],t[1],flat?(k[1]==='l'?-1:1)*(f?.62:.74):bl*(k[1]==='l'?-1:1)*(f?.16:.42+.1*S(time*2.6+(k[1]==='l'?0:2))));}
      }else if(name==='rear'){ // standing up against something, claws at work
        const w=S(time*11);r('hips',1.02);r('chest',.12,0,w*.05);r('head',-.75+(o.nod||0),o.yaw||0);r('fl1',.75+.32*w);r('fl2',.15);r('fr1',.75-.32*w);r('fr2',.15);for(const s of['hl','hr']){r(s+'1',-.72);r(s+'2',-.3);}B.hips.position.y=L(B.hips.position.y,rest.hips.y-.02,q);B.chest.position.z=rest.chest.z;
      }else if(name==='rim'){ // four paws against four points, wherever they are: see carrier.js. o.at: {fl,fr,hl,hr}, o.lean, o.pitch
        const w=S(time*(o.beat||9))*(o.shake??.03);r('hips',o.pitch||0,w,o.lean||0);r('chest',-.05-(o.pitch||0)*.5,-w*1.6,-(o.lean||0)*.4);r('head',.02+(o.nod||0),(o.yaw||0)+w,(o.tilt||0));B.hips.position.y=L(B.hips.position.y,rest.hips.y+(o.dy||0),q);B.chest.position.z=rest.chest.z;
        B.hips.updateMatrix();B.chest.updateMatrix();X1.copy(B.hips.matrix);X2.multiplyMatrices(X1,B.chest.matrix);for(const k in LEGS){const[a,b]=spider(k,o.at[k],k[0]==='f'?X2:X1);r(LEGS[k].u,...a);r(LEGS[k].l,...b);}
      }else if(name==='held'){ // hanging from two hands: front legs out, hind legs and tail dangling
        const w=S(time*(o.beat||3)),k=o.kick||0;r('hips',1.32,0,w*.05);r('chest',-.04,0,-w*.05);r('head',-1.2+(o.nod||0),o.yaw||0,w*.06+(o.tilt||0));for(const[n,s]of[['fl',1],['fr',-1]]){r(n+'1',-.18+k*.3*S(time*13+s),0,s*.12);r(n+'2',-.25);}for(const[n,s]of[['hl',1],['hr',-1]]){r(n+'1',-.95+w*.1*s+k*.5*S(time*13+s*1.4));r(n+'2',-.25);}B.hips.position.y=L(B.hips.position.y,rest.hips.y,q);B.chest.position.z=rest.chest.z;
      }else{const b=name==='bat'?1:0,w=S(time*(o.beat||7)),R0=.58,Ch=-.1,A0=R0+Ch;r('hips',R0);r('chest',Ch,0,-.06*b);r('head',-A0*.9+(o.nod||0),(b?0:.12*S(time*.8))+(o.yaw||0),.05*S(time*.6)+(o.tilt||0));
        // rump on the floor, hind feet tucked under, front legs straight down to the ground
        const hyy=.385+.005*S(time*2.2),c=rot(R0,rest.chest.y,rest.chest.z),sh=rot(A0,rest.fl1.y,rest.fl1.z);for(const k of['hl','hr']){const h=rot(R0,rest[k+'1'].y,rest[k+'1'].z);solve(k,R0,hyy+h[0],rest.hips.z+h[1],.075,.2);}
        long=(hyy+c[0]+sh[0])/(LEGS.fl.l1+LEGS.fl.l2);r('fl1',-A0);r('fl2',0);r('fr1',b?.55+(o.reach??.45)*w:-A0,0,b?-.12:0);r('fr2',b?-.25-.4*w:0);
        // washing. The paw goes to the mouth and then, wet, round over the ear and down across the eye; the head comes to meet it
        if(name==='wash'){const s=o.side||1,p=s>0?'fr':'fl',f=o.face||0,c=S(time*6.4),l=(1-f)*(.5+.5*S(time*11));r(p+'1',L(1.0+.05*l,1.38+.2*c,f),0,s*L(.1,-.1-.26*c,f));r(p+'2',L(.5,.66,f),0,s*L(-.42,-.12,f));r('head',-A0*.9+L(-.34-.12*l,-.36+.1*c,f),s*L(.05,.16,f),s*L(-.12,-.34-.12*c,f));}
        if(name==='paw'){const h=o.high||0,w=.05*S(time*7);r('fr1',L(1.08,1.62,h)+w,0,-.1);r('fr2',L(.28,.2,h),0,.05);r('head',-A0*.9+(o.nod||0)+.04,(o.yaw||0)-.08,.1);} // give a paw; high: up against a hand
        if(name==='flank'){const s=o.side||1,l=S(time*9);r('chest',Ch-.04,.62*s,.1*s);r('head',-A0*.9-.52-.1*l,1.12*s,.42*s);}
        if(name==='leg'){const s=o.side||1,h=s>0?'hr':'hl',l=S(time*8.5);r('hips',.95,-.3*s,.16*s);r('chest',-.62,.5*s,0);r('head',-.62-.09*l,.5*s,.2*s);r(h+'1',1.75,0,-1.0*s);r(h+'2',.3);}
        B.hips.position.y=L(B.hips.position.y,hyy,q);B.chest.position.z=rest.chest.z;}
      // weight sits on the belly: the trunk widens, head and tail keep their size
      const fw=1+.78*api.fat,fh=1+.17*api.fat;B.hips.scale.set(fw,fh,fh);for(const k of['head','t1'])B[k].scale.set(1/fw*(k==='head'?1+.1*api.fat:1),1/fh,1/fh);
      {const w=name==='wash'?(o.side||1):name==='paw'?1:0;B.fl1.scale.y=L(B.fl1.scale.y,w<0?1.62:long,q);B.fr1.scale.y=L(B.fr1.scale.y,w>0?1.62:name==='bat'?1:long,q);for(const[k,g]of[['hl1',-1],['hr1',1]])B[k].scale.y=L(B[k].scale.y,name==='leg'&&(o.side||1)===g?1.55:1,q);}
      // tail: streams behind as a counterweight, whips against the turn and trails the spine
      const go=!CALM[name],W=flat?time*17:TAU*ph,T0=[.5,.42,.25,-.2,-.35],up=name==='air'?-.25*(o.vy||0):0;
      if(name==='belly')for(let i=1;i<=5;i++)r('t'+i,[.62,.52,.5,.42,.3][i-1],.24*S(time*(o.lash?8.5:2.1)-i*.5),0);else if(name==='squat')[.95,.5,.25,-.2,-.35].forEach((x,i)=>r('t'+(i+1),x,.03*S(time*21-i)*(o.push||0),0));else if(o.tuck)TUCK.forEach((e,i)=>r('t'+(i+1),...e));
      else if(name==='sleep'||name==='loaf')[.55,.5,.5,.4,.2].forEach((x,i)=>r('t'+(i+1),x,-.5-i*.08));else if(name==='held')for(let i=1;i<=5;i++)r('t'+i,[1.2,.32,.12,-.1,-.2][i-1],.16*S(time*(o.beat||3)*.5-i*.6),0); // hangs straight down, clear of whoever holds her
      else for(let i=1;i<=5;i++)r('t'+i,go?T0[i-1]+(i<4?up:0)+.13*S(W-i*.75):S(time*2-i*.7)*.07,go?-turn*(i<4?.4:.15)+.07*S(W*.5-i*.8):o.lash?S(time*8.5-i*.7)*.34:S(time*1.6-i*.8)*.2,0);
      const cross=o.mood==='angry';B.earL.rotation.z=cross?.42:0;B.earR.rotation.z=cross?-.42:0;maw.visible=!!o.hiss&&!isReal;if(o.hiss)maw.scale.set(1.45,.95+.6*o.hiss+.05*S(time*40),1.1);
      B.earL.rotation.x=B.earR.rotation.x=cross?.55:name==='slide'||flat?.75:o.mood==='shock'?.45:go?.16+.05*S(W*2):0;
      flag.forEach((j,i)=>{const w=go?1:0;j.rotation.set(w?S(time*13-i*1.1)*.28-(i?0:.42):(i?.12:.1),w?S(time*8-i)*.16-turn*.3:0,0);});
      const blink=go?0:Math.max(0,1-Math.abs((time%4.6)-.3)/.3);lids.forEach((l,i)=>{l.rotation.z=(i?1:-1)*(cross?.62:.16);l.rotation.x=L(cross?-.05:o.mood==='wild'?.8:o.mood==='shock'?.7:.3,-1.5,ease(Math.max(blink,name==='sleep'?1:o.eyes||0)));});pupils.forEach(p=>p.scale.setScalar(o.mood==='wild'||o.mood==='shock'?1.45:1).multiply(cross?V(.5,1.25,.4):V(1,1.15,.4)));
      if(isReal)real.face({closed:ease(Math.max(blink,name==='sleep'?1:o.eyes||0)),cross,wide:o.mood==='wild'||o.mood==='shock',open:o.hiss||0,time});
      uni.uWind.value=go?.4*(o.speed||1):-.3;
    }};
  return api;
}
