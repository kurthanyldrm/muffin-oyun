// The bar at the foot of the room is a piece of glass, and it is real: what lies behind it is taken from the finished picture, bent at
// the rim the way a thick rounded edge bends it, a little frosted in the middle and lit from above. A style sheet cannot do this on an
// iPhone (it only blurs). The page says where the pieces are (corners in points of the screen), the letters on them stay page.
import * as T from 'three';
const N=4,PAD=30;
const cut=k=>String(globalThis.GLASS||'').includes(k); // tests/apple.py leaves out one part after the other
const VERT='void main(){gl_Position=vec4(position.xy,0.,1.);}',FRAG=`precision highp float;
uniform sampler2D uT;uniform vec2 uO,uS;uniform vec4 uB[${N}],uC[${N}];uniform vec3 uR[${N}],uP;uniform float uK,uL;
float box(vec2 p,vec2 b,float r){vec2 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,q.y),0.)-r;}
vec2 out2(vec2 p,vec2 b,float r){vec2 w=abs(p)-b+r,s=vec2(p.x<0.?-1.:1.,p.y<0.?-1.:1.);return w.x>0.&&w.y>0.?s*normalize(w):w.x>w.y?vec2(s.x,0.):vec2(0.,s.y);}
vec3 at(vec2 f,float l){return textureLod(uT,(f-uO)/uS,l).rgb;}
void main(){vec2 f=gl_FragCoord.xy;vec3 c=vec3(0.);float a=0.,shade=0.;
  for(int i=0;i<${N};i++){vec2 b=uB[i].zw;if(b.x<=0.)continue;float r=uR[i].x;vec2 p=f-uB[i].xy;float d=box(p,b,r);
    float s=max(box(p+vec2(0.,5.*uK),b,r),0.)/(11.*uK);shade=max(shade,.34*exp(-s*s*2.2));
    if(d>uK)continue;
    float rim=min(b.y*.7,20.*uK),t=clamp(1.+d/rim,0.,1.),bend=1.-sqrt(max(0.,1.-t*t));vec2 g=out2(p,b,r),off=-g*bend*rim*1.7;
    float l=max(0.,uL+mix(uR[i].y,uR[i].y*.35,t)),w=exp2(l)*.75;
    vec3 q=at(f+off,l)*.28+(at(f+off+vec2(w,w*.4),l)+at(f+off+vec2(-w,-w*.4),l)+at(f+off+vec2(-w*.4,w),l)+at(f+off+vec2(w*.4,-w),l))*.18;
    q.r=mix(q.r,at(f+off*.84,l).r,t*.7);q.b=mix(q.b,at(f+off*1.16,l).b,t*.7); /* a rim splits the light */
    q=max(vec3(0.),mix(vec3(dot(q,vec3(.3,.59,.11))),q,1.45));
    q=mix(q,uC[i].rgb,uC[i].a);
    q+=vec3(1.,.97,.92)*(.05*smoothstep(-1.,1.,p.y/b.y)+.09*t*t*t);
    float line=smoothstep(1.5*uK,0.,abs(d+.8*uK)),k=dot(g,normalize(vec2(-.5,.86))),lit=.20+.80*(k>0.?k*k:.6*k*k);
    q=mix(q,vec3(1.,.99,.96),line*lit);q+=vec3(1.,.98,.94)*smoothstep(7.*uK,0.,-d)*.16*k*k; /* light runs along the edge */
    if(uP.z>.001){float h=length(f-uP.xy)/(46.*uK);q+=vec3(1.,.96,.9)*uP.z*.30*exp(-h*h);}
    float in1=smoothstep(.7*uK,-.7*uK,d);c=mix(c,q,in1);a=max(a,in1);}
  float o=a+shade*(1.-a);if(o<.004)discard;gl_FragColor=vec4(c*a/o,o);}`;
