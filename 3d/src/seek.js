// Hide and seek. She thinks nobody can see her when she cannot see anybody, so there is always a bit left over: the tips of the
// ears, the tail, two eyes in the dark. The body stands in the wall or in a piece of furniture, which nobody can tell.
import * as T from 'three';
import {part,prop} from './world.js';
import {cut} from './light.js';
import {TV,COUCH} from './flat.js';
const PI=Math.PI,pick=a=>a[Math.random()*a.length|0];
export function makeSeek({Q,g,dress,C,set,AT,rel,has}){
  // two eyes in the dark, and somebody under the throw
  const eyes=new T.Group();for(const s of[-1,1]){const m=new T.Mesh(new T.CircleGeometry(.055,18),new T.MeshBasicMaterial({color:new T.Color('#f2b23a').multiplyScalar(1.15)})),p=new T.Mesh(new T.PlaneGeometry(.026,.085),new T.MeshBasicMaterial({color:'#17130f'}));p.position.z=.004;m.add(p);m.position.x=s*.092;eyes.add(m);}eyes.visible=false;eyes.scale.setScalar(Q*1.1);g.add(eyes);
  const lump=(()=>{const q=new T.SphereGeometry(1,cut(34),cut(20),0,PI*2,0,PI*.56),p=q.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),a=Math.atan2(x,z),k=1+(1-Math.max(0,y))*(.07*Math.sin(a*9)+.05*Math.sin(a*5+1));p.setXYZ(i,x*.6*k,Math.max(-.02,y*.86+.05*Math.sin(x*7+z*5)*y),z*.92*k);}q.computeVertexNormals();return dress(prop({fabric:[part(q,'#91877f')]}));})();lump.position.set(...COUCH);lump.visible=false;g.add(lump);
  // place: where she is (x, y, z, direction), how she holds still, what is touched to find her, how easy it is to see, where a hint sends you
  const L={
    box:{at:()=>[AT.carton[0],-.12*Q,AT.carton[1],AT.carton[2]+PI+.5],pose:['loaf',{eyes:.1}],tap:[[0,.4,0]],easy:2,say:['Kutunun dibinden hışırtı geldi.','Karton kutu niye mırlıyor?']},
    tv:{at:()=>[TV[0]+.15,.95,-8.93,PI/2],pose:['sit',{}],tap:[[-.6,1.2,.3],[.1,.9,.3],[.8,.8,.3]],easy:1,say:['Televizyonun orada bir şey kıpırdadı.','Kanalda kedi mi var?']},
    curtain:{at:()=>[.0,0,-9.12,.12],pose:['stand',{}],tap:[[0,.35,.5],[0,.75,.6]],easy:1,say:['Perdenin altına baktın mı?','Rüzgâr yok, perde niye oynuyor?']},
    sill:{at:()=>[1.05,1.82,-9.02,-PI/2],pose:['loaf',{yaw:.3}],tap:[[0,.35,.2],[.4,.35,.2],[-.4,.35,.2]],easy:2,say:['Camın önü biraz karanlık sanki.','Pencereye doğru bak.']},
    lump:{at:()=>[COUCH[0]-.02,COUCH[1]-.32,COUCH[2]-.03,-.3],pose:['loaf',{}],tap:[[0,.3,0],[0,.2,.4]],easy:3,say:['Battaniye nefes alıyor.','Koltuktaki battaniyeyi kim topladı böyle?']},
    under:{eyes:()=>[3.32,.06,-5.25,0],tap:[[0,.05,0]],easy:1,say:['Koltuğun altı kapkaranlık.','Yere eğil de bak.']},
    tree:{if:'tree',eyes:()=>[AT.tree[0]+.2,2.2,AT.tree[1]+.52,.2],tap:[[0,0,0]],easy:2,say:['Ağacın süsleri sallandı.','Ağaçta iki tane sönük ampul var.']},
    tower:{if:'tower',eyes:()=>{const[x,z]=rel('tower',.2,.33);return[x,.6*Q,z,AT.tower[2]];},tap:[[0,0,0]],easy:2,say:['Kulenin deliğinden biri bakıyor.','Kulede ışık yanıyor.']}};
  let now='',last='',poke=0;const pts=new T.Vector3();
  return{get spot(){return now;},get list(){return Object.keys(L).filter(k=>!L[k].if||has(L[k].if));},
    // level: at first she is easy to see
    hide(level=0,where){const l=this.list.filter(k=>k!==last&&(level>1||L[k].easy>1));now=last=where||pick(l);poke=0;lump.visible=now==='lump';return now;},
    out(){now='';eyes.visible=lump.visible=false;C.gone=false;},
    hint(){poke=1.6;return pick(L[now].say);},
    touched(test){if(!now)return false;const q=L[now],[x,y,z]=(q.at||q.eyes)();return q.tap.some(([a,b,c])=>test(x+a,y+b,z+c));},
    // in front of it, for jumping out
    front(){const q=L[now],[x,,z]=(q.at||q.eyes)();return[Math.max(-2.2,Math.min(2.1,x)),Math.min(-3.2,Math.max(-5,z+2))];},
    step(t,dt){if(!now)return;const q=L[now];poke=Math.max(0,poke-dt);if(q.eyes){const[x,y,z,h]=q.eyes();C.gone=true;eyes.visible=true;eyes.position.set(x+.03*Math.sin(t*.7),y,z);eyes.rotation.y=h;const b=(t%3.3)<.14||poke>0&&Math.sin(t*16)>.4;eyes.scale.set(Q*1.1,b?.08:Q*1.1,1);C.x=x;C.y=0;C.z=z;return;}
      eyes.visible=false;C.gone=false;const[x,y,z,h]=q.at(),w=poke>0?Math.sin(t*26)*.05:0;C.x=x+w;C.y=y;C.z=z;C.h=h;C.roll=0;set(q.pose[0],{...q.pose[1],nod:(q.pose[1].nod||0)+.03*Math.sin(t*1.3),lash:poke>0?1:0});lump.scale.set((1+w*.4)*Q*1.08,(1+.025*Math.sin(t*2.2)+Math.abs(w))*Q*1.08,Q*1.08);}};
}
