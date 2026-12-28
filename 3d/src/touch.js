// Where Muffin's coat is, whatever pose he is in: a hand that strokes him lies on real points of his skin, so it can neither
// sink into him nor hang in the air. A track is a line along the body, and a point on it is asked for by how far along (u: 0 to 1)
// and how far to the side (x: -1 to 1).
import * as T from 'three';
// from z, to z, half the width, up or down, all in the pose he was modelled in
const TRACK={crown:[-.68,-.4,.1,1],spine:[-.06,.47,.13,1],belly:[-.16,.3,.1,-1]},N=10;
export function feeler(geo,sk){
  const P=geo.attributes.position,Q=geo.attributes.normal,I=geo.attributes.skinIndex,W=geo.attributes.skinWeight,cache={},p=new T.Vector3(),n=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),m=new T.Matrix4();
  // the outermost point of the skin over (x, z)
  const line=(k,side)=>{const[z0,z1,w,up]=TRACK[k],x=side*w,l=[];for(let i=0;i<=N;i++){const z=z0+(z1-z0)*i/N;let best=0,bc=1e9;for(let v=0;v<P.count;v++){if(Q.getY(v)*up<.3)continue;const dx=P.getX(v)-x,dz=P.getZ(v)-z,c=dx*dx+dz*dz-.004*up*P.getY(v);if(c<bc){bc=c;best=v;}}l.push(best);}return l;};
  const bone=(v,out,nor)=>{out.set(0,0,0);nor.set(0,0,0);for(let j=0;j<4;j++){const w=W.getComponent(v,j);if(!w)continue;const i=I.getComponent(v,j);m.multiplyMatrices(sk.bones[i].matrixWorld,sk.boneInverses[i]);out.addScaledVector(p.fromBufferAttribute(P,v).applyMatrix4(m),w);nor.addScaledVector(n.fromBufferAttribute(Q,v).transformDirection(m),w);}};
  // out: the point on the skin, nor: straight out of it. The bones have to be where they belong already
  return(k,x,u,out,nor)=>{out.set(0,0,0);nor.set(0,0,0);const f=Math.min(1,Math.max(0,u))*N,i=Math.min(N-1,Math.floor(f)),r=f-i,s=x<0?-1:1,o=Math.abs(x);
    for(const[side,ws]of[[0,1-o],[s,o]]){if(ws<.01)continue;const l=cache[k+side]??=line(k,side);for(const[j,wj]of[[i,1-r],[i+1,r]]){if(wj*ws<.001)continue;bone(l[j],a,b);out.addScaledVector(a,wj*ws);nor.addScaledVector(b,wj*ws);}}nor.normalize();return out;};
}
