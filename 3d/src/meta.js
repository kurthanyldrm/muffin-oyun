// Missions, ranks and the wardrobe. Rewards are looks and pillows, never power, so scores stay comparable.
export const RANKS=['Miskin','Meraklı','Haylaz','Perde Tırmanıcısı','Koltuk Tırmalayan','Terlik Kaçkını','Gece Koşucusu','Oklava Dansçısı','Süpürge Avcısı','Evin Neşesi','Yastık Kralı','Gölge Pati','Koridor Efsanesi','Dokuz Canlı','Evin Sahibi'];
// [what, how many, 1 = within one run]
const M=[
 [['pick',150],['ride',3],['dist',500,1]],[['slide',10],['near',5],['score',4000,1]],[['evade',4],['turn',10,1],['gold',6]],
 [['pick',600],['near',5,1],['dist',900,1]],[['line',30],['zoom',2],['clean',400,1]],[['ride',15],['evade',4,1],['score',9000,1]],
 [['slide',50],['mult',4,1],['dist',1400,1]],[['gold',30],['near',10,1],['zoom',1,1]],[['pick',2500],['clean',700,1],['score',18000,1]],
 [['evade',30],['mult',5,1],['turn',25,1]],[['line',200],['near',16,1],['dist',2000,1]],[['ride',80],['clean',1000,1],['score',35000,1]],
 [['gold',150],['evade',10,1],['dist',2800,1]],[['near',200],['zoom',3,1],['score',60000,1]],[['pick',12000],['clean',1800,1],['score',90000,1]]];
const nf=n=>Math.floor(n).toLocaleString('tr-TR');
const TEXT={pick:n=>`${nf(n)} yastık topla`,ride:n=>`${n} kez kanepeye çık`,dist:n=>`${nf(n/10)} metre koş`,slide:n=>`${n} kez eğil`,near:n=>`${n} kez son anda kaç`,score:n=>`${nf(n)} puan yap`,evade:n=>`${n} saldırıdan kaç`,turn:n=>`${n} köşe dön`,gold:n=>`${n} altın yastık topla`,line:n=>`${n} diziyi eksiksiz topla`,zoom:n=>`${n} kez zoomies yap`,clean:n=>`${nf(n/10)} metre hiç takılma`,mult:n=>`x${n} çarpana çık`};
const show=(k,v)=>nf(k==='dist'||k==='clean'?v/10:v); // one metre on the screen is ten of the rules'
export class Missions{
  constructor(rec,save,told){this.rec=rec;this.save=save;this.told=told;rec.mis??={r:0,p:[0,0,0],done:[0,0,0]};this.c={};}
  get set(){return M[Math.min(this.rec.mis.r,M.length-1)];}
  begin(){this.c={};this.cleanFrom=0;}
  count(k,n=1){this.c[k]=(this.c[k]||0)+n;this.check(k);}
  reach(k,v){if(v>(this.c[k]||0)){this.c[k]=v;this.check(k);}}
  value(i){const[k,,run]=this.set[i],m=this.rec.mis;return run?this.c[k]||0:m.p[i]+(this.c[k]||0);}
  check(k){this.set.forEach((q,i)=>{if(q[0]!==k||this.rec.mis.done[i]||this.value(i)<q[1])return;this.rec.mis.done[i]=1;this.save();this.told(this.text(q));});}
  text([k,n,run]){return TEXT[k](n)+(run&&!['dist','score','mult','clean'].includes(k)?' (tek koşuda)':'');}
  // after a run: bank the running totals; a full set raises the rank
  end(){const m=this.rec.mis;this.set.forEach((q,i)=>{if(!q[2])m.p[i]+=this.c[q[0]]||0;});this.shown=this.html(true);this.c={};let up=0;if(m.done.every(Boolean)&&m.r<M.length-1){m.r++;m.p=[0,0,0];m.done=[0,0,0];up=m.r;}this.save();return up;}
  html(after){const m=this.rec.mis;return`<b>${RANKS[m.r]}</b>`+this.set.map((q,i)=>{const v=m.done[i]?q[1]:Math.min(q[1],after&&!q[2]?m.p[i]:this.value(i));return`<li class="${m.done[i]?'ok':''}"><span>${m.done[i]?'Tamam':show(q[0],v)+' / '+show(q[0],q[1])}</span>${this.text(q)}<i style="--w:${Math.round(v/q[1]*100)}%"></i></li>`;}).join('');}
}
export const WEAR=[['flower','Çiçek',900],['party','Parti külahı',2200],['beret','Bere',4000],['santa','Yılbaşı şapkası',0,1],['glasses','Gözlük',6500],['phones','Kulaklık',9500],['chef','Aşçı şapkası',13000],['crown','Taç',0,6],['wizard','Büyücü şapkası',18000],['halo','Melek halesi',26000]]; // id, name, price, or the rank that gives it
