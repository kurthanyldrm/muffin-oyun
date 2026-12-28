// What Muffin hunts when nobody plays with her: a moth that came in to the lamp, and a crumpled page of the newspaper.
// Both only know how to get away. What to do about that is up to her: see hunt() in home.js.
import * as T from 'three';
import {part,prop} from './world.js';
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// flits about, is drawn to the lamp, settles for a while; leaves when something comes near, the sooner the faster it comes
export function makeMoth(dress,lamp){
  const g=new T.Group(),wing=s=>{const w=new T.Group(),sh=new T.Shape();sh.moveTo(0,.02);sh.quadraticCurveTo(s*.1,.13,s*.17,.08);sh.quadraticCurveTo(s*.16,-.02,s*.07,-.06);sh.quadraticCurveTo(s*.03,-.07,0,-.03);const p=dress(prop({fabric:[part(new T.ShapeGeometry(sh,5),'#cbb68c',[0,0,0],[-Math.PI/2,0,0]),part(new T.ShapeGeometry(sh,5),'#b39d74',[0,-.002,0],[Math.PI/2,0,0],[1,-1,1]),part(new T.SphereGeometry(.018,6,4),'#6b5238',[s*.1,.004,-.05],[0,0,0],[1,.2,1])]}));w.add(p);g.add(w);return w;},L=wing(-1),R=wing(1);
  g.add(dress(prop({fabric:[part(new T.SphereGeometry(.028,8,6),'#8c7250',[0,0,0],[0,0,0],[.8,.8,2.4])]})));g.scale.setScalar(1.7);g.visible=false;
  const p=new T.Vector3(),v=new T.Vector3(),aim=new T.Vector3();let mode='away',t=0,k=0;
  const roam=()=>{Math.random()<.35?aim.copy(lamp).add({x:rnd(.1,.6),y:rnd(-.5,.2),z:rnd(-.5,.5)}):aim.set(rnd(-2.6,2.6),rnd(.7,2.6),rnd(-6.2,-1.8));};
  return{g,p,v,r:.3,kind:'moth',get on(){return g.visible;},get still(){return mode==='rest';},get high(){return p.y>1.5;},
    come(){g.visible=true;p.set(lamp.x+.4,lamp.y+.3,lamp.z);v.set(0,0,0);mode='fly';t=rnd(1.5,3);roam();},go(){g.visible=false;mode='away';},
    flee(from){mode='flee';t=rnd(.7,1.2);const a=Math.atan2(p.x-from.x,p.z-from.z)+rnd(-.9,.9);v.set(Math.sin(a)*3.4,rnd(1.6,2.6),Math.cos(a)*3.4);aim.set(clamp(p.x+Math.sin(a)*2.6,-2.8,2.8),rnd(1.5,2.6),clamp(p.z+Math.cos(a)*2.6,-6.4,-1.7));},
    hold(q){mode='held';p.copy(q);v.set(0,0,0);},
    // free: (x,z) => room there. cat: where she is and how fast
    step(dt,time,cat,free){if(!g.visible)return;t-=dt;k+=dt;
      if(mode==='rest'){const d=Math.hypot(p.x-cat.x,p.z-cat.z)+Math.max(0,cat.y-p.y)*.3;if(cat.v>.05&&d<.55+cat.v*.42||t<0)this.flee(cat);}
      else if(mode!=='held'){if(t<0){if(mode==='land'){mode='rest';t=rnd(3,7);v.set(0,0,0);p.y=.05;}else if(mode==='flee'||Math.random()<.45){mode='fly';t=rnd(1.2,3);roam();}else{let i=0;do aim.set(rnd(-2.1,1.6),.05,rnd(-5.4,-2));while(i++<20&&(!free(aim.x,aim.z)||Math.hypot(aim.x-cat.x,aim.z-cat.z)<1.5));mode='land';t=clamp(p.distanceTo(aim)/1.7,.6,3);}}
        if(mode==='land'){const q=dt/Math.max(dt,t+dt);v.copy(aim).sub(p).multiplyScalar(q/dt);p.addScaledVector(v,dt);p.x+=Math.sin(k*9)*.012;p.y=Math.max(.05,p.y+Math.sin(k*13)*.01);}
        else{const d=aim.clone().sub(p),l=d.length()||1;if(l<.4)roam();v.addScaledVector(d,dt*(mode==='flee'?5:3.4)/l);v.x+=Math.sin(k*7.3+1)*dt*7;v.y+=Math.sin(k*11.1)*dt*9;v.z+=Math.cos(k*8.7)*dt*7;v.multiplyScalar(1-dt*1.5);const m=mode==='flee'?3.6:2;if(v.length()>m)v.setLength(m);p.addScaledVector(v,dt);p.set(clamp(p.x,-3.3,3.3),clamp(p.y,.1,4.6),clamp(p.z,-8,-1.2));}}
      const beat=mode==='rest'?.95+.25*Math.sin(k*3):mode==='held'?1.1+.2*Math.sin(k*31):.7*Math.sin(k*38);L.rotation.z=-beat;R.rotation.z=beat;g.position.copy(p);if(Math.hypot(v.x,v.z)>.1)g.rotation.y=Math.atan2(-v.x,-v.z);}};}
// a ball of paper: light, so it goes far when hit and stops soon
export function makePaper(dress){const geo=new T.IcosahedronGeometry(.17,2),q=geo.attributes.position,h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5;return s-Math.floor(s);};for(let i=0;i<q.count;i++){const f=.76+.42*h(Math.round(q.getX(i)*90),Math.round(q.getY(i)*90),Math.round(q.getZ(i)*90));q.setXYZ(i,q.getX(i)*f,q.getY(i)*f,q.getZ(i)*f);}geo.computeVertexNormals();
  const g=dress(prop({prop:[part(geo,'#dcd3bd')]})),p=g.position,v=new T.Vector3();p.set(-.6,.14,-2.3);
  return{g,p,v,r:.15,kind:'paper',on:true,high:false,get still(){return Math.hypot(v.x,v.z)<.25&&p.y<.2;},flee(){},
    hit(a,f){v.set(-Math.sin(a)*f,rnd(1.2,2.6),-Math.cos(a)*f);},hold(b){p.set(b.x,.14,b.z);v.set(0,0,0);},
    step(dt,nav){v.y-=9*dt;p.addScaledVector(v,dt);if(p.y<.14){p.y=.14;v.y=v.y<-.8?-v.y*.42:0;const f=1-Math.min(1,dt*2.6);v.x*=f;v.z*=f;}
      const G=nav.gap(p.x,p.z,1);if(G<.8){const e=.1,gx=nav.gap(p.x+e,p.z,1)-nav.gap(p.x-e,p.z,1),gz=nav.gap(p.x,p.z+e,1)-nav.gap(p.x,p.z-e,1),l=Math.hypot(gx,gz);if(l>.01){const nx=gx/l,nz=gz/l,w=v.x*nx+v.z*nz;if(G<.22){p.x+=nx*(.22-G);p.z+=nz*(.22-G);if(w<0){v.x-=1.6*w*nx;v.z-=1.6*w*nz;}}else{v.x+=nx*dt*2.4;v.z+=nz*dt*2.4;}}}if(p.z>-1.3){p.z=-1.3;v.z=-Math.abs(v.z)*.6;}
      g.rotation.x+=v.z*dt/.17;g.rotation.z-=v.x*dt/.17;}};}
