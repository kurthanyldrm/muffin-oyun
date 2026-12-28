// What happens on the other side of the pane: rain that runs down, snow that drifts, fireworks over the bay. One sheet in the window.
// And what is hung up in the room on days that are not like the others.
import * as T from 'three';
import {part,prop,canvasTex} from './world.js';
import {cut} from './light.js';
import {TOP,TABLE_TOP} from './flat.js';
export function makeGlass(w,h){
  const u={t:{value:0},rain:{value:0},snow:{value:0},boom:{value:0},lum:{value:1}};
  const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:u,vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`varying vec2 v;uniform float t,rain,snow,boom,lum;
float H(float n){return fract(sin(n*127.1)*43758.5453);}
void main(){vec3 c=vec3(0.);float a=0.;vec2 p=vec2(v.x*${(w/h).toFixed(3)},v.y);
 if(rain>0.){for(int i=0;i<2;i++){float f=float(i),n=30.+22.*f,x=(p.x+p.y*.09)*n,k=floor(x),s=H(k+f*31.),y=fract(p.y*(1.5+f*.6)+t*(1.5+.8*s)+s*9.);a+=smoothstep(0.,.03,y)*smoothstep(.24-.06*f,.03,y)*step(.5,H(k*1.7+floor(p.y*(1.5+f*.6)+t*(1.5+.8*s)+s*9.)))*smoothstep(.34,.05,abs(fract(x)-.5))*(.5-.16*f);}
   vec2 q=p*vec2(9.,5.);float k=floor(q.x),s=H(k+3.),d=fract(q.y*.5+t*.05*(.4+s)+s*5.);vec2 e=vec2(fract(q.x)-.5-.25*sin(d*9.+s*6.),(d-.5)*1.7);a+=smoothstep(.1,.05,length(e))*.55*step(.35,s);c=vec3(.78,.86,.9)*lum;a*=rain;}
 if(snow>0.){for(int i=0;i<3;i++){float f=float(i),n=5.+3.5*f;vec2 q=p*n;q.y+=t*(.55+.2*f);q.x+=.35*sin(t*.4+floor(q.y)*1.3+f)+f*.37;vec2 k=floor(q);float s=H(k.x*3.1+k.y*17.+f*7.);vec2 o=vec2(H(s*91.)-.5,H(s*37.)-.5)*.6;a+=smoothstep(.13,.06,length(fract(q)-.5-o))*step(.42,s)*(1.-.22*f);}a=min(a,1.)*snow;c=vec3(.96,.97,1.)*max(lum,.6);}
 if(boom>0.){for(int i=0;i<3;i++){float f=float(i),q=t*.42+f*.37,k=floor(q),r=fract(q),s=H(k*7.3+f*13.);vec2 o=vec2(.12+.6*H(s*17.),.62+.3*H(s*41.)),d=p-o;float R=.2*pow(r,.45),l=length(d),an=atan(d.y,d.x),ray=pow(.5+.5*cos(an*14.),9.);float b=exp(-pow((l-R)/(.012+.03*r),2.))*(.35+ray)+exp(-l*l*900.)*(1.-r)*2.;b*=smoothstep(1.,.45,r);vec3 col=s<.34?vec3(1.,.72,.25):s<.67?vec3(.95,.3,.22):vec3(.6,.85,.8);c+=col*b;a=max(a,min(1.,b));}a*=boom;}
 gl_FragColor=vec4(c,a);}`}));
  return{mesh:m,step(t,o){u.t.value=t;u.rain.value=o.wx==='rain'?1:0;u.snow.value=o.wx==='snow'?1:0;u.boom.value=o.boom?1:0;u.lum.value=o.dark>.5?.55:1;m.visible=!!(o.wx||o.boom);}};
}
// lights: a string of coloured bulbs over window and picture; sweets: a bowl on the table; flag: out of the window
export function makeDeco(dress){
  const g=new T.Group(),D={};
  {const B=['#d8402e','#f2b83a','#3f8f6a','#3f78a0','#f3ead6'],wire=[],gl=[],pts=[];for(let k=0;k<4;k++){const x0=-3.9+k*1.95;for(let i=0;i<=8;i++){const u=i/8;pts.push([x0+1.95*u,TOP-.42-.36*4*u*(1-u),-8.72]);}}
    wire.push(part(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p))),cut(90),.012,5),'#24382c'));pts.forEach((p,i)=>{if(i%9===8)return;wire.push(part(new T.CylinderGeometry(.028,.028,.07,7),'#24382c',[p[0],p[1]-.03,p[2]]));gl.push([B[i%5],p]);});
    const o=dress(prop({prop:wire}));D.lights=o;D.bulbs=[0,1,2].map(q=>{const m=prop({glow:gl.filter((_,i)=>i%3===q).map(([c,p])=>part(new T.SphereGeometry(.055,cut(9),cut(7)),c,[p[0],p[1]-.1,p[2]],[0,0,0],[1,1.3,1],1.5))});m.traverse(n=>{if(n.isMesh)n.material=n.material.clone();});o.add(m);return m;});}
  {const C=['#d8402e','#f2b83a','#3f8f6a','#e6dcc6','#8f3a86'.replace('8f3a86','c08a28')],l=[];for(let i=0;i<16;i++){const a=i*2.4,r=.05+.012*(i%7);l.push(part(new T.SphereGeometry(.048,cut(9),cut(7)),C[i%5],[Math.cos(a)*r*1.5,.1+.035*(i%3)+(i>10?.05:0),Math.sin(a)*r*1.5],[0,a,.4],[1.25,.8,.9]));}
    D.sweets=dress(prop({shiny:[part(new T.LatheGeometry([[0,0],[.09,0],[.05,.03],[.2,.09],[.24,.16],[.225,.16],[.18,.1],[0,.05]].map(p=>new T.Vector2(...p)),cut(22)),'#b9c9c6'),...l]}));D.sweets.position.set(.62,TABLE_TOP,-6.9);}
  // the flag, by the measures of the law: crescent and star, one and a half times as long as high
  {const f=()=>canvasTex(384,256,(c,W,G)=>{c.fillStyle='#e30a17';c.fillRect(0,0,W,G);const y=G/2,x=G*.5;c.fillStyle='#fff';c.beginPath();c.arc(x,y,G*.25,0,7);c.fill();c.fillStyle='#e30a17';c.beginPath();c.arc(x+G*.0625,y,G*.2,0,7);c.fill();const sx=x+G*.0625-G*.2+G/3+G*.125,r=G*.125;c.fillStyle='#fff';c.beginPath();for(let i=0;i<5;i++){const a=Math.PI+i*4*Math.PI/5;c.lineTo(sx+Math.cos(a)*r,y+Math.sin(a)*r);}c.fill();});
    let tex=null;const geo=new T.PlaneGeometry(1.05,.7,cut(18),1),p=geo.attributes.position,base=p.array.slice();const mat=new T.MeshBasicMaterial({color:'#d9d5ce'}),q=new T.Mesh(geo,mat);q.position.set(1.95,3.35,-8.925);D.flag=new T.Group();D.flag.add(q);D.wave=t=>{tex??=mat.map=(mat.needsUpdate=true,f());for(let i=0;i<p.count;i++){const x=base[i*3]+.52;p.setXYZ(i,base[i*3],base[i*3+1]+.03*x*Math.sin(x*6-t*3.4),base[i*3+2]);}p.needsUpdate=true;};}
  // paper hats for everybody who is there
  D.hat=dress(prop({fabric:[part(new T.ConeGeometry(.17,.42,cut(18)),'#c08a28',[0,.85,.02],[.06,0,.12]),part(new T.TorusGeometry(.15,.02,6,cut(18)),'#b5362a',[.02,.66,.03],[Math.PI/2+.06,.12,0]),part(new T.SphereGeometry(.05,8,6),'#f3ead6',[-.03,1.07,.01])]}));
  for(const k of['lights','sweets','flag']){D[k].visible=false;g.add(D[k]);}
  const W=new Map();return{g,kind:'',show(k){this.kind=k;for(const q of['lights','sweets','flag'])D[q].visible=q===k;D.hats=k==='lights';for(const m of W.values())m.visible=D.hats;},step(t,people){if(!this.kind)return;if(D.lights.visible)D.bulbs.forEach((b,i)=>b.children[0].material.color.setScalar(.25+.95*Math.max(0,Math.sin(t*2.1+i*2.09))));if(D.flag.visible)D.wave(t);if(D.hats)for(const m of people)if(!W.has(m)){const h=W.size?D.hat.clone():D.hat;W.set(m,h);m.head.add(h);}}};
}
