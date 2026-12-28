// Finding a way through the living room. Muffin is long, so she is three discs in a row and not a point:
// a place is only good together with the direction she faces. Pure arithmetic, no drawing.
const TAU=Math.PI*2,C=.1,wrap=a=>a-TAU*Math.round(a/TAU);
export const BODY=[[.62,.4],[0,.45],[-.45,.38]]; // how far ahead of her middle, radius
// places around a point, the nearest first
const AROUND=(()=>{const l=[];for(let i=-45;i<=45;i++)for(let j=-45;j<=45;j++)l.push([i*.2,j*.2,Math.hypot(i,j)*.2]);return l.sort((a,b)=>a[2]-b[2]);})();
export class Nav{
  constructor(x0,x1,z0,z1,q=1){Object.assign(this,{x0,x1,z0,z1,body:BODY.map(b=>b.map(v=>v*q)),q,w:Math.round((x1-x0)/C),h:Math.round((z1-z0)/C),things:{},discs:[]});this.d=new Float32Array(this.w*this.h).fill(99);}
  // a thing's footprint, from the triangles of its model between shin and shoulder height
  add(name,tris,lo=.12,hi=1){const s=this.things[name]??=new Uint8Array(this.w*this.h),dot=(x,z)=>{const i=Math.floor((x-this.x0)/C),j=Math.floor((z-this.z0)/C);if(i>=0&&j>=0&&i<this.w&&j<this.h)s[j*this.w+i]=1;};
    for(let q=0;q<tris.length;q+=9){const a=tris.subarray(q,q+3),b=tris.subarray(q+3,q+6),c=tris.subarray(q+6,q+9);if(Math.max(a[1],b[1],c[1])<lo||Math.min(a[1],b[1],c[1])>hi)continue;
      const L=(p,r)=>Math.hypot(p[0]-r[0],p[1]-r[1],p[2]-r[2]),n=Math.max(1,Math.ceil(Math.max(L(a,b),L(b,c),L(a,c))/.07));for(let i=0;i<=n;i++)for(let j=0;j<=n-i;j++){const u=i/n,v=j/n,t=1-u-v,y=a[1]*t+b[1]*u+c[1]*v;if(y>=lo&&y<=hi)dot(a[0]*t+b[0]*u+c[0]*v,a[2]*t+b[2]*u+c[2]*v);}}}
  // which things stand in the room now
  use(names){const key=names.join();if(key===this.key)return;this.key=key;const{w,h,d}=this,I=1e6,f=new Float64Array(w*h).fill(I);for(const n of names){const s=this.things[n];if(s)for(let i=0;i<s.length;i++)if(s[i])f[i]=0;}
    const pass=(n,at,step)=>{const v=new Int32Array(n),z=new Float64Array(n+1),g=new Float64Array(n);let k=0;for(let i=0;i<n;i++)g[i]=f[at+i*step];z[0]=-1e9;z[1]=1e9;for(let q=1;q<n;q++){let s;while((s=((g[q]+q*q)-(g[v[k]]+v[k]*v[k]))/(2*q-2*v[k]))<=z[k])k--;v[++k]=q;z[k]=s;z[k+1]=1e9;}k=0;for(let q=0;q<n;q++){while(z[k+1]<q)k++;f[at+q*step]=(q-v[k])**2+g[v[k]];}};
    for(let i=0;i<w;i++)pass(h,i,w);for(let j=0;j<h;j++)pass(w,j*w,1);for(let i=0;i<d.length;i++)d[i]=Math.sqrt(f[i])*C-.05;}
  // free space around a point: furniture, walls, and round things that may move (discs: x, z, radius)
  gap(x,z,skip){const i=Math.min(this.w-1,Math.max(0,Math.floor((x-this.x0)/C))),j=Math.min(this.h-1,Math.max(0,Math.floor((z-this.z0)/C)));let g=Math.min(this.d[j*this.w+i],x-this.x0,this.x1-x,z-this.z0,this.z1-z);if(!skip)for(const q of this.discs)g=Math.min(g,Math.hypot(x-q[0],z-q[1])-q[2]);return g;}
  // how deep the body is in something, 0 when it is clear
  hit(x,z,h,more=0){let s=0;const a=-Math.sin(h),b=-Math.cos(h);for(const[o,r]of this.body){const g=r+more-this.gap(x+a*o,z+b*o);if(g>0)s+=g;}return s;}
  // which way round to turn on the spot: 1, -1, or 0 when neither is free
  sweep(x,z,h0,h1){const a=wrap(h1-h0),way=d=>{const t=d>0?(a<0?a+TAU:a):(a>0?a-TAU:a),n=Math.max(1,Math.ceil(Math.abs(t)/.25));let s=0;for(let i=1;i<=n;i++)s=Math.max(s,this.hit(x,z,h0+t*i/n));return s;},s=a>=0?1:-1;if(Math.abs(a)<.1)return s;const p=way(s);if(p<.03)return s;const q=way(-s);return q<.03?-s:p<=q+.05?(p<.12?s:0):q<.12?-s:0;}
  line(x0,z0,x1,z1,back){const L=Math.hypot(x1-x0,z1-z0),h=Math.atan2(x0-x1,z0-z1)+(back?Math.PI:0),n=Math.max(1,Math.ceil(L/.1));for(let i=0;i<=n;i++)if(this.hit(x0+(x1-x0)*i/n,z0+(z1-z0)*i/n,h)>.02)return false;return true;}
  // nearest good place to a wish; h: direction to face there (number, or a function of the place), none: any
  near(x,z,h,more=.03){let best=null,bs=1e9;const f=(a,b)=>typeof h==='function'?h(a,b):h,test=(a,b)=>{const D=Math.hypot(a-x,b-z);if(D>=bs)return;let s=9;if(h===undefined)for(let k=0;k<8;k++)s=Math.min(s,this.hit(a,b,k*TAU/8,more));else s=this.hit(a,b,f(a,b),more);s=D+s*25;if(s<bs){bs=s;best={x:a,z:b,h:f(a,b)};}};
    for(const[a,b,D]of AROUND){if(D>=bs)break;const u=x+a,v=z+b;if(!D||u>this.x0+.5&&u<this.x1-.5&&v>this.z0+.5&&v<this.z1-.5)test(u,v);}return best;}
  // nearest place with room to turn right round, or to roll over
  roomy(x,z,r=1.12*this.q){let best={x,z},bs=1e9;const test=(a,b)=>{const s=Math.hypot(a-x,b-z)+Math.max(0,r-this.gap(a,b))*25;if(s<bs){bs=s;best={x:a,z:b};}};for(const[a,b,D]of AROUND){if(D>=bs)break;const u=x+a,v=z+b;if(!D||u>this.x0+.5&&u<this.x1-.5&&v>this.z0+.5&&v<this.z1-.5)test(u,v);}return best;}
  // way from one place and direction to another: a list of points. Squeezing through something is possible but very dear,
  // so she always gets out of a tight spot and never chooses one. A generator: it hands back control now and then, so that
  // thinking about it is spread over a few frames
  *path(x0,z0,h0,x1,z1,h1){
    if(Math.hypot(x1-x0,z1-z0)<.12)return[[x1,z1]];
    {const h=Math.atan2(x0-x1,z0-z1);if(this.line(x0,z0,x1,z1)&&this.sweep(x0,z0,h0,h)&&(h1===undefined||this.sweep(x1,z1,h,h1)))return[[x1,z1]];}
    const S=.2,w=Math.round((this.x1-this.x0)/S),n=Math.round((this.z1-this.z0)/S),X=i=>this.x0+(i+.5)*S,Z=j=>this.z0+(j+.5)*S,I=(x,m,k)=>Math.min(k-1,Math.max(0,Math.floor((x-m)/S))),K=h=>((Math.round(h/TAU*8)%8)+8)%8;
    const N=w*n*8,cost=new Float32Array(N).fill(1e9),from=new Int32Array(N).fill(-1),hit=new Float32Array(N).fill(-1),at=s=>{if(hit[s]<0){const k=s%8,c=(s-k)/8,i=c%w,j=(c-i)/w;hit[s]=this.hit(X(i),Z(j),k*TAU/8)*60+this.hit(X(i),Z(j),k*TAU/8,.14)*1.2;}return hit[s];};
    const gi=I(x1,this.x0,w),gj=I(z1,this.z0,n),gk=h1===undefined?-1:K(h1),start=(I(z0,this.z0,n)*w+I(x0,this.x0,w))*8+K(h0),est=s=>{const c=s>>3,i=c%w,j=(c-i)/w;return Math.hypot(i-gi,j-gj)*S;};
    const heap=[],push=(s,f)=>{let i=heap.length;heap.push([f,s]);while(i){const p=(i-1)>>1;if(heap[p][0]<=heap[i][0])break;[heap[p],heap[i]]=[heap[i],heap[p]];i=p;}},pop=()=>{const t=heap[0],l=heap.pop();if(heap.length){heap[0]=l;let i=0;for(;;){let m=i;for(const c of[2*i+1,2*i+2])if(c<heap.length&&heap[c][0]<heap[m][0])m=c;if(m===i)break;[heap[m],heap[i]]=[heap[i],heap[m]];i=m;}}return t;};
    cost[start]=0;push(start,est(start));let end=-1,work=0;while(heap.length){if(++work%220===0)yield;const[f,s]=pop(),k=s%8,c=(s-k)/8,i=c%w,j=(c-i)/w;if(f>cost[s]+est(s)+1e-4)continue;if(i===gi&&j===gj&&(gk<0||k===gk)){end=s;break;}
      const go=(t,l)=>{const q=cost[s]+l*(1+at(t));if(q<cost[t]-1e-5){cost[t]=q;from[t]=s;push(t,q+est(t));}};go(c*8+(k+1)%8,.3);go(c*8+(k+7)%8,.3);
      const a=k*TAU/8,di=-Math.round(Math.sin(a)),dj=-Math.round(Math.cos(a)),u=i+di,v=j+dj;if(u>=0&&v>=0&&u<w&&v<n)go((v*w+u)*8+k,S*Math.hypot(di,dj));const p=i-di,q=j-dj;if(p>=0&&q>=0&&p<w&&q<n)go((q*w+p)*8+k,S*3*Math.hypot(di,dj));} // backing out is slow, but it beats turning round in a narrow place
    if(end<0)return[[x1,z1]];const raw=[];for(let s=end;s>=0;s=from[s]){const k=s%8,c=s>>3,i=c%w,j=(c-i)/w,p=from[s],b=p>>3;if(p>=0&&b===c)continue;const a=k*TAU/8,back=p>=0&&(i-b%w)*-Math.sin(a)+(j-(b-b%w)/w)*-Math.cos(a)<0;raw.push([X(i),Z(j),back]);}raw.reverse();raw[0]=[x0,z0];if(raw.length>1)raw[raw.length-1]=[x1,z1,raw[raw.length-1][2]];else raw.push([x1,z1]);
    // pull the string tight, but only where the whole cat fits
    const out=[];let i=0,h=h0;while(i<raw.length-1){let e=i+1;const R=!!raw[e][2];while(e<raw.length-1&&!!raw[e+1][2]===R)e++;let j=e;const dir=(a,b)=>Math.atan2(a[0]-b[0],a[1]-b[1])+(R?Math.PI:0);for(;j>i+1;j--){const a=raw[i],b=raw[j],t=dir(a,b);if(this.line(a[0],a[1],b[0],b[1],R)&&this.sweep(a[0],a[1],h,t)&&(j<raw.length-1||h1===undefined||this.sweep(b[0],b[1],t,h1)))break;}
      h=dir(raw[i],raw[j]);out.push([raw[j][0],raw[j][1],R]);i=j;}
    return out;}
}
