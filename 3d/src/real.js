// Muffin as she really looks, for the living room, the vase and the arms of the family: a British Shorthair in blue.
// Proportions are measured from her photographs: eyes 0.37 of the face apart and 0.15 wide, nose 0.07, ears in the
// corners of a broad head, heavy cheeks, short dense plush. Same skeleton and poses as the simple cat of the runs.
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {dist,field,grow,finish} from './grow.js';
import {lit,actor,OPT,cut} from './light.js';
import {LIVE} from './shade.js';
import {feeler} from './touch.js';
const V=(...a)=>new T.Vector3(...a),sm=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},lerp=(a,b,t)=>a+(b-a)*t;
const both=f=>[-1,1].flatMap(f),E=(b,c,r,k)=>Object.assign([b,'e',c,r],{k}),C=(b,p,q,ra,rb,k,flat)=>Object.assign([b,'c',p,q,ra,rb],{k,thin:flat});
const EX=.147,EY=.838,HP=[0,.72,-.46];
const PARTS=[E('hips',[0,.52,.36],[.335,.32,.37]),E('hips',[0,.46,.1],[.3,.27,.34]),E('chest',[0,.52,-.17],[.305,.3,.33]),E('chest',[0,.6,-.34],[.265,.26,.235]),E('chest',[0,.44,-.33],[.2,.17,.14]),
  E('head',[0,.965,-.57],[.325,.235,.29]),E('head',[0,.835,-.63],[.355,.26,.275]),E('head',[0,.82,-.47],[.28,.25,.2]),
  ...both(s=>[E('head',[s*.212,.742,-.632],[.205,.168,.21],.08),E('head',[s*.056,.737,-.872],[.074,.055,.062],.035),C('head',[s*.05,.915,-.868],[s*.21,.93,-.815],.03,.034,.06),
    C(s<0?'earL':'earR',[s*.232,1.07,-.56],[s*.33,1.31,-.545],.132,.024,.045,2.2)]),
  E('head',[0,.678,-.832],[.07,.045,.062],.04),E('head',[0,.812,-.886],[.043,.05,.045],.04),
  ...both(s=>{const f=s<0?'fl':'fr',h=s<0?'hl':'hr';return[C(f+'1',[s*.17,.46,-.25],[s*.17,.24,-.27],.132,.108,.1),C(f+'2',[s*.17,.23,-.27],[s*.17,.09,-.29],.104,.1,.08),E(f+'2',[s*.17,.072,-.345],[.106,.074,.128],.05),
    C(h+'1',[s*.2,.44,.42],[s*.2,.26,.5],.21,.13,.1),C(h+'2',[s*.2,.23,.52],[s*.2,.09,.48],.1,.095,.08),E(h+'2',[s*.2,.072,.415],[.108,.074,.14],.05)];}),
  C('t1',[0,.6,.62],[0,.76,.88],.108,.108,.07),C('t2',[0,.76,.88],[0,.98,1.0],.108,.112,.07),C('t3',[0,.98,1.0],[0,1.22,1.0],.112,.114,.07),C('t4',[0,1.22,1.0],[0,1.42,.92],.114,.108,.07),C('t5',[0,1.42,.92],[0,1.55,.81],.108,.086,.07)];
