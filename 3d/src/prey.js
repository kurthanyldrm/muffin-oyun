// What Muffin hunts when nobody plays with her: a moth that came in to the lamp, and a crumpled page of the newspaper.
// Both only know how to get away. What to do about that is up to her: see hunt() in home.js.
import * as T from 'three';
import {part,prop} from './world.js';
// how near to the eye of the player things and Muffin come: up to here the floor is in every picture of the room
export const FRONT=.6;
const rnd=(a,b)=>a+Math.random()*(b-a),clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
// flits about, is drawn to the lamp, settles for a while; leaves when something comes near, the sooner the faster it comes
export function makeMoth(dress,lamp){
  const g=new T.Group(),wing=s=>{const w=new T.Group(),sh=new T.Shape();sh.moveTo(0,.02);sh.quadraticCurveTo(s*.1,.13,s*.17,.08);sh.quadraticCurveTo(s*.16,-.02,s*.07,-.06);sh.quadraticCurveTo(s*.03,-.07,0,-.03);const p=dress(prop({fabric:[part(new T.ShapeGeometry(sh,5),'#cbb68c',[0,0,0],[-Math.PI/2,0,0]),part(new T.ShapeGeometry(sh,5),'#b39d74',[0,-.002,0],[Math.PI/2,0,0],[1,-1,1]),part(new T.SphereGeometry(.018,6,4),'#6b5238',[s*.1,.004,-.05],[0,0,0],[1,.2,1])]}));w.add(p);g.add(w);return w;},L=wing(-1),R=wing(1);
  g.add(dress(prop({fabric:[part(new T.SphereGeometry(.028,8,6),'#8c7250',[0,0,0],[0,0,0],[.8,.8,2.4])]})));g.scale.setScalar(1.15);g.visible=false;
  const p=new T.Vector3(),v=new T.Vector3(),aim=new T.Vector3();let mode='away',t=0,k=0;
  const roam=()=>{Math.random()<.35?aim.copy(lamp).add({x:rnd(.1,.6),y:rnd(-.5,.2),z:rnd(-.5,.5)}):aim.set(rnd(-2.6,2.6),rnd(.7,2.6),rnd(-6.2,-.6));};
  return{g,p,v,r:.3,kind:'moth',get on(){return g.visible;},get still(){return mode==='rest';},get high(){return p.y>1.25;},
    come(){g.visible=true;p.set(lamp.x+.4,lamp.y+.3,lamp.z);v.set(0,0,0);mode='fly';t=rnd(1.5,3);roam();},go(){g.visible=false;mode='away';},
    flee(from){mode='flee';t=rnd(.7,1.2);const a=Math.atan2(p.x-from.x,p.z-from.z)+rnd(-.9,.9);v.set(Math.sin(a)*3.4,rnd(1.6,2.6),Math.cos(a)*3.4);aim.set(clamp(p.x+Math.sin(a)*2.6,-2.8,2.8),rnd(1.5,2.6),clamp(p.z+Math.cos(a)*2.6,-6.4,-.4));},
    hold(q){mode='held';p.copy(q);v.set(0,0,0);},
    // free: (x,z) => room there. cat: where she is and how fast
    step(dt,time,cat,free){if(!g.visible)return;t-=dt;k+=dt;
      if(mode==='rest'){const d=Math.hypot(p.x-cat.x,p.z-cat.z)+Math.max(0,cat.y-p.y)*.3;if(cat.v>.05&&d<.36+cat.v*.36||t<0)this.flee(cat);}
      else if(mode!=='held'){if(t<0){if(mode==='land'){mode='rest';t=rnd(3,7);v.set(0,0,0);p.y=.05;}else if(mode==='flee'||Math.random()<.45){mode='fly';t=rnd(1.2,3);roam();}else{let i=0;do aim.set(rnd(-2.1,1.6),.05,rnd(-5.4,-.8));while(i++<20&&(!free(aim.x,aim.z)||Math.hypot(aim.x-cat.x,aim.z-cat.z)<1.1));mode='land';t=clamp(p.distanceTo(aim)/1.7,.6,3);}}
        if(mode==='land'){const q=dt/Math.max(dt,t+dt);v.copy(aim).sub(p).multiplyScalar(q/dt);p.addScaledVector(v,dt);p.x+=Math.sin(k*9)*.012;p.y=Math.max(.05,p.y+Math.sin(k*13)*.01);}
        else{const d=aim.clone().sub(p),l=d.length()||1;if(l<.4)roam();v.addScaledVector(d,dt*(mode==='flee'?5:3.4)/l);v.x+=Math.sin(k*7.3+1)*dt*7;v.y+=Math.sin(k*11.1)*dt*9;v.z+=Math.cos(k*8.7)*dt*7;v.multiplyScalar(1-dt*1.5);const m=mode==='flee'?3.6:2;if(v.length()>m)v.setLength(m);p.addScaledVector(v,dt);p.set(clamp(p.x,-3.3,3.3),clamp(p.y,.1,4.6),clamp(p.z,-8,FRONT));}}
      const beat=mode==='rest'?.95+.25*Math.sin(k*3):mode==='held'?1.1+.2*Math.sin(k*31):.7*Math.sin(k*38);L.rotation.z=-beat;R.rotation.z=beat;g.position.copy(p);if(Math.hypot(v.x,v.z)>.1)g.rotation.y=Math.atan2(-v.x,-v.z);}};}
