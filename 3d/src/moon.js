// Moonlight through the living-room window: a pale patch on the floor, the beam it comes along, dust turning in it.
// And the parquet as a mirror. All of it only in the room, where nobody has to dodge anything.
import * as T from 'three';
import {cut} from './light.js';
export const SEEN=5; // layer of the things that the parquet mirrors
const DIR=[-.26,-.66],X0=1.1,WX=1.6,Y0=2.25,WY=2.55,Z0=-8.9; // the way of the light for every metre into the room; the panes
const PANE=`float pane(vec2 u,float e){vec2 a=smoothstep(vec2(0.),vec2(e,e*.7),u)*smoothstep(vec2(0.),vec2(e,e*.7),1.-u);return a.x*a.y*smoothstep(.0,e*.8,abs(u.x-.5)-.025);}`;
export function makeMoon(){
  const g=new T.Group(),time={value:0},tint={value:new T.Vector3(.24,.33,.36)},wet={v:1},mat=(vs,fs,o={})=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:time,k:{value:1},tint},vertexShader:vs,fragmentShader:fs,...o});
  // the patch
  {const p=[],u=[],ix=[],N=8;for(let j=0;j<=N;j++)for(const x of[0,1]){const v=j/N,d=(Y0+WY*v)/-DIR[1];p.push(X0+WX*x+DIR[0]*d,.034,Z0+d);u.push(x,v);if(j<N&&!x){const a=j*2;ix.push(a,a+1,a+3,a,a+3,a+2);}}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(ix);
    const m=new T.Mesh(q,mat('varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`varying vec2 u;uniform float k;uniform vec3 tint;${PANE}void main(){gl_FragColor=vec4(tint*.34*pane(u,.16+.16*u.y)*(1.-.5*u.y)*k,1.);}`));m.renderOrder=2;g.add(m);}
  // the beam: the window again and again, a little further along each time and a little softer
  {const p=[],u=[],ix=[],N=cut(12);for(let i=0;i<N;i++){const d=.25+6.2*i/N;for(const[x,y]of[[0,0],[1,0],[1,1],[0,1]]){p.push(X0+WX*x+DIR[0]*d,Y0+WY*y+DIR[1]*d,Z0+d);u.push(x,y,d/6.4);}const a=i*4;ix.push(a,a+1,a+2,a,a+2,a+3);}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('q',new T.Float32BufferAttribute(u,3));q.setIndex(ix);
    const m=new T.Mesh(q,mat('attribute vec3 q;varying vec3 u,w;void main(){u=q;w=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',`varying vec3 u,w;uniform float t,k;uniform vec3 tint;${PANE}
void main(){if(w.y<.03)discard;float s=.75+.25*sin(w.x*2.3+w.y*1.7+t*.23)*sin(w.y*2.9-w.z*.8-t*.17);gl_FragColor=vec4(tint*.03*pane(u.xy,.22+.26*u.z)*(1.-.75*u.z)*s*smoothstep(0.,.5,w.y)*k,1.);}`));m.renderOrder=4;m.frustumCulled=false;g.add(m);}
  // dust
  {const N=34,p=[];for(let i=0;i<N;i++)p.push(Math.random(),Math.random(),Math.random());const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));
    const m=new T.Points(q,mat(`uniform float t;varying float a;void main(){vec3 s=position;float d=.8+5.4*fract(s.z+t*.012*(.5+s.x));vec3 w=vec3(${X0.toFixed(2)}+${WX.toFixed(2)}*fract(s.x+.06*sin(t*.31+s.y*40.))+${DIR[0].toFixed(2)}*d,${Y0.toFixed(2)}+${WY.toFixed(2)}*fract(s.y+.05*sin(t*.23+s.x*30.))+${DIR[1].toFixed(2)}*d,${Z0.toFixed(2)}+d);a=step(.1,w.y)*(.25+.75*pow(.5+.5*sin(t*(.6+s.x)+s.y*50.),3.))*smoothstep(0.,.15,s.z)*smoothstep(0.,1.2,d-.8)*smoothstep(0.,1.2,6.2-d);vec4 e=viewMatrix*vec4(w,1.);gl_PointSize=(8.+10.*s.y)/-e.z*2.;gl_Position=projectionMatrix*e;}`,
      'varying float a;uniform float k;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(.3,.34,.32)*a*smoothstep(.5,.1,r)*k,1.);}'));m.frustumCulled=false;m.renderOrder=4;g.add(m);}
  return{g,step(now,k=1){time.value=now;for(const m of g.children)m.material.uniforms.k.value=k*wet.v;},
    // colour of the light outside; when it rains there is little of it
    tint(c,w){const q=new T.Color(c).convertLinearToSRGB();tint.value.set(q.r,q.g,q.b);wet.v=w?.35:1;}};
}
// ---- the parquet as a mirror: the room once more, seen from below the floor, small and without the floor itself
export function makeMirror(R){
  const rt=new T.WebGLRenderTarget(16,16,{depthBuffer:true,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter});
  // drawn with the very same shaders as the picture itself, colours and all, so nothing has to be prepared a second time for it
  rt.isXRRenderTarget=true;rt.texture.colorSpace=T.SRGBColorSpace;rt.texture.internalFormat='RGBA8';
  const c=new T.PerspectiveCamera(),look=new T.Vector3(),m=new T.Matrix4(),half=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);c.layers.set(SEEN);
  return{rt,m,draw(scene,cam,w,h){w=Math.max(16,w|0);h=Math.max(16,h|0);if(rt.width!==w||rt.height!==h)rt.setSize(w,h);
    cam.updateMatrixWorld();look.set(0,0,-1).transformDirection(cam.matrixWorld).add(cam.position);c.position.copy(cam.position);c.position.y*=-1;look.y*=-1;c.up.set(0,1,0).transformDirection(cam.matrixWorld);c.up.y*=-1;c.up.negate();c.up.multiplyScalar(-1);
    c.lookAt(look);c.updateMatrixWorld();c.projectionMatrix.copy(cam.projectionMatrix);c.projectionMatrixInverse.copy(cam.projectionMatrixInverse);
    m.copy(half).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
    const was=R.getRenderTarget(),auto=R.autoClear;R.autoClear=true;R.setRenderTarget(rt);R.render(scene,c);R.setRenderTarget(was);R.autoClear=auto;}};
}