const solid=field(PARTS),MID=PARTS.map(p=>{const a=p[2],b=p[1]==='e'?a:p[3],r=p[1]==='e'?Math.max(...p[3]):Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2+Math.max(p[4],p[5]);return[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,(r+.24)**2];});
// where the skin is, looking straight at her face
const skin=(x,y,f=solid)=>{let a=-1.15,b=-.55;for(let i=0;i<22;i++){const m=(a+b)/2;f(x,y,m)<0?b=m:a=m;}return(a+b)/2;};
const EZ=skin(EX,EY)+.048,R=.072;
const CUTS=[...both(s=>[E('',[s*EX,EY,EZ],[R+.007,R+.004,R+.012],.022),E('',[s*.276,1.15,-.655],[.066,.128,.062],.03)])];
let GEO=null;
function body(){
  const f=field(PARTS,CUTS),g=finish(grow(f,OPT.lite?.045:.036,[-.62,-.03,-1.06],[1.24,1.75,2.25])),n=g.pos.length/3,p=g.pos,geo=new T.BufferGeometry(),nor=new Float32Array(n*3),si=new Uint16Array(n*4),sw=new Float32Array(n*4),fur=new Float32Array(n),col=new Float32Array(n*3),comb=new Float32Array(n*3);
  const ID={};BONE.forEach((b,i)=>ID[b]=i);const c=new T.Color(),base=new T.Color('#8a898f'),dark=new T.Color('#62616a'),pale=new T.Color('#a4a2a6'),ear=new T.Color('#7a6668'),deep=new T.Color('#403d43');
  // slow noise for tufts and cloudy patches
  const h=(i,j,k)=>{const s=Math.sin(i*127.1+j*311.7+k*74.7)*43758.5453;return s-Math.floor(s);},nz=(x,y,z)=>{const i=Math.floor(x),j=Math.floor(y),k=Math.floor(z),u=x-i,v=y-j,w=z-k,a=u*u*(3-2*u),b=v*v*(3-2*v),d=w*w*(3-2*w),L=lerp;return L(L(L(h(i,j,k),h(i+1,j,k),a),L(h(i,j+1,k),h(i+1,j+1,k),a),b),L(L(h(i,j,k+1),h(i+1,j,k+1),a),L(h(i,j+1,k+1),h(i+1,j+1,k+1),a),b),d);};
  for(let i=0;i<n;i++){const x=p[i*3],y=p[i*3+1],z=p[i*3+2],e=.007,ax=Math.abs(x);let a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),d=f(x,y,z+e)-f(x,y,z-e);const l=Math.hypot(a,b,d)||1;a/=l;b/=l;d/=l;nor[i*3]=a;nor[i*3+1]=b;nor[i*3+2]=d;
    const w={};for(let k=0;k<PARTS.length;k++){const q=PARTS[k],o=MID[k];if((x-o[0])**2+(y-o[1])**2+(z-o[2])**2>o[3])continue;const v=Math.exp(-Math.max(0,dist(q,x,y,z))/.045);w[q[0]]=Math.max(w[q[0]]||0,v);}
    // the chin moves with the jaw
    const j=sm(.732,.702,y)*sm(-.74,-.8,z)*sm(.13,.08,ax);if(j>0&&w.head){w.jaw=w.head*j;w.head*=1-j;}
    const top=Object.entries(w).sort((u,v)=>v[1]-u[1]).slice(0,4),sum=top.reduce((s,t)=>s+t[1],0),part=top[0][0];top.forEach((t,k)=>{si[i*4+k]=ID[t[0]];sw[i*4+k]=t[1]/sum;});
    const isEar=part.startsWith('ear'),tail=part[0]==='t',head=part==='head'||part==='jaw'||isEar,eye=Math.hypot(ax-EX,y-EY,(z-EZ)*.8),nose=Math.hypot(x*1.1,(y-.777)*1.25,z+.93),inEar=isEar&&d<-.25&&z<-.585;
    // coat length: short on face, ears and feet, long on cheeks, chest and tail
    let q=1;q*=lerp(.16,1,sm(R+.004,R+.075,eye));q*=lerp(.05,1,sm(.028,.11,nose));if(head&&z<-.72)q*=lerp(.42,1,sm(-.9,-.72,z));if(isEar)q*=inEar?.5:.34;if(y<.14)q*=.42;if(tail)q*=1.25;if(head&&ax>.22&&y<.85)q*=1.3;if(!head&&!tail&&z<-.3&&y<.7&&y>.3)q*=1.25;
    const m=nz(x*9+4,y*9,z*9),m2=nz(x*24,y*24+7,z*24);fur[i]=q*(.82+.36*m2);
    // which way the hair lies: away from the nose on the head, backwards and down on the body
    let cx,cy,cz;if(head){cx=x*2.2;cy=(y-.79)*1.5+(y<.8?-.25:0);cz=(z+.95)*.9;}else if(tail){cx=0;cy=y<1.3?.5:.3;cz=y<1?.7:-.1;}else{cx=x*.35;cy=-.55;cz=y<.35?.15:.75;}
    const o=cx*a+cy*b+cz*d;cx-=o*a;cy-=o*b;cz-=o*d;const cl=Math.hypot(cx,cy,cz)||1,cw=Math.min(1,cl*2)/cl;comb[i*3]=cx*cw;comb[i*3+1]=cy*cw;comb[i*3+2]=cz*cw;
    c.copy(base).lerp(dark,.55*sm(.5,.95,y+z*.04)*(tail?0:1));c.lerp(pale,.35*sm(-.2,-.8,b)*(y<.6?1:0)); // darker along the back, lighter below
    if(head){const line=Math.exp(-((ax-.03-.05*(y-.9))**2)/.00022)+.8*Math.exp(-((ax-.105-.12*(y-.9))**2)/.0003);c.lerp(deep,.34*Math.min(1,line)*sm(.9,.98,y)*sm(-.5,-.66,z)); // faint stripes on the forehead, left over from kittenhood
      c.lerp(deep,.5*sm(.05,.0,Math.abs(nose-.05))*(y>.76?1:.4));c.lerp(deep,.4*sm(R+.026,R+.002,eye));c.lerp(pale,.3*sm(.8,.72,y)*sm(-.7,-.82,z));if(ax>.045&&ax<.15&&y>.715&&y<.775&&z<-.84)c.lerp(deep,.16);}
    if(isEar){c.lerp(dark,.55);if(inEar)c.copy(ear).multiplyScalar(.75+.5*sm(1.08,1.24,y));}if(tail)c.lerp(dark,.35);if(y<.13)c.lerp(dark,.3);
    c.multiplyScalar(.86+.3*m);col[i*3]=c.r;col[i*3+1]=c.g;col[i*3+2]=c.b;}
  for(let i=1;i<n*3;i+=3)if(p[i]<.012)p[i]=.012+(p[i]-.012)*.12;
  for(const[k,a,z]of[['position',new Float32Array(p),3],['normal',nor,3],['color',col,3],['furLen',fur,1],['skinIndex',si,4],['skinWeight',sw,4],['comb',comb,3]])geo.setAttribute(k,new T.BufferAttribute(a,z));geo.setIndex(g.idx);return geo;}