export class Lens{
  constructor(R){this.R=R;this.gl=R.getContext();this.ok=true;this.tex=null;this.v=new T.Vector2();this.n=0;this.day=0;this.want=false;this.look=0;this.wait=null;this.touch=0;this.held=0;
    const v4=()=>Array.from({length:N},()=>new T.Vector4()),v3=()=>Array.from({length:N},()=>new T.Vector3());
    this.u={uT:{value:null},uO:{value:new T.Vector2()},uS:{value:new T.Vector2()},uB:{value:v4()},uC:{value:v4()},uR:{value:v3()},uP:{value:new T.Vector3()},uK:{value:1},uL:{value:0}};
    this.scene=new T.Scene();this.cam=new T.Camera();const m=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({uniforms:this.u,vertexShader:VERT,fragmentShader:FRAG,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));m.frustumCulled=false;this.scene.add(m);this.scene.matrixWorldAutoUpdate=false;}
  // [{x,y,w,h,r,frost,tint:[r,g,b,a],day:[r,g,b,a]}] in points of the screen, from the top left. By day the pane is light and the letters
  // are dark, on a dark floor or at night the other way round: it looks itself how bright it is behind it (onday tells the page)
  set(list){this.list=list&&list.length?list.slice(0,N):null;this.key='';}
  tone(){const L=this.list;if(!L)return;for(let i=0;i<L.length;i++){const a=L[i].tint,b=L[i].day||a,k=this.day;this.u.uC.value[i].set(...a.map((v,j)=>v+(b[j]-v)*k));}}
  // one line of the picture is read back without waiting for it, every second or so
  peek(){if(cut('nopeek'))return;const gl=this.gl,[x,y,w,h]=this.box;if(this.wait){const s=gl.clientWaitSync(this.wait,0,0);if(s===gl.TIMEOUT_EXPIRED)return;gl.deleteSync(this.wait);this.wait=null;if(s===gl.WAIT_FAILED)return;const b=this.bytes;gl.bindBuffer(gl.PIXEL_PACK_BUFFER,this.pbo);gl.getBufferSubData(gl.PIXEL_PACK_BUFFER,0,b);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);
      let n=0,t=0;for(let i=0;i+2<b.length;i+=44){t+=b[i]*.3+b[i+1]*.59+b[i+2]*.11;n++;}t/=n*255;const was=this.want;this.want=was?t>.62:t>.67;this.seen=t;if(this.want!==was||!this.told)this.onday?.(this.want);this.told=(this.told||0)+1;this.look=this.told<4?6:45;return;}
    if(this.look-->0)return;const size=w*4;this.pbo??=gl.createBuffer();gl.bindBuffer(gl.PIXEL_PACK_BUFFER,this.pbo);if(this.bytes?.length!==size){this.bytes=new Uint8Array(size);gl.bufferData(gl.PIXEL_PACK_BUFFER,size,gl.STREAM_READ);}gl.readPixels(x,y+(h>>1),w,1,gl.RGBA,gl.UNSIGNED_BYTE,0);gl.bindBuffer(gl.PIXEL_PACK_BUFFER,null);this.wait=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();}
  press(x,y,on){this.held=on?1:0;if(on){this.px=x;this.py=y;}}
  place(k,H){const L=this.list,x0=Math.max(0,Math.floor((Math.min(...L.map(q=>q.x))-PAD)*k)),x1=Math.ceil((Math.max(...L.map(q=>q.x+q.w))+PAD)*k),top=Math.floor((Math.min(...L.map(q=>q.y))-PAD)*k),low=Math.ceil((Math.max(...L.map(q=>q.y+q.h))+PAD)*k),buf=this.R.getDrawingBufferSize(this.v),y0=Math.max(0,H-low),w=Math.min(buf.x,x1)-x0,h=Math.min(buf.y,H-Math.max(0,top))-y0;
    this.box=[x0,y0,w,h];this.u.uO.value.set(x0,y0);this.u.uS.value.set(w,h);this.u.uK.value=k;this.u.uL.value=Math.log2(k)-1;
    for(let i=0;i<N;i++){const q=L[i];if(!q){this.u.uB.value[i].set(0,0,0,0);continue;}this.u.uB.value[i].set((q.x+q.w/2)*k,H-(q.y+q.h/2)*k,q.w/2*k,q.h/2*k);this.u.uR.value[i].set(Math.min(q.r,q.w/2,q.h/2)*k,q.frost??2.3,0);}this.tone();
    if(!this.tex||this.tex.image.width!==w||this.tex.image.height!==h){this.tex?.dispose();const t=this.tex=new T.FramebufferTexture(w,h);if(!this.gl.getContextAttributes().alpha){t.format=T.RGBFormat;t.internalFormat='RGB8';} /* the picture has no alpha, and a copy may not invent one */t.minFilter=cut('nomip')?T.LinearFilter:T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;this.u.uT.value=t;this.fresh=true;}}
  // moving: the camera is on its way. Then what lies behind is taken with every picture; standing still, every fourth one is enough
  draw(dt,moving){if(!this.list||!this.ok||this.off||this.gl.isContextLost())return;const R=this.R,gl=this.gl,k=R.getPixelRatio(),H=R.getDrawingBufferSize(this.v).y,key=k+'|'+H+'|'+this.v.x;if(key!==this.key){this.key=key;this.place(k,H);this.n=0;}
    const[x,y,w,h]=this.box;if(w<8||h<8)return;
    if(moving&&this.n>0)this.n=0;if(this.n--<=0){this.n=3;
      if(this.fresh)for(let i=0;i<9&&gl.getError();i++); /* what went wrong before is not the fault of the glass */
      if(!cut('nocopy'))R.copyFramebufferToTexture(this.tex,this.v.set(x,y));
      if(this.fresh){this.fresh=false;const e=gl.getError();if(e||!cut('nosame')&&!this.same(x+(w>>1),y+(h>>1),w>>1,h>>1)){this.why=e||'copy';this.fail();return;}}
      if(!cut('nomip')&&!cut('nocopy')){R.state.bindTexture(gl.TEXTURE_2D,R.properties.get(this.tex).__webglTexture);gl.generateMipmap(gl.TEXTURE_2D);R.state.unbindTexture();}this.peek();}
    if(Math.abs((this.want?1:0)-this.day)>.004){this.day+=((this.want?1:0)-this.day)*(1-Math.exp(-dt*6));this.tone();}
    this.touch+=((this.held?1:0)-this.touch)*(1-Math.exp(-dt*(this.held?22:7)));this.u.uP.value.set((this.px||0)*k,H-(this.py||0)*k,this.touch);
    const auto=R.autoClear;R.autoClear=false;R.setScissorTest(true);R.setScissor(x/k,y/k,w/k,h/k);R.render(this.scene,this.cam);R.setScissorTest(false);R.autoClear=auto;}
  // once, right after the first copy: is it really the picture? A phone that copies nonsense without a word gets the plain panes
  same(x,y,u,v){const gl=this.gl,a=new Uint8Array(4),b=new Uint8Array(4),was=gl.getParameter(gl.FRAMEBUFFER_BINDING);gl.readPixels(x,y,1,1,gl.RGBA,gl.UNSIGNED_BYTE,a);const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,this.R.properties.get(this.tex).__webglTexture,0);
    const whole=gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;if(whole)gl.readPixels(u,v,1,1,gl.RGBA,gl.UNSIGNED_BYTE,b);gl.bindFramebuffer(gl.FRAMEBUFFER,was);gl.deleteFramebuffer(f);gl.getError();return!whole||Math.abs(a[0]-b[0])+Math.abs(a[1]-b[1])+Math.abs(a[2]-b[2])<60;}
  fail(){this.ok=false;this.tex?.dispose();this.tex=null;this.onfail?.();}
}
