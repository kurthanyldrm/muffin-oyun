// A box with rounded edges, the same shape as three's own but built without its costly texture coordinates, which nothing here uses.
import {BoxGeometry,BufferGeometry,BufferAttribute} from 'three';
const unit={};
export class RoundedBoxGeometry extends BufferGeometry{constructor(w=1,h=1,d=1,seg=2,r=.1){super();const n=seg*2+1,src=unit[n]??=new BoxGeometry(1,1,1,n,n,n).toNonIndexed().attributes.position.array,m=src.length,p=new Float32Array(m),q=new Float32Array(m),half=.5/n;r=Math.min(w/2,h/2,d/2,r);const bx=w/2-r,by=h/2-r,bz=d/2-r;
  for(let i=0;i<m;i+=3){const x=src[i],y=src[i+1],z=src[i+2],sx=Math.sign(x),sy=Math.sign(y),sz=Math.sign(z);let a=x-sx*half,b=y-sy*half,c=z-sz*half;const l=1/Math.sqrt(a*a+b*b+c*c);a*=l;b*=l;c*=l;p[i]=bx*sx+a*r;p[i+1]=by*sy+b*r;p[i+2]=bz*sz+c*r;q[i]=a;q[i+1]=b;q[i+2]=c;}
  this.setAttribute('position',new BufferAttribute(p,3));this.setAttribute('normal',new BufferAttribute(q,3));this.setAttribute('uv',new BufferAttribute(new Float32Array(m/3*2),2));}}