const BONE=[];
// a wet, deep eye: the iris lies behind the cornea, its fibres run out from a big pupil, and the window is mirrored in it
const eyeMat=()=>new T.ShaderMaterial({uniforms:{uP:{value:new T.Vector2(.5,.62)},uLid:{value:0},uLight:{value:1},uSide:{value:1}},vertexShader:`varying vec3 p,v,w,n;void main(){p=normalize(position);vec4 q=modelMatrix*vec4(position,1.);vec3 e=cameraPosition-q.xyz;w=normalize(e);n=normalize(mat3(modelMatrix)*position);v=normalize(transpose(mat3(modelMatrix))*e);gl_Position=projectionMatrix*viewMatrix*q;}`,
  fragmentShader:`varying vec3 p,v,w,n;uniform vec2 uP;uniform float uLid,uLight,uSide;float h(float x){return fract(sin(x*91.7)*4375.5);}
void main(){vec3 P=normalize(p),E=normalize(v),N=normalize(n),W=normalize(w);vec3 r=refract(-E,P,.74);float t=(-.70-P.z)/min(r.z*-1.,-.12)*-1.;vec2 q=P.xy+r.xy*clamp((P.z+.70)/max(-r.z,.2)*-1.,-.0,.42)*.55;
float d=length(q),a=atan(q.y,q.x);float f=mix(h(floor(a*26.)),h(floor(a*26.)+1.),smoothstep(0.,1.,fract(a*26.)));float f2=mix(h(floor(a*61.)+9.),h(floor(a*61.)+10.),fract(a*61.));
vec3 c=mix(vec3(.96,.66,.13),vec3(.62,.33,.035),smoothstep(.42,.80,d));c=mix(c,vec3(1.,.83,.34),smoothstep(.62,.40,d)*.65);c*=.72+.42*f*smoothstep(.95,.35,d)+.16*f2;
c*=1.-.9*max(smoothstep(.74,.86,d),smoothstep(.86,.95,length(P.xy))); // dark ring round the iris
float pu=length(q/uP);c=mix(vec3(.004,.004,.006),c,smoothstep(.93,1.07,pu));c*=.30+.70*smoothstep(1.,.30,P.y+uLid*.25); // shade under the upper lid
c*=uLight;vec3 R=reflect(-W,N);vec2 g=vec2(R.x*.9+.42,R.y-.62);float win=smoothstep(.17,.11,abs(g.x))*smoothstep(.21,.14,abs(g.y));win*=1.-.75*smoothstep(.028,.012,abs(g.x+.01))-.55*smoothstep(.028,.012,abs(g.y));
float s=pow(max(dot(R,normalize(vec3(.55,.25,.6))),0.),60.);c+=vec3(.93,.96,1.)*(max(win,0.)*.9+s*.45)+vec3(.10,.12,.16)*pow(1.-max(dot(N,W),0.),3.);
gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`});
export function makeReal({bones,list,group}){
  if(!BONE.length)BONE.push(...list.map(b=>b.name),'jaw');
  const jaw=new T.Bone();jaw.name='jaw';jaw.position.set(0,.79-HP[1],-.68-HP[2]);bones.head.add(jaw);
  const saved=list.map(b=>[b.position.clone(),b.quaternion.clone(),b.scale.clone()]),keep=[group.position.clone(),group.quaternion.clone(),group.scale.clone()],home=group.parent;
  // bind in the pose she was modelled in, whatever she is doing at the moment
  if(home)home.remove(group);group.position.set(0,0,0);group.quaternion.identity();group.scale.set(1,1,1);list.forEach(b=>{b.position.copy(b.userData.rest);b.quaternion.identity();b.scale.set(1,1,1);});group.updateMatrixWorld(true);
  const sk=new T.Skeleton([...list,jaw]);sk.calculateInverses();
  list.forEach((b,i)=>{b.position.copy(saved[i][0]);b.quaternion.copy(saved[i][1]);b.scale.copy(saved[i][2]);});group.position.copy(keep[0]);group.quaternion.copy(keep[1]);group.scale.copy(keep[2]);if(home)home.add(group);
  // her own light: the same lamps as everybody, but the blue of the night kept out of her grey
  const fr={...actor,uAmb:{value:new T.Color()},uRim:{value:new T.Color()}},M=o=>lit({frame:fr,...o});
  const geo=GEO??=body(),LAY=OPT.lite?[0,.22,.42,.62,.8,.96]:[0,.09,.18,.27,.36,.45,.54,.63,.72,.81,.9,.98],own=[],layers=LAY.map(k=>{const m=new T.SkinnedMesh(geo,M({FUR:1,REAL:1,vc:1,k,rim:.05+.2*k,amb:1.6}));m.bind(sk,new T.Matrix4());m.frustumCulled=false;m.userData.dim=k>0&&k!==.45&&k!==.98;group.add(m);own.push(m);return m;}); // dim: not in the mirror on the floor, which is too soft to show it
  const put=(par,o,x,y,z)=>{const q=par===jaw?[0,.79,-.68]:HP;o.position.set(x-q[0],y-q[1],z-q[2]);par.add(o);own.push(o);return o;},head=bones.head;
  // ---- eyes and lids. The lids wear the same short fur as the face around them
  const eyes=[],lids=[],lows=[],rimM=M({color:'#1d1819',gloss:.5,rim:.05,amb:1.2});
  const lidGeo=(()=>{const g=new T.SphereGeometry(R+.0075,cut(30),cut(16),0,Math.PI*2,0,Math.PI/2),n=g.attributes.position.count,c=new T.Color('#8a888e').multiplyScalar(1.05),col=new Float32Array(n*3),fl=new Float32Array(n),cb=new Float32Array(n*3);for(let i=0;i<n;i++){const y=g.attributes.position.getY(i)/R,k=.5+.5*sm(.0,.3,y);col.set([c.r*k,c.g*k,c.b*k],i*3);fl[i]=.05+.2*sm(.05,.4,y);cb.set([0,.6,.2],i*3);}g.setAttribute('color',new T.BufferAttribute(col,3));g.setAttribute('furLen',new T.BufferAttribute(fl,1));g.setAttribute('comb',new T.BufferAttribute(cb,3));return g;})();
  const lidMs=(OPT.lite?[0,.5]:[0,.3,.6,.9]).map(k=>M({FUR:1,REAL:1,vc:1,k,rim:.1+.2*k,amb:1.5}));
  for(const s of[-1,1]){const eye=put(head,new T.Group(),s*EX,EY,EZ);eye.rotation.y=-s*.16;const ball=new T.Mesh(new T.SphereGeometry(R,cut(36),cut(26)),eyeMat());ball.material.uniforms.uSide.value=s;eye.add(ball);eyes.push(ball);
    const rim=new T.Mesh(new T.TorusGeometry(R*.93,.0062,8,cut(40)),rimM);rim.position.z=-R*.42;eye.add(rim);
    const up=new T.Group(),lo=new T.Group();for(const m of lidMs){up.add(new T.Mesh(lidGeo,m));const q=new T.Mesh(lidGeo,m);q.rotation.x=Math.PI;lo.add(q);}const edge=()=>{const e=new T.Mesh(new T.TorusGeometry(R+.0065,.0042,6,cut(36)),rimM);e.rotation.x=Math.PI/2;return e;};up.add(edge());lo.add(edge());eye.add(up,lo);lids.push(up);lows.push(lo);}
  // ---- nose leather with nostrils, and the line below it that makes her look so cross
  {const g=new T.SphereGeometry(.025,cut(20),cut(14)),p=g.attributes.position;for(let i=0;i<p.count;i++){const y=p.getY(i)/.025;p.setXYZ(i,p.getX(i)*(1+.42*y)*1.02,p.getY(i)*.74,p.getZ(i)*.72);}g.computeVertexNormals();const z=skin(0,.782);put(head,new T.Mesh(g,M({color:'#48414a',gloss:.5,rim:.1,amb:1.3})),0,.782,z+.001);
    const hole=M({color:'#0d090a',rim:0,amb:.6});for(const s of[-1,1]){const h=put(head,new T.Mesh(new T.SphereGeometry(.0064,10,8),hole),s*.0132,.778,z-.0158);h.scale.set(1.25,.78,.5);h.rotation.z=s*.5;}}
  {const L=M({color:'#241c1e',rim:.03,amb:1.1}),tube=(pts,r)=>put(head,new T.Mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(([x,y])=>V(x,y-HP[1],skin(x,y)-.003-HP[2]))),18,r,6),L),0,HP[1],HP[2]);
    tube([[0,.768],[0,.753],[0,.741]],.003);for(const s of[-1,1])tube([[0,.742],[s*.016,.735],[s*.034,.72],[s*.048,.704],[s*.055,.692]],.003);}
  // ---- whiskers: thin, bent by their own weight, a dozen on each side and three above each eye
  {const gs=[],hair=(a,d,len,sag,r=.0013)=>{const pts=[];for(let i=0;i<=8;i++){const t=i/8;pts.push(V(a[0]+d[0]*len*t,a[1]+d[1]*len*t-sag*t*t,a[2]+d[2]*len*t));}const g=new T.TubeGeometry(new T.CatmullRomCurve3(pts),9,1,4),p=g.attributes.position,c=new T.Vector3(),q=new T.Vector3(),cv=new T.CatmullRomCurve3(pts);for(let i=0;i<=9;i++){cv.getPointAt(i/9,c);const w=r*(1-.85*i/9);for(let j=0;j<=4;j++){const k=i*5+j;q.fromBufferAttribute(p,k).sub(c).multiplyScalar(w).add(c);p.setXYZ(k,q.x-HP[0],q.y-HP[1],q.z-HP[2]);}}gs.push(g);};
    for(const s of[-1,1]){for(let row=0;row<3;row++)for(let i=row===1?0:1;i<4;i++){const x=s*(.062+i*.02),y=.757-row*.0165+i*.002,z=skin(x,y);hair([x,y,z],[s*(.86+.03*i),.2-row*.17+.04*i,-.2+.17*i],.25+.05*((i*7+row*3)%4)*.6+.04*i,.045+.02*row);}for(let i=0;i<3;i++){const x=s*(EX-.03+i*.03),y=EY+R+.035;hair([x,y,skin(x,y)],[s*(.2+.24*i),.85,-.42],.1+.02*i,.02,.0009);}}
    const w=new T.Mesh(mergeGeometries(gs),new T.MeshBasicMaterial({color:'#c9c6c6',transparent:true,opacity:.8}));put(head,w,...HP);}
  // ---- mouth: hidden while it is shut
  const maw=put(head,new T.Group(),0,.705,skin(0,.705)+.018),tongue=new T.Mesh(new T.SphereGeometry(.036,cut(18),cut(12)),M({color:'#d9788a',gloss:.35,rim:.1,amb:1.5}));{maw.add(new T.Mesh(new T.SphereGeometry(.062,cut(24),cut(18)),M({color:'#54131f',gloss:.25,rim:.02,amb:1.1})));tongue.scale.set(.82,.36,.95);tongue.position.set(0,-.036,-.026);maw.add(tongue);const tooth=M({color:'#fffaf0',gloss:.6,rim:.15,amb:2});for(const[x,y,k]of[[-.03,.03,1],[.03,.03,1],[-.023,-.04,-.62],[.023,-.04,-.62]]){const f=new T.Mesh(new T.ConeGeometry(.0085,.042*Math.abs(k),8),tooth);f.position.set(x,y-.008*k,-.045);if(k>0)f.rotation.x=Math.PI;maw.add(f);}for(let i=-2;i<3;i++){const f=new T.Mesh(new T.ConeGeometry(.0036,.009,6),tooth);f.rotation.x=Math.PI;f.position.set(i*.0085,.041,-.048);maw.add(f);}maw.visible=false;}
  // ---- soles: grey leather, as blue cats have it
  {const sole=M({color:'#5d5654',rim:.1,amb:1.4}),bean=M({color:'#6a5560',gloss:.3,rim:.12,amb:1.6}),pos={fl2:[-.17,.23,-.27],fr2:[.17,.23,-.27],hl2:[-.2,.23,.52],hr2:[.2,.23,.52]};
    for(const[n,x,z]of[['fl2',-.17,-.315],['fr2',.17,-.315],['hl2',-.2,.445],['hr2',.2,.445]]){const p=pos[n],o=new T.Group();o.position.set(x-p[0],.034-p[1],z-p[2]);bones[n].add(o);own.push(o);const m=new T.Mesh(new T.SphereGeometry(.118,cut(24),cut(16)),sole);m.scale.set(1.0,.34,1.12);o.add(m);
      const bs=[[0,.03,.047,.98],[-.026,.05,.022,1],[.026,.05,.022,1],[-.064,-.042,.024,1],[-.023,-.076,.025,1],[.023,-.076,.025,1],[.064,-.042,.024,1]].map(([a,b,q,w])=>new T.SphereGeometry(q,12,8).scale(1.12*w,.5,1.12).translate(a,-.036,b));o.add(new T.Mesh(mergeGeometries(bs),bean));}}
  const g1=new T.Color(),st={c:0,p:.5};
  layers[0].layers.enable(LIVE); // the bare body throws the shadow
  return{own,feel:feeler(geo,sk),show(on,n){for(const o of own)if(o!==maw)o.visible=on;if(!on)maw.visible=false;else layers.forEach((m,i)=>m.visible=!n||i===0||i===LAY.length-1||Math.floor(i*n/LAY.length)!==Math.floor((i-1)*n/LAY.length));},
    // ambient and rim light without their colour, brighter where the scene is
    tone(f){for(const[k,w]of[['uAmb',.8],['uRim',.72]]){const s=f[k].value,l=s.r*.2126+s.g*.7152+s.b*.0722,d=fr[k].value;d.setRGB(lerp(s.r,l*1.05,w),lerp(s.g,l,w),lerp(s.b,l*.97,w));}},
    face({closed,cross,wide,open,time}){const p=wide?.76:cross?.32:.6;st.p+=(p-st.p)*.12;eyes.forEach((e,i)=>{const u=e.material.uniforms;u.uP.value.set(st.p*.92,Math.min(.74,st.p*.92+.2));u.uLid.value=closed;e.rotation.set(.03*Math.sin(time*.9),.05*Math.sin(time*.63),0);});
      const o=1-closed;lids.forEach((l,i)=>{const s=i?1:-1;l.rotation.set(lerp(-1.2,wide?.95:cross?.12:.62,o),0,s*(cross?.42:.1));});lows.forEach((l,i)=>l.rotation.set(lerp(-1.2,-(wide?1.05:.92),o),0,(i?1:-1)*-.06));
      jaw.rotation.x=-open*.62;maw.visible=open>.03;maw.scale.set(.9+.2*open,.25+.95*open+.03*Math.sin(time*40)*open,1);maw.position.y=.712-.03*open-HP[1];}};
}
