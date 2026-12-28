// Muffin's diary, in her own words, and the things she finds. Plain rules, no drawing: what is written down when, and what
// she did while nobody was there.
const rnd=(a,r)=>a[Math.floor(r()*a.length)%a.length];
const LINES={
  morning:['Güneş kilimin sol köşesine vurdu. Üstüne yattım. Kaydı, ben de kaydım.','Sabah oldu. Herkes uyusun diye sessizce bağırdım.','Kahvaltı masasını denetledim. Peynir eksikti. Artık daha eksik.'],
  day:['Pencereye güvercin kondu. Bakıştık. Cam olmasaydı görürdü gününü.','Vazoya baktım. Vazo bana baktı. Şimdilik berabereyiz.','Kutuya girdim. Kutu hâlâ benim.','Kimse yokken koltuğa oturdum. Rahatmış. Bir daha kalkmam.','Vapur geçti. El sallamadım.','Güveyi kaybettim. Aramalar sürüyor.','Kilimin saçaklarını saydım, yarısında uyuyakaldım.','Kapı çaldı. Koltuğun altından konuyu takip ettim.'],
  evening:['Işıklar yandı, körfez de yandı. Güzeldi, itiraf ediyorum.','Akşam oldu. Kapının önünde tesadüfen oturuyordum. Beklemiyordum yani.','Televizyonda bir balık vardı. Yakalayamadım, ekran kaygan.'],
  night:['Saat üçte sebepsiz yere koştum. Gerekliydi.','Ev sessiz. Kapıya baktım. Kimse yok. Bir daha baktım.','Ay kilimin üstüne düştü. Üstüne bastım, kaçmadı.','Karanlıkta bir şey gördüm. Kuyruğummuş.'],
  hungry:['Mama kabı boş. Not aldım.','Kabın dibini gördüm. Orada umut yok.','Kabı çaldım, ses güzel. İçi boş olunca daha iyi ses veriyor.'],
  sand:['Kum kabı konusunda konuşmamız lazım.','Kuma baktım, vazgeçtim, tekrar baktım. Olmaz.'],
  rain:['Yağmur yağdı. Camdan izledim, ıslanan ben değilim.','Cama vuran damlaların hepsini tek tek kovaladım.'],snow:['Dışarısı beyazlamış. Ben yapmadım.'],
  fire:['Sobanın dibi. Dünyanın merkezi.'],tree:['Ağaçtaki kırmızı top bana meydan okudu. Kazandım.'],tank:['Balıklar sekiz kere döndü. Saydım. Yine aynı balıklar.'],tower:['Kulenin tepesinden evi yönettim.'],robot:['Süpürgeyle anlaştık. O sürüyor, ben biniyorum.'],nip:['Kedi otunu kokladım. Sonrasını hatırlamıyorum.'],post:['Direği tırmaladım. Koltuk derin bir nefes aldı.'],bed:['Yatağımı yoğurdum. Kıvamı tuttu.'],yarn:['Yumak kaçtı. Bulundu. Yine kaçtı. Suçlu yumak.'],
  // things that happen while you are there
  pet:['Okşandım. Fena değildi. Kimseye söylemeyin.','Çenemin altını buldular. Teslim oldum.'],vase:['Vazo düştü. Ben yapmadım.','Yerçekimi diye bir şey varmış. Vazoyla denedim.'],saved:['Vazoyu itecektim, gördüler. Yıkanıyormuş gibi yaptım.'],clean:['Kum tertemiz. İlk ben kullandım.'],
  hug:['Yakalandım. Kucak sıcaktı ama itirazımı yine de yaptım.'],feed:['Yemek geldi. Hizmet yavaş, lezzet iyi.','Mama yedim. Bir tabak daha olsa hayır demezdim.'],wreck:['Bir şey kırıldı. Ben o sırada oradaydım, o kadar.','Sağlam mı diye baktım. Değilmiş.','Yeni alınan şeyler eskiler kadar dayanıklı değil. Denedim.'],slap:['Terlik yedim. Sebebini sordum, cevap yok.','Bugün bir terlikle tanıştım. Dost olmadık.','Şamar yedim. Deftere yazdım, unutmam.'],fair:['Terlik geldi. Tamam, vazoyu ben ittim.','Suçüstü yakalandım. Bir daha gece yaparım.'],cuke:['SALATALIK. Bu evde kimseye güven olmaz.'],toy:['Topu getirdim. Yine attılar. Bu insanlar öğrenmiyor.'],comb:['Tarandım. Gelen geçen baksın.']};
const part=h=>h<6||h>=22?'night':h<11?'morning':h<17?'day':'evening';
export const AWAY=20/60; // hours after which coming back counts as coming back
export class Diary{
  constructor(rec,r=Math.random){this.rec=rec;this.r=r;rec.diary=Array.isArray(rec.diary)?rec.diary.filter(e=>e&&typeof e.x==='string'&&Number.isFinite(e.t)).slice(0,60):[];rec.finds??={};}
  add(x,t=Date.now()){const l=this.rec.diary;if(l.slice(0,14).some(e=>e.x===x))return false;l.unshift({t,x});l.sort((a,b)=>b.t-a.t);l.length=Math.min(l.length,60);return true;}
  // something that just happened; the same kind is not worth a line more than once in a few hours
  note(kind,t=Date.now()){const k=this.rec.noted??={};if(t-(k[kind]||0)<3*36e5||!LINES[kind])return;if(this.add(rnd(LINES[kind],this.r),t))k[kind]=t;}
  // what she was up to between two visits: a line for every two or three hours, at most six
  away(from,to,{own=[],hungry=false,sand=false,weather=''}={}){const h=(to-from)/36e5;if(h<AWAY)return 0;const n=Math.min(6,Math.max(1,Math.round(h/2.6)));let k=0;
    for(let i=0;i<n;i++){const t=from+(to-from)*(i+.3+.5*this.r())/n,pool=[...LINES[part(new Date(t).getHours())]];pool.push(...LINES[part(new Date(t).getHours())]);for(const g of own)if(LINES[g])pool.push(...LINES[g]);if(weather&&LINES[weather])pool.push(...LINES[weather]);if(hungry&&i>=n-2)pool.push(...LINES.hungry,...LINES.hungry);if(sand)pool.push(...LINES.sand);
      for(let q=0;q<8;q++)if(this.add(rnd(pool,this.r),t)){k++;break;}}
    return k;}
  // a find: not more than two a day, and never one you already have while others are left
  find(day,all,lv=1){const f=this.rec.finds,left=all.filter(id=>!f[id]);if(!left.length)return'';const d=this.rec.findDay??={d:day,n:0};if(d.d!==day){d.d=day;d.n=0;}if(d.n>=2)return'';return rnd(left,this.r);}
  keep(id,day,t=Date.now()){this.rec.finds[id]=t;(this.rec.findDay??={d:day,n:0}).n++;}
}
export function when(t,now=Date.now()){const a=new Date(t),b=new Date(now),day=d=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5),n=day(b)-day(a),hm=a.toLocaleTimeString('tr-TR',{hour:'2-digit',minute:'2-digit'});return(n===0?'Bugün':n===1?'Dün':a.toLocaleDateString('tr-TR',{day:'numeric',month:'long'}))+' '+hm;}
export const ago=h=>h<1?`${Math.max(1,Math.round(h*60))} dakikadır`:h<36?`${Math.round(h)} saattir`:`${Math.round(h/24)} gündür`;