// a ball of paper: light, so it goes far when hit and stops soon
export function makePaper(dress){const geo=new T.IcosahedronGeometry(.09,2),q=geo.attributes.position,h=(x,y,z)=>{const s=Math.sin(x*127.1+y*311.7+z*74.7)*43758.5;return s-Math.floor(s);};for(let i=0;i<q.count;i++){const f=.76+.42*h(Math.round(q.getX(i)*170),Math.round(q.getY(i)*170),Math.round(q.getZ(i)*170));q.setXYZ(i,q.getX(i)*f,q.getY(i)*f,q.getZ(i)*f);}geo.computeVertexNormals();
  const g=dress(prop({prop:[part(geo,'#dcd3bd')]})),p=g.position,v=new T.Vector3();p.set(.35,.075,-2.5);
  return{g,p,v,r:.08,kind:'paper',on:true,high:false,get still(){return Math.hypot(v.x,v.z)<.25&&p.y<.2;},flee(){},
    hit(a,f){f*=.8;v.set(-Math.sin(a)*f,rnd(1,2.2),-Math.cos(a)*f);},hold(b){p.set(b.x,.075,b.z);v.set(0,0,0);},
    step(dt,nav){v.y-=9*dt;p.addScaledVector(v,dt);if(p.y<.075){p.y=.075;v.y=v.y<-.8?-v.y*.42:0;const f=1-Math.min(1,dt*2.6);v.x*=f;v.z*=f;}
      const G=nav.gap(p.x,p.z,1);if(G<.5){const e=.1,gx=nav.gap(p.x+e,p.z,1)-nav.gap(p.x-e,p.z,1),gz=nav.gap(p.x,p.z+e,1)-nav.gap(p.x,p.z-e,1),l=Math.hypot(gx,gz);if(l>.01){const nx=gx/l,nz=gz/l,w=v.x*nx+v.z*nz;if(G<.13){p.x+=nx*(.13-G);p.z+=nz*(.13-G);if(w<0){v.x-=1.6*w*nx;v.z-=1.6*w*nz;}}else{v.x+=nx*dt*2.4;v.z+=nz*dt*2.4;}}}if(p.z>FRONT){p.z=FRONT;v.z=-Math.abs(v.z)*.6;}
      g.rotation.x+=v.z*dt/.09;g.rotation.z-=v.x*dt/.09;}};}

// a feather on a string, on a stick, in somebody's hand. It swings after the hand and drops when the hand is still
export function makeFeather(dress){const g=new T.Group(),bits=[];for(let i=0;i<5;i++){const sh=new T.Shape();sh.moveTo(0,0);sh.quadraticCurveTo(.07,.16,.02,.42);sh.quadraticCurveTo(0,.46,-.02,.42);sh.quadraticCurveTo(-.07,.16,0,0);bits.push(part(new T.ShapeGeometry(sh,6),['#b5362a','#f2b83a','#2a535a','#e6d8b4','#b5362a'][i],[0,0,0],[2.6,0,(i-2)*.42]),part(new T.ShapeGeometry(sh,6),['#8f2f24','#c9922e','#1f4047','#cbbd98','#8f2f24'][i],[0,0,0],[2.6-Math.PI,Math.PI,-(i-2)*.42]));}
  const f=dress(prop({fabric:[...bits,part(new T.SphereGeometry(.05,8,6),'#6b5238')]}));f.traverse(m=>{if(m.isMesh){m.material=m.material.clone();m.material.side=T.DoubleSide;}});f.scale.setScalar(.66);g.add(f);
  const rod=dress(prop({prop:[part(new T.CylinderGeometry(.018,.034,1,7).translate(0,.5,0),'#a97a48')]}));g.add(rod);const line=new T.Line(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(new Float32Array(9),3)),new T.LineBasicMaterial({color:'#d9ccaa'}));line.frustumCulled=false;g.add(line);g.visible=false;
  const p=f.position,v=new T.Vector3(),aim=new T.Vector3(0,.4,-3.4),tip=new T.Vector3(0,2,-3),butt=new T.Vector3(),UP=new T.Vector3(0,1,0),d=new T.Vector3();let on=false,idle=9,held=0;p.set(0,.5,-3.4);
  return{g,p,v,r:.2,kind:'moth2',get on(){return on&&g.visible;},get high(){return p.y>1.25;},get still(){return v.length()<.35;},flee(){},go(){},hit(){},hold(b){held=.7;p.set(b.x,.07,b.z);v.set(0,0,0);},
    show(s){if(g.visible!==s){g.visible=s;on=false;idle=9;}},
    point(x,z,lift){aim.set(clamp(x,-2.7,2.7),.22+lift*.8,clamp(z,-6.2,-.2));on=true;idle=0;},
    step(dt,time){if(!g.visible)return;idle+=dt;held-=dt;tip.lerp(d.set(aim.x*.92,Math.max(1.7,aim.y+1.35),aim.z+.35),1-Math.exp(-9*dt));if(idle>.5)aim.y+=(.14-aim.y)*Math.min(1,dt*2.4);
      if(held<=0){d.copy(aim).sub(p);v.addScaledVector(d,dt*46);v.multiplyScalar(Math.exp(-6.5*dt));v.x+=Math.sin(time*7)*dt*1.2;v.y+=Math.sin(time*9+1)*dt*1.6;p.addScaledVector(v,dt);p.y=Math.max(.08,p.y);}
      f.rotation.set(clamp(-v.z*.25,-1,1),time*1.2+v.x*.4,clamp(v.x*.25,-1,1));butt.set(tip.x+2.3,1.15,tip.z+2.3);d.copy(tip).sub(butt);rod.position.copy(butt);rod.scale.set(1,d.length(),1);rod.quaternion.setFromUnitVectors(UP,d.normalize());
      const a=line.geometry.attributes.position;a.setXYZ(0,tip.x,tip.y,tip.z);a.setXYZ(1,(tip.x+p.x)/2+v.x*-.05,(tip.y+p.y)/2-.12,(tip.z+p.z)/2);a.setXYZ(2,p.x,p.y,p.z);a.needsUpdate=true;}};}
