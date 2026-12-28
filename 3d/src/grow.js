// Growing smooth bodies from a distance field: parts are ellipsoids and capsules that melt into each other.
// part: [bone, 'e', centre, radii] or [bone, 'c', a, b, ra, rb]; optional .k how softly it melts, .thin how much thinner in z
export function dist(p,x,y,z){
  if(p[1]==='e'){const c=p[2],r=p[3],a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=Math.sqrt(a*a+b*b+d*d),e=a/r[0],f=b/r[1],g=d/r[2],k1=Math.sqrt(e*e+f*f+g*g);return k1<1e-6?-Math.min(r[0],r[1],r[2]):k0*(k0-1)/k1;}
  const a=p[2],b=p[3],ra=p[4],rb=p[5],bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],h=Math.max(0,Math.min(1,((x-a[0])*bx+(y-a[1])*by+(z-a[2])*bz)/(bx*bx+by*by+bz*bz))),u=x-a[0]-bx*h,v=y-a[1]-by*h,w=(z-a[2]-bz*h)*(p.thin||1);
  return Math.sqrt(u*u+v*v+w*w)-(ra+(rb-ra)*h);
}
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25;};
// cuts are taken away again, for eye sockets and the inside of ears
export function field(parts,cuts=[]){
  // a ball around every part, to leave out what is too far away to matter
  const N=parts.map(p=>{const e=p[1]==='e',a=p[2],b=e?a:p[3],k=p.k||.1;return{p,k,x:(a[0]+b[0])/2,y:(a[1]+b[1])/2,z:(a[2]+b[2])/2,r:e?Math.max(...p[3]):Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/2*(p.thin||1)+Math.max(p[4],p[5])};});
  return(x,y,z)=>{let d=9;for(let i=0;i<N.length;i++){const q=N[i],a=x-q.x,b=y-q.y,c=z-q.z,far=d+q.k+q.r+.06;if(far>0&&a*a+b*b+c*c>far*far)continue;d=smin(d,dist(q.p,x,y,z),q.k);}
    for(const c of cuts){const q=-dist(c,x,y,z);if(q>d-c.k)d=-smin(-d,-q,c.k);}return d;};
}
// run a generator to its end
export const finish=g=>{for(;;){const r=g.next();if(r.done)return r.value;}};
export function*grow(f3,cell,min,size){ // naive surface nets; pauses now and then so that it can be done bit by bit
  const n=size.map(v=>Math.ceil(v/cell)),[nx,ny,nz]=n.map(v=>v+1);
  const f=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
  for(let k=0;k<nz;k++,yield)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)f[id(i,j,k)]=f3(min[0]+i*cell,min[1]+j*cell,min[2]+k*cell);
  const vi=new Int32Array(f.length).fill(-1),pos=[],idx=[];
  for(let k=0;k<nz-1;k++,yield)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){
    let c=0,sx=0,sy=0,sz=0;const g=(a,b,d)=>f[id(i+a,j+b,k+d)];
    const e=(a,b,d,a2,b2,d2)=>{const u=g(a,b,d),v=g(a2,b2,d2);if((u<0)!==(v<0)){const q=u/(u-v);sx+=a+(a2-a)*q;sy+=b+(b2-b)*q;sz+=d+(d2-d)*q;c++;}};
    for(let a=0;a<2;a++)for(let b=0;b<2;b++){e(0,a,b,1,a,b);e(a,0,b,a,1,b);e(a,b,0,a,b,1);}
    if(c){vi[id(i,j,k)]=pos.length/3;pos.push(min[0]+(i+sx/c)*cell,min[1]+(j+sy/c)*cell,min[2]+(k+sz/c)*cell);}
  }
  const quad=(a,b,c,d,flip)=>{if(a<0||b<0||c<0||d<0)return;flip?idx.push(a,c,b,a,d,c):idx.push(a,b,c,a,c,d);};
  for(let k=1;k<nz-1;k++,yield)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const s=f[id(i,j,k)]<0;
    if(s!==f[id(i+1,j,k)]<0)quad(vi[id(i,j-1,k-1)],vi[id(i,j,k-1)],vi[id(i,j,k)],vi[id(i,j-1,k)],!s);
    if(s!==f[id(i,j+1,k)]<0)quad(vi[id(i-1,j,k-1)],vi[id(i-1,j,k)],vi[id(i,j,k)],vi[id(i,j,k-1)],!s);
    if(s!==f[id(i,j,k+1)]<0)quad(vi[id(i-1,j-1,k)],vi[id(i,j-1,k)],vi[id(i,j,k)],vi[id(i-1,j,k)],!s);}
  return{pos,idx};
}
