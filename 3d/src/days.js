// Days that are not like the others. What they are called, what the family says, what there is to be had, how the room is dressed.
// The two religious feasts of 2027 are from the calendar of Diyanet; later years are worked out from the lunar calendar and may be a day off.
const FEASTS={2027:[[3,9,3,'ramazan'],[5,16,4,'kurban']]};
const DAY={
  yeniyil:{name:'Mutlu yıllar!',text:'Ev halkı şapkalarını taktı, Muffin havai fişeklere kızgın. Yeni yıl hediyen 250 yastık.',pay:250,deco:'lights',say:['Mutlu yıllar canım!','Yeni yıl, eski koltuk, aynı kedi.','Bu yıl erken yatacağım. Seneye.','Tombalada yine çinko yaptım.'],note:'Dışarıda gökyüzü patladı. Yatağın altından yeni yılı karşıladım.'},
  ramazan:{name:'İyi bayramlar!',text:'Şekerler masada, el öpene harçlık var: 150 yastık.',pay:150,deco:'sweets',say:['İyi bayramlar! Gel, öpeyim.','Bir şeker al, iki al, saymıyorum.','Harçlığını aldın mı sen?','Misafir gelecek, yastıkları düzelt.'],note:'Bayrammış. Herkes herkesi öptü. Sıra bana gelince koltuğun altındaydım.'},
  kurban:{name:'İyi bayramlar!',text:'Bugün ev kalabalık. Bayram harçlığın 150 yastık.',pay:150,deco:'sweets',say:['İyi bayramlar! Hoş geldin.','Muffin bugün mutfaktan çıkmadı.','Bir tabak da kediye ayırdım.'],note:'Mutfaktan dünyanın en güzel kokusu geldi. Bütün gün kapıda bekledim.'},
  nisan:{name:'23 Nisan kutlu olsun!',text:'Bugün ev çocukların. Hediyen 123 yastık.',pay:123,deco:'flag',say:['23 Nisan kutlu olsun!','Bugün kumanda çocuklarda.'],note:'Bugün çocuk bayramıymış. Ben de küçüğüm, bana da kutladılar.'},
  mayis:{name:'19 Mayıs kutlu olsun!',text:'Hediyen 119 yastık.',pay:119,deco:'flag',say:['19 Mayıs kutlu olsun!','Hadi bakalım, spor yapıyoruz. Muffin, sen de.'],note:'Evdekiler spor yaptı. Seyrettim, yoruldum.'},
  agustos:{name:'30 Ağustos kutlu olsun!',text:'Hediyen 130 yastık.',pay:130,deco:'flag',say:['30 Ağustos kutlu olsun!'],note:'Balkona bayrak asıldı. Rüzgârla oynadı, ben de seyrettim.'},
  ekim:{name:'29 Ekim kutlu olsun!',text:'Cumhuriyet bayramı. Hediyen 129 yastık.',pay:129,deco:'flag',say:['Cumhuriyet bayramın kutlu olsun!','Akşam fener alayı var, cama gel.'],note:'Akşam sokaktan ışıklar geçti. Hepsini saydım, bir daha geçtiler.'},
  kedi:{name:'Dünya Kediler Günü',text:'Yani Muffin\'in günü. Ama hediyeyi sana veriyor: 100 yastık.',pay:100,deco:'',say:['Bugün kediler günüymüş. Diğer günlerden farkı ne, anlamadım.','Günün kutlu olsun oğlum.'],note:'Bugün benim günümmüş. Diğer 364 gün gibi yani.'}};
const lunar=d=>{try{const p=Object.fromEntries(new Intl.DateTimeFormat('en-u-ca-islamic-umalqura',{month:'numeric',day:'numeric'}).formatToParts(d).map(q=>[q.type,+q.value]));return p.month===10&&p.day<4?'ramazan':p.month===12&&p.day>9&&p.day<14?'kurban':'';}catch{return'';}};
export function feast(d){const y=d.getFullYear(),m=d.getMonth()+1,n=d.getDate();let id='';
  if(FEASTS[y]){for(const[a,b,l,k]of FEASTS[y])if(m===a&&n>=b&&n<b+l)id=k;}else if(y>2027)id=lunar(d);
  if(!id)id=m===12&&n===31||m===1&&n===1?'yeniyil':m===4&&n===23?'nisan':m===5&&n===19?'mayis':m===8&&n===30?'agustos':m===10&&n===29?'ekim':m===2&&n===17?'kedi':'';
  return id?{id,key:id+(id==='yeniyil'&&m===12?y+1:y),...DAY[id]}:null;}
