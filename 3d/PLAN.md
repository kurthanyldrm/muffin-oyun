# Muffin kaçıyor: oyun planı

Durum: Faz 0-3 ve Faz 5 yayında. Sırada Faz 4 (günün koridoru).

## 1. Bugünkü oyunda eksik olan

Dört tip sanal oyuncuyla 40'ar koşu, üst sınır 4 dakika. Sanal oyuncular insandan iyi görür; rakamlar karşılaştırma içindir, tahmin değil.

| Oyuncu | Süre | Metre | Yeni skorla |
|---|---|---|---|
| Acemi (hareketlerin %16'sını kaçırır) | 170 sn | 2.961 | 10.137 |
| Dikkatli | 240 sn | 4.459 | 15.522 |
| Yastık peşinde | 240 sn | 4.617 | 23.803 |
| Gözü kara (son anda kaçar) | 240 sn | 4.618 | 30.760 |

- **Metre ustalığı ölçmüyor.** Dikkatli ile gözü kara arasında metre farkı %4, yeni skorla fark 2 kat. Bugün meydan okuma linki yapsak insanlar aslında sabır yarıştırır.
- **Karar yok.** Yastık çizgisi her zaman güvenli yolu gösteriyor. Oyuncu seçmiyor, takip ediyor.
- **Hata ucuz.** Hareketlerinin %16'sını kaçıran bile 3 dakikaya yakın koşuyor. Devam etmek 40 yastık, bir koşuda yüzlerce yastık çıkıyor.
- **Parkur kimseye aynı gelmiyor.** Aynı tohum ve aynı kare hızında 8 koşunun 8'i birebir aynı çıktı. Kare hızı değişince 8'de 0. Yarış için önce bu çözülmeli.
- **Bellek sızıntısı yok.** 230 koşu boyunca 4-5 MB'ta kaldı.

## 2. Oyunun omurgası

> Güvenli koşabilirsin, ama risk alan kazanır. Ve bunu arkadaşına kanıtlayabilirsin.

Üç döngü birbirini besler:
- **Saniyeler:** engeli son anda geç, çarpan büyüsün, kaybetme korkusu artsın.
- **Dakikalar:** görev bitir, rütbe atla, kostüm aç.
- **Günler:** arkadaşının linkini geç, günün koridorunu koş, rövanş gönder.

Her özellik bu üçünden birine hizmet etmiyorsa yapılmaz.

## 3. Sistemler

### 3.1 Cesaret çarpanı (x1-x5)

Skor = metre x çarpan + yastık x 5 x çarpan.

| Olay | Zincire etkisi |
|---|---|
| Kıl payı: engele 0,45 sn'den az kala şerit değiştirme, 0,28 sn'den az kala zıplama veya eğilme | +2 |
| Bir yastık dizisini eksiksiz toplama | +1, en fazla x3'e kadar taşır |
| Kadının saldırısından kaçma | +2 |
| 5 sn hiçbiri olmazsa | bir kademe düşer |
| Çarpma, duvara toslama, çukura kayma | sıfırlanır |

Kademeler: 3 = x2, 8 = x3, 15 = x4, 24 = x5.

Neden bu kural: ilk denemede yastık dizisi zinciri sınırsız büyütüyordu ve sadece yastık toplayan, gözü karanın %93'ü kadar puan alıyordu. Sınır koyunca %77'ye indi. x4 ve x5 artık cesaret istiyor.

**His:** her kademede müzik bir katman kazanır, Muffin'in tüyleri kabarır, ekranın kenarı ısınır. x5'te gözleri parlar. Çarpınca hepsi bir anda susar. Kaybın hissedilmesi kazanç kadar önemli.

**Kovalama kuralı (Temple Run ve Subway Surfers'taki gibi):**
- Sendeleme: alçak engele takılmak, büyük engelin yanını sıyırmak, köşede duvara toslamak, kenar şeritteyken dışa kaydırıp yan duvara çarpmak, zıplayıp çukurun kenarına yetişememek, terlik, oklava veya süpürge yemek. Kadın 4 saniye arkada belirir, sonra kaybolur. O 4 saniyede ikinci sendeleme koşuyu bitirir.
- Anında son: kaktüse veya salatalığa kafadan girmek, zıplamadan çukura koşmak.
- Kadın yolu kapatmaz: ekranın alt kenarında koşar. Yazılar yolun üstüne değil, skorun altına çıkar.

**Köşe:** Kaydırınca Muffin köşenin girişinde hemen döner ve köşeyi yuvarlayarak alır, yeni koridora orta şeritte girer. Erken kaydırma hatırlanır, aynı yöne ikinci kaydırma yok sayılır. Yan koridordan ışık sızar, yerde ve duvarda ok olur. Köşeden sonra en az 1,15 saniye engel çıkmaz.

**Tempo:** ilk 30 saniyede bile dakikada en az 60 hareket, boş geçen süre (1,5 saniyeden uzun) en fazla %12. İlk sürümde bu 37 hareket ve %31 idi; oyunun oyun gibi gelmemesinin sebebi buydu.

**Kanepe ve masalar:** Subway Surfers'taki trenlerin karşılığı. Rampadan çıkılır, üstünde koşulur, birinden diğerine geçilir. Rampasız ucuna kafadan girmek koşuyu bitirir, yanına çarpmak sendeletir.

### 3.2 İki yollu parkur

- 300 metreden sonra yastık dizilerinin yarıya yakını riskli yoldan geçer: iki kaktüsün arası, dar çıkıntı, çamaşırın hemen dibi.
- Altın yastık yalnızca riskli yolda.
- Her parçada güvenli bir yol hep kalır. Risk seçilir, dayatılmaz.

### 3.3 Kadın

Tek numarası terlik olan biri değil, huyu olan bir rakip. Her saldırı ayrı bir hareket ister:

| Silah | İlk metre | Nasıl gelir | Çözümü |
|---|---|---|---|
| Terlik | 80 | Havadan şeridine düşer | Şerit değiştir |
| Oklava | 600 | Arkadan bütün yolu kaplayarak yuvarlanır | Zıpla |
| Süpürge | 1.200 | Sapı bütün koridoru süpürür | Eğil |

- **Öfke:** metreyle artar. Saldırıların yeri parkura yazılı, yani aynı parkuru koşan iki kişi aynı saldırıları görür. 2.000 metreden sonra ikisi art arda gelebilir.
- **Nefes payı:** üç saldırıdan üst üste kaçarsan durur, dizlerine tutunup soluklanır. 8 saniye saldırı gelmez. Oklava savuşturulunca yoldaki engelleri de temizler. Kovalamacanın iniş çıkışı buradan doğar.
- **Uyarı:** her saldırıdan en az 0,9 sn önce ses, laf ve yerde gölge. Uyarısız ölüm olmaz.
- **Lafları:** "Gel buraya!", "Parkeyi yeni sildim!", "O vazo annemindi!", "Terliğim nerede?!". Aynı laf bir koşuda iki kez gelmez.

### 3.4 Görevler ve rütbe

- Aynı anda 3 görev, üçü bitince rütbe atlanır. 15 rütbe, 45 görev: Miskin, Meraklı, Haylaz, Perde Tırmanıcısı, ... Evin Sahibi.
- Her üçlüde bir kolay (toplam), bir orta (tek koşuda), bir ustalık görevi olur. Örnek: toplam 200 yastık; tek koşuda çamaşırın altından 5 kez geç; x4'te 10 saniye kal.
- **Ödül kostüm, güç değil.** Rütbe skoru artırsaydı meydan okuma adil olmazdı.
- Eski oyundaki kostümler 3D'ye taşınır, orada açılmış olanlar burada da açık gelir.
- Bir görevde 6 koşu takılan, onu 150 yastığa geçebilir.
- **Devam etme:** koşu başına 1 kez, 500 yastık. Yarışta ve günün koridorunda kapalı.

### 3.5 Meydan okuma

Akış: koşu biter, "Arkadaşına at", WhatsApp'ta hazır mesaj: *"Muffin'le 23.800 yaptım, geç bakalım"* + link. Açan kişi isim ve skoru görür, tek dokunuşla aynı parkuru yarı saydam rakibin yanında koşar. Bitince "Rövanş gönder" kendi koşusunu taşıyan yeni bir link üretir. Yayılmayı sağlayan bu döngü.

- **Linkte ne var:** tohum, isim (en çok 12 harf), hareket kayıtları. Sunucu gerekmiyor.
- **Hayalet:** aynı kurallar hareketlerle yeniden oynatılır, konum düzeltmesine gerek yok. Skor linkte yazmaz, oynatılarak bulunur; yani uydurulamaz.
- **Yol ayrımı:** iki kişi farklı yöne saparsa hayalet kaybolur. Yarış parkurunda her köşe tek yönlü olur.
- **Terlik kime göre düşer:** saldırının yeri parkura bağlı, şeridi o anki oyuncuya bağlı. İki taraf da aynı sayıda saldırı görür.
- **Oyun güncellenirse:** link parkur sürümünü taşır. Sürüm eskiyse yarış başlamaz, yeni link istenir. Bu yüzden link yayıldıktan sonra kurallar az ve toplu değişmeli.
- **Bilinen sınırlar:** sanal oyuncu yazıp mükemmel koşu üretmek mümkün, arkadaş arasında sorun değil. WhatsApp önizleme kartı herkese aynı görünür, kişiye özel kısım mesajda yazar.

### 3.6 Günün koridoru

- Tohum İstanbul tarihinden gelir, gece 00.00'da değişir.
- Günde 3 resmi deneme, en iyisi sayılır. Sonrası serbest çalışma.
- Her günün bir kuralı var: Terlik yağmuru, Karanlık gün, Çift altın, Hızlı başlangıç, Kaygan parke, Yastık fırtınası, Pazar keyfi.
- **Seri:** üst üste günler sayılır. Haftada bir gün kaçırmak seriyi bozmaz, bozulan seri insanı oyundan soğutur.
- **Paylaşım yazısı:** *Muffin 27 Aralık: 18.400, en yüksek x4, 6 terlikten kaçtım.* Sunucu gerekmez.

### 3.7 Sürpriz odalar

500 metreden sonra yaklaşık 450 metrede bir, 60-90 metre sürer. Kapısı önceden görünür. Kural: her oda tek bir şeyi değiştirir.

| Oda | Değişen şey | Ödülü |
|---|---|---|
| Mutfak | Tezgah ve masa üstü koşusu çok sık | Tezgahların üstündeki altınlar |
| Banyo | Şerit değiştirmek yarım saniye kayarak olur | Köpükte uzun yastık dizisi |
| Karanlık | Işık gider, Muffin'in gözleri ve şimşek aydınlatır | Son anda kaçış +3 |
| Çocuk odası | Engeller yürür: kurmalı oyuncaklar | Oyuncak trene binme |

## 4. Yapım sırası

Liste sırasını değiştirdim. Meydan okuma en başta görünüyordu, ama önce yarıştırmaya değer bir skor lazım.

### Faz 0: Temel (oyuncu fark etmez)
- [x] Oyun hesabı ekrandan bağımsız, saniyede sabit 60 adım; tohumlu parkur
- [x] Olay sistemi: kıl payı, dizi, kaçış, çarpma tek yerden bildirilir
- [x] Gizli istatistik ekranı: son 20 koşu, süre, ölüm sebebi

Kabul: aynı tohum ve hareketler 30, 60 ve 120 karede 100 koşunun 100'ünde aynı sonucu verir. Bugünkü hız korunur.

### Faz 1: Heyecan
- [x] Çarpan, skor ve hisleri
- [x] İki yollu parkur parçaları
- [x] Kadının üç silahı, öfkesi, nefes payı, lafları

Kabul: gözü kara oyuncu dikkatlinin en az 1,8 katı skor alır, yalnız yastık toplayan gözü karanın %80'ini geçemez. Hatasız sanal oyuncu 100 koşuda hiç kaçınılmaz ölüm görmez. Her saldırı en az 0,9 sn önceden belli olur.

### Faz 2: Bağlılık
- [x] 45 görev, 15 rütbe, koşu sonu ekranı
- [x] 3D kostümler ve dolap, eski oyundan taşıma
- [x] Yeni devam etme kuralı (Faz 1 ile geldi)

Kabul: her görev sanal oyuncuyla tamamlanabilir. İlk üçlü ortalama 3 koşuda biter. Eski kayıt hiç kaybolmaz.

### Faz 3: Yayılma
- [x] Koşu kaydı, link, hayalet, rövanş
- [x] WhatsApp paylaşımı ve karşılama ekranı

Kabul: 100 linkin 100'ü açılınca aynı parkuru ve skoru verir. Hayalet asıl koşudan en fazla 0,5 metre sapar. Link 900 karakteri geçmez. Bozuk link oyunu çökertmez, normal koşu açar. iPhone Safari, Android Chrome ve WhatsApp içinden açma gerçek telefonda denenir.

### Faz 4: Alışkanlık
- [x] Günün koridoru, yedi gün kuralı, seri, paylaşım yazısı

Kabul: iki cihaz aynı gün aynı parkuru görür. Gece yarısı ve seri affı saat oynatılarak denenir. Yedi kuralın hepsi adillik testinden geçer.

### Faz 5: Sürpriz
- [x] Dört oda, ayrıca çift puan ve süper pati güçleri

Kabul: oda tek başına 200 koşuluk adillik testinden geçer, kare süresi koridordan en fazla %15 fazla olur.

### Faz 6: Sıralama
- [ ] Haftalık tablo ve günün koridoru tablosu (Supabase açılınca)

Kabul: skor hareket kaydıyla birlikte gönderilir, böylece uydurma skor tekrar oynatılarak ayıklanabilir.

## 5. Riskler

| Risk | Ne yapılacak |
|---|---|
| Gerçek telefonda kasma | Faz 1'den önce iPhone'da deneme. Akıcı değilse yeni efekt eklenmez |
| Sanal oyuncu insan değildir | Faz 1 sonunda 5 gerçek kişi 5'er koşu oynar, istatistik ekranına göre ayar yapılır |
| Çok özellik ekranı kalabalıklaştırır | Koşarken ekranda sadece skor, çarpan ve zoomies barı kalır |
| Kaç kişinin oynadığı bilinmiyor | Bugün hiç ölçüm yok. Faz 6'da isimsiz sayaç, öncesinde istatistik ekranı |

## 6. Yapılmayacaklar

Reklam, parayla güç satma, enerji veya bekleme süresi, bildirim baskısı, uygulama mağazası.

## 7. Dosyalar ve testler

- `src/sim.js`: oyunun bütün kuralları. Ekran, ses ve saat bilmez. Tohum + hareket listesi = aynı koşu.
- `src/meta.js`: görevler, rütbeler, dolap.
- `src/main.js`: olanları gösterir. `src/world.js`, `src/light.js`, `src/cat.js`: görüntü. `src/sound.js`: ses.
- `node tests/rules.mjs 100`: kabul testleri (tekrar oynatma, kaçınılmaz ölüm, skor dengesi).
- `node tests/chaos.mjs 400`: rastgele kaydıran, köşe kaçıran beceriksiz oyuncu; Muffin hiçbir an imkansız bir yerde olmamalı.
- `python3 tests/chaos_view.py`: aynısı gerçek ekranda; her karede Muffin görünür ve önü açık olmalı.
- `python3 tests/visual.py`: gerçek sayfada oynar, her saldırının resmini çeker.
- Kuralları veya parkuru değiştiren her işte `sim.js` içindeki `COURSE` bir artar.

## 8. Gece çalışması (28 Aralık)

Sahibi uyurken tek başına yapılacaklar. Her biri test edilip ayrı yayınlanır. Geri dönüş noktası: `c91f048` kaydı.
Not (01:05): "sadece bölüm ekleyerek olmaz, daha farklı şeyler". Bu yüzden çatıdan sonra yeni bölüm yok.

- [x] Çatı: koridordan dışarı, karlı gece çatısı
- [x] Muffin'in evi: menünün yerine yaşayan bir oda; sevme, mırlama, yastıkla eşya, Muffin eşyayı kullanır
- [x] Film gibi başlangıç: Muffin vazoyu devirir, kadın uyanır
- [x] Kapışma: kadın öne geçer, Muffin onu yener
- [x] Robot süpürgeye binme
- [x] Müzik ve sesler
- [x] Günün koridoru, seri
- [x] Telefona kurulma, internetsiz açılma
- [x] Fotoğraf çekme, küçük ekranlar
- [x] Son kontrol: bütün testler, hız, eski kayıtlar

## 9. Bakım (28 Aralık)

- Kapışma kaldırıldı (sahibi istemedi: "kadını yenme olmasın"). Bir daha önerme.
- Muffin'in 4 ihtiyacı var (`pet.js`): açlık, uyku, tüy, eğlence. Gerçek zamanla iner, dibe vurunca durur; ölmek, kaçmak, ceza yok, koşu hep serbest.
- Mutlu Muffin koşudan %10 ya da %25 fazla yastık getirir. Yarışta bu ek yok.
- Mama (`food.js`): 11 çeşit, elle sürükleyerek ya da dokunarak; üst üste üçüncü aynı mama yarım sayar; bazıları seviyeyle açılır.
- Yakalanınca kadın Muffin'i kaldırır, azarlar, sarılır; ekrana dokununca geçilir.
- Kilo (`fat`, `kg`, `heavy`): tokken yemek şişmanlatır, koşu ve lazer zayıflatır. `heavy` 0-15 kurallara girer: en fazla %24 yavaş, zıplama hızı %21 az. En şişman hali de çözücüyle denenir (`rules.mjs`), meydan okuma linkinde taşınır.
- Uzun sevilince (10 sn) ya da aç iken dokununca tıslar, küser.
- `tests/monkey.py`: rastgele basan oyuncu. `tests/live.py`: sesli gerçek döngü. `tests/offline.py`: internetsiz.

## 10. 28 December: the family, the way home, weak phones
- `people.js`: mother, father, daughter on one skeleton (`WHO`), one at a time in the armchair and in the chase; the next one is built while the score is shown. Running follows measured joint curves; hands reach by two-bone IK (`grab`).
- `nav.js`: footprints come from the furniture's own triangles; Muffin is three discs and a heading; A* over place and heading, backing out allowed; spread over frames. New furniture needs nothing but its model.
- Care has a price (`pet.js`: SULK 24 h, PACK 48 h, LEAVE 72 h without a real meal). Everything earned goes, records stay, the old state is kept in `muffin3d_lost`.
- Lives cost 250, 500, 1000 pillows, three at most in one run. A run brings in 300-450 pillows a minute; a wardrobe piece or furniture takes from a few runs up to about fifty (26,000).
- Food has its own money (`rec.mama`, `rec.crumb`): a hundred pillows picked up in a run are worth one, the pillows stay. Saved pillows do not buy food, so she is fed by running (dry food 2, cake 50; a cat kept full all day needs about 18-20).
- Feeding a full cat is allowed: `joy` rises (up to +40 % pillows, gone after ten hours) and so does her weight.
- Weight never slows the run down, it slows the way out (`Sim.weigh`): lane change, jump, getting down, how long the family stays close, and it gets worse with distance. A late-reacting player lasts 400 s with a trim cat and about 60 s with the fattest; the solver still gets the fattest through untouched.
- The slide is its own pose (`splat`): flat on the belly, all four stretched out, dust, the camera goes down.
- One metre on the screen is ten units of the rules (`km()` in main.js, `show()` in meta.js). Rules, seeds, links and scores stay in units.
- Corners: Muffin follows one curve (`bend`) from the swipe to the new corridor, the camera swings with him, a swipe anywhere before the corner counts. `COURSE` 18.
- `real.js`: the close-up Muffin (room, vase, hug) on the same skeleton; the runner keeps the cartoon coat.
- Each person has a body of their own: `W0/WL/WA` and `M0/ML/MA` in people.js are rows of height and width; `sway` moves hips against shoulders in the run.
- Frame rate: sharpness starts at its ceiling and is never raised above it; one frame in seven arriving late is enough to step down.
- Light mode (`OPT.lite`, `?lite` to force it): weak graphics chips by name, little memory, or remembered from last time. `quality.js` can also settle on an even 30.
- Sounds: a phone's speaker plays nothing below about 300 Hz. Check new sounds for what is left above that.

## 11. The look (28 December, evening)
The owner called the first look "AI slop", and it was: rim light on everything, violet shadows, a damask mansion that stood nowhere, puffy cream buttons, rainbow bars. One idea replaces it: **an ordinary flat in İzmir, shown like an old Turkish family comedy.** Before adding anything, ask whether it would stand in that flat or on that poster.
- `walls.js`: every room's palette and the drawings on floors and walls (finger parquet, cement tiles, oil paint to the shoulder, oval wallpaper, pink bathroom tiles). All of it is drawn in milliseconds, one picture per theme.
- `props.js`: gas bottle, rubber plant in an olive oil tin, rolled kilim, double teapot, water bottle, television with a doily and a glass fish, blue bead as the shield. No brands, no real people's portraits.
- Light: incandescent, no rim light. Things get darker towards the floor they stand on, a faint grain texture lies over every surface (`DETAIL`), film grain over the picture.
- Colours: ink `#17130f`, text `#f3ead6`, yellow `#f2b83a`, red `#b3261e`, petrol `#2a535a`, mustard `#c08a28`. No pink, violet or neon.
- Page: Shrikhand for titles and numbers, Archivo for everything else. Flat rectangles, no shadows on buttons. Room names are title cards, the family speaks in subtitles, a run ends with "Son".
- Nothing on the page may cover the screen during a run: iPhone Safari blends such layers at three times the sharpness in every frame. The danger glow is drawn by the game (`veil`), bars move by `transform`.
- `prime()` draws everything that can turn up in a run once, into one dot, while Muffin plays in the room. The canvas context is opaque.
- Pixel ratio: 2 on phones, never under 1.5 unless the phone is known to be weak. The run list (`#stats`, or hold the title) tells late frames of our own making from others.

## 12. What Muffin does all day
- `next()` in home.js weighs rest, play, look and care by her needs and by how long ago she did each thing; a nap comes at most every 80 seconds unless she is tired.
- `prey.js`: a moth and a paper ball that only know how to get away. `hunt()` is the cat's side: notice, freeze, creep up from behind, sway, leap at where it will be. She keeps the error of the last miss (`lead`) and corrects the next leap by it. About a quarter to a third of the leaps succeed.
- Home screen, foot of the page: one cinema ticket (the run, with the corridor of the day as its stub; used turns are punched holes), four needs as a word and a line, three plain cupboards that turn yellow when something in them can be afforded. The line at the foot of the picture is a subtitle: a warning if there is one, otherwise what Muffin is doing (`DOES`). No grids of boxes.

## 13. Light and material (28 December, after a reel about twelve rendering techniques)
Taken: soft shadows, colour grading, light through the ears, relief and gloss maps on the floors. In the room only: moonlight and a parquet that mirrors. Left out: motion blur (a full-screen pass, and the picture was called blurry before) and an HDRI sky (we are indoors).
- `shade.js`: takes the outline as seen from the lamp together with its height above the floor; the higher, the softer. Muffin and her chaser in every frame, obstacles and furniture once.
- `walls.js` RELIEF: red and green are the lean, blue is the shine. Every finger of the parquet lies a little differently.
- `light.js`: the film colours are part of the tone curve (`CustomToneMapping`); `THIN` ears, `RELIEF` floors, `REFL` the mirror.
- `moon.js`: the mirror. Never runs during a chase.
- Nothing of this on weak phones (`WEAK`). Elsewhere shadows and mirror go first when frames get slow, come back if they were not to blame, and only then the picture loses sharpness (`extra` in quality.js).
- The run list names what late frames had to do with: a piece of corridor built, numbers on the page, words, a new corridor in sight, nothing.
- Gallop: at speed the stride gets longer, not the legs faster (`strideAt`), four strides a second at most.

## 14. It keeps getting harder (28 December, COURSE 19)
The owner ran 620 m in 218 s and said he is only caught when he wants to be: from 170 m on nothing got harder any more. Now `speedAt` goes on climbing (28 m/s at 150 m, 35 at 500 m, at most 42.6) and `steep` (150 m to 580 m) shortens the time between two obstacles from 0.70 to 0.42 of a second's way, doubles her attacks, and lets her stay close for up to 7 s after a trip. Corridors grow with the speed, so there is still room between two corners.
- `tests/people.mjs`: players with reaction time and unsteady hands. One good run in ten used to pass 1448 m, now 714 m; half of the good ones get to about 300 m, newcomers as far as before.
- The solver still gets through untouched, over 1000 m a run. Only the fattest cat meets something she cannot escape, after 550 m.

## 15. Proportions and camera (28 December, evening)
"The cat is bigger than the human" in the pictures, so everybody has a true size now: a person is as tall as the furniture asks for, Muffin a good third of that (`RUN`, `SIZE` in home.js, `LAP` in somebody's arms). The camera stands as in the big endless runners: further back and higher, all three lanes in view beside her, the chaser full-size right behind (`CLOSER`, `BESIDE`).

## 16. The room is the game (28 December, night)
The owner's idea: the room is where people want to be, and they run to be able to look after her. So the room gets the depth.
- `habits.js`: what a cat does all day. Washing (paw, face, flank, leg), stretching with a yawn, kneading, chin on the furniture, the loaf, the lap of whoever sleeps, the vase (a tap on her in time saves it), bringing the ball back, and the tray.
- The tray: `load` and `box` in pet.js. She goes a few times a day and after big meals, also while nobody looks. Four visits and she refuses; it smells, her coat suffers, the mood drops. Cleaning is done by hand with the scoop. It is the fifth line on the home screen.
- Playing by hand: the paper ball and the yarn can be picked up and thrown, a feather on a stick (`makeFeather`) and the laser are the toys behind "Neşe". All of them are hunted with the same `hunt()`.
- Where the hand is matters: chin, head, back, belly, tail (she does not like the tail).
- `clock.js`: light, sky and bay by the phone's clock, weather by the date.
- `diary.js`, `finds.js`: she keeps a diary in her own words (what she did while nobody was there, and what happened), runs up to whoever comes back after twenty minutes, and up to twice a day brings one of sixteen small things, which are kept in the diary.
- `makeSchool` in habits.js: clicker training. She tries things out, the button has to come while she does the right one; every fifth bite costs one food money. What she knows she does when asked, and now and then by herself.
- Arranging (`MOVES` in home.js, tabs in the shop): furniture is dragged about from above and turned with a tap; a place counts only if nothing else stands there and the family can still get to the armchair and the table. Every activity asks `AT`, `rel` and `before` where its thing stands, so nothing is tied to one spot. Paper, floor and rug are bought, kept in `rec.room`.
- The living room and the first corridor look like the real flat: dark grey walls (`grey`), wide grey-beige laminate (`laminate`), both drawn after a photo from the owner. The brown ovals and the finger parquet are still there for nothing.
- `folk.js`, the family awake: dozes, reads the paper, drinks tea, looks at a phone; gets up, goes out past the camera, and somebody else comes in. Mother brings a glass of tea for the player (tap to drink), the daughter kneels down and strokes Muffin, the paper gets lain on. People walk by measured joint angles (`WHIP`, `WKNEE`, `WANK` in people.js), as far per stride as the feet really go. Their own way-finding keeps away from furniture and from Muffin. What they say stands over their head (`#talk`).
- Light through the window: gone. The owner found the beams too strong, and the faint ones looked like haze.
- `flat.js` is the real living room, drawn by eye after photos from the owner (the photos themselves are not in the repository and nobody in them is shown): off-white corner sofa under the window, dark curtains with white net, the round grey table that slides over the seat, walnut cabinet with the television, the tall plant, black radiator, black lamp with amber bulbs, white mouldings. `SEAT`, `LAP`, `COUCH`, `TV`, `LAMP` say where things are for everybody else.
- `telly.js`: five channels, a tap changes them; the weather channel tells what `clock.js` has outside. Muffin watches, bats at birds and fish, and sits down in front of the screen, which is commented on from the sofa.
- What was saved about furniture is checked against the new room when it is loaded; what no longer fits goes back to its first place.
- `seek.js`: hide and seek, eight places. There is always a bit of her left over: ears, tail, two eyes in the dark. The body stands inside a wall or a piece of furniture. The family knows where she went: a tap on them is a hint. Five finds a day are paid.
- Real measurements (the owner: "everything is badly out of proportion"). A person of 2.9 units is 1.70 m, so 1.7 units are a metre. Muffin sits 57 cm tall (`SIZE` .66; `K` and `Q` turn older distances into his), everything that belongs to him is scaled by `Q` (`SC`), sofa, table and ceiling are measured for people (`TOP`, `TABLE_TOP`, `SITS`). Muffin is a tom; older comments still say "she".
- The room camera: see section 19 (it used to follow Muffin through a long lens, looking almost level; hide and seek still has it, `VIEW`).
- The bar is two low rows: five signs that are their own gauges, and Eşya, Dolap, the ticket "Koş", Görevler, Günlük. The line above it says what is going on and carries a button when there is something to do (`TODO`). The corridor of the day is gone, and since COURSE 20 its rules too.
- Visits (`guest.js`, `packVisit` in race.js): `#v=` brings somebody's Muffin to the door: name, hat, weight, a thing from finds.js. He is a second cat with his own way-finding; noses first, then the present, then chases, boxing, naps side by side. Seeing him off makes a `#b=` link that brings the sender 60 pillows and something for the shelf. Every id counts once, five a day.
- Album: a portrait through a long lens (`snapPhoto`), the last twelve kept small in the browser, one of them can hang in the frame on the wall.
- `glass.js`, `days.js`: rain and snow on the window (same weather as clock.js and the television), and feasts: a card with a present once, decorations all day, the family has something to say about it. The religious feasts of 2027 are entered, later ones are computed and may be a day off. A birthday for Muffin is missing: the owner has not said when it is.

## 17. One corridor (28 December, night, COURSE 20)
The owner: "change the corridor to this theme as well, only a corridor, I don't want the other parts." Kitchen, bathroom, nursery, dark room and roof are gone, with their rules, furniture, music and sky. Wherever older sections speak of them, this one counts.
- The run happens in the hall of the same flat as the living room: grey walls, laminate, white mouldings and doors, dark curtains with net, walnut, black lamps with amber bulbs. `bird()` (the plant) and `windowParts()` in props.js are used by both.
- What changes on the way is the light. `THEMES` are four hours of the day; a run starts at the hour it is (`startAt`), and every 65 m on the display it is a little later, in the windows too (`bay()`).
- In the way (`BIG`, `LOW`): plant, laundry basket, tower of toilet paper, water bottle, suitcases; newspapers, cushions, tea tray, towels; rolled carpet, washing line, robot. To run on: the white sofa and the walnut cabinet. Plants stand only in the way, never along the wall, so that nobody dodges a decoration.
- `MOODS`: past 200 units each stretch leans to one kind of piece (furniture, robots, zigzag, holes, combinations). That is what the rooms were good for. Tuned with tests/people.mjs to the difficulty of COURSE 19: half of the good players get to about 300 m, one in ten past 620 m (before: 714 m).
- Fewer things to draw than before: 188 000 triangles on average (210 000), 29 textures (43).

## 18. Company, happiness, the slipper (28 December, late)
The owner: others should come in now and then so that nobody sits there alone; Muffin has to be able to be unhappy, with a bar; a slipper to smack him with; when he is very unhappy he leaves and everything is lost, that keeps it balanced; the tea floated and things sat oddly in people's hands; the cardboard box is clutter; and he should break things that were bought, so that there is a reason for the slipper and a reason to go on earning pillows.
- `folk.js`: three people, each with a script of their own, and a `director` who decides who comes and goes. Mostly two, now and then three, hardly ever one. `SEATS`: middle (where the lap is), left, the side of the long end. Only one is on their feet at a time (`mover`), and only that one stands in `her`, the group that throws a live shadow; the seated ones have groups of their own. `TALKS` are little conversations, they look at each other for it. On weak phones two at most.
- Hands: `reach` sends the hands to where they should be, the pose is taken, `carry` puts things where the hands really are (`palm`, `mouth` in people.js). Nothing is placed in the air any more. The tea glass is as big as a real one and leaves its saucer for every sip.
- Happiness (`hap` in pet.js, 0 to 100, the heart in the head of the screen): drifts to where the needs are, rises with every kindness (`cheer`, `stroke`), a smack costs 12. From 75 on 25 % more pillows, from 50 on 10 %, below 30 25 % less, and he mopes. At 10 he packs; two days like that, or one more smack, and he is gone with everything that was earned. Nobody there at all: gone after three days, as before. Fed but never played with: after four.
- The slipper lies on the rug. `slap()` in home.js: up, down on his behind, he jumps, hisses, sulks. It hurts his pride only. The family takes his side, unless he was caught in the act (vase, furniture): then it costs 3 and is never the last straw.
- Breaking things (`FRAIL`, `DO.wreck`, `room.prey` in main.js): not within half an hour of buying something, then every four hours or so of looking in, more often when he is unhappy, less often when he is happy. A warning, about ten seconds, then it lies in pieces. The slipper saves it, so does a toy held out to him. Mending costs a twelfth of the price (`mending`). If he is unhappy (below 40) it can also happen while nobody is there. The fish always survive, in a jam jar.
- The cardboard box is gone; he lies in wait beside the table now.

## 19. The whole room at once (28 December, 21:00)
"There is a strange haze", "a wider view, the camera should not follow Muffin, we cannot see the others and part of the room", "the slipper is camouflaged".
- The haze: HOME_THEME had lost its `dark`, and three.js makes a missing colour white. `hue()` throws now when a colour is missing. The light from the window (beam, patch, dust) is gone as well.
- `whole()` in home.js: the room like a doll's house, from 20 units away through a long lens, always from the same place. As steep (24 to 42 degrees) as it takes to fill the space between the head and the bar (`room.area`, measured in `lifted`).
- Looking closer happens in the picture, not by moving the camera (`frameRoom` in main.js, `setViewOffset`): two fingers or the wheel, one finger moves it about; and Muffin grows under the hand that strokes him and stays where he is on the screen.
- A tap takes whatever is nearest to the finger, measured by its size; fingers cover less when things are drawn small (`reach`).
- The slipper is bigger, has a dark sole and lies on the bare floor in front of the rug. It hops when he is about to break something.

## 20. A sweep for faults (28 December, 21:15 to 22:30)
Every screen on three phone sizes, every activity close up, four hours of the day in the corridor, five corners step by step, feast days, weather, a visitor, broken things. Found and mended:
- Whoever chases Muffin was invisible when a run began straight from the room (the body had been lent to the sofa). `rush()` gives it back; tests/folk.py watches it.
- In corners the camera cuts through the walls and a black wedge showed. The ceiling's colour (`top` in THEMES) lies behind everything now.
- Leaving hide and seek in the middle of a round left Muffin inside the wall. Interrupted in his bed or in the tray, he went on walking ten centimetres above the floor.
- As long as something he had brought lay on the floor, he never came when he was called.
- The slipper could be lost when somebody called him at the same moment. A tap on the sofa sent him into the lap of whoever sat at its end; somebody could sit down on him.
- The photograph showed his back as often as not; he poses for it now (`portrait`). Speech bubbles stay off other people's faces (`tops`). Somebody who walks past right in front of a close picture is left out. Paper hats for everybody at New Year, not only for one.
- People are built while the loading page still covers everything, not in the middle of things.
- `tests/soak.py`: a hundred minutes in the room with everything at once; checks after every frame for people inside each other, things held by nobody, anybody stuck, Muffin where no cat can be.
- Stroked while he was getting down from the sofa for a close picture, he walked on at the height of the sofa: whatever comes next, he gets down first (`first` in `draw`).

## 21. Seen from the door (28 December, 21:50)
"The camera has to be lower, as if from in front, this looks like a surveillance camera."
- `whole()` in home.js: still the whole room, always from the same place, but at the height of the eyes of somebody in the doorway (4 units, 2.3 m, under the ceiling) and tilted by 6 degrees only, far back through a long lens so that the back of the room stays large. Width decides the lens; what is left of a tall screen goes to ceiling and floor (`OVER`).
- So there is a ceiling with its mouldings, the lamp hangs in the middle of the room, the shell reaches to z=17, and whoever leaves goes out to the side in front, past the edge of the picture (`door` in folk.js).
- The floor in front is part of the room now: Muffin, balls, the moth and the feather come up to `FRONT` (prey.js), called he comes there, the slipper lies there.
- The end of the aquarium faces the player: water in layers, plants, bubbles. The mirror in the floor fades towards the front, where it only showed coloured stains.

## 22. Closer (28 December, 22:10)
"Can it be closer", then "a touch further away than before the surveillance camera is enough".
- The camera stands nearer (`FAR` 13) and sees the whole room; what is shown at first is a closer part of that picture (`snug` in home.js, `frameRoom` in main.js): 6.7 units of the back wall (`FILL`; the old picture that followed Muffin had 5.2), turned a little to the sofa (`EAST`). It follows nobody.
- One finger on the floor looks to the sides, two fingers out show the whole room. Any other screen brings the first picture back.
- What Muffin uses stands inside that picture unless it was moved by hand: tower beside the television, bowl in front with him behind it so that he eats towards the player, tray by the sofa, slipper in front. The aquarium and the stove stay on the left wall, a swipe away.

## 23. Hands (28 December, 22:30)
"While stroking it zooms far too fast, no zoom while stroking", "the hands of the people go into Muffin when they stroke him".
- The picture stays where it is while he is stroked. Only two fingers change how close it is.
- `touch.js`: a hand is sent to a real point of his skin, whatever pose he is in (`cat.feel(track, side, along)`; tracks: crown, spine, belly), and lies on it by its own thickness. A stroke goes along with the hair and comes back through the air (`strokes`, `fur` in folk.js).
- On his back one hand rubs the belly, the other rests on her knee. On the lap no arm crosses the other; while he turns round to find his place the arms are open.
- Elbows go out and up while stroking (`high`), so that no forearm cuts through his head.
- tests/folk.py measures the depth of both hands and forearms against the real skin, thin and fat, kneeling and on all three laps.

## 24. His own sleep (28 December, 22:40)
"The lights must not go out when he sleeps, he should have a sleep cycle of his own, I should not put him to bed, only be able to wake him."
- Awake he gets tired within about four hours, sooner with every run; at 30 he goes to bed by himself and sleeps for an hour and a half. At night (23 to 7) he dozes off sooner and longer. That makes eight hours a day in five or six naps (`pass` in pet.js; tests/pet.mjs lives through ten days). It goes on while nobody is there.
- Not in the middle of a game, while he is stroked or held, brings something or has company (`pet.busy`).
- Woken by the button in the bar, a tap on him, a run, food or a toy; stroking lets him sleep on. Then he stays up for 18 minutes at least. Out of the first half of his sleep he gets up a little grumpy (-2 happiness).
- Sleep is no longer something he wants from the player: it is out of `want`, of `mood` and of the red warnings. The bar only shows how rested he is.
- The dark layer over the page is gone.

## 25. The iOS app (28 December, 23:00)
"The game cannot send notifications, can it?", "actually I am an Apple developer". The link stays as it is; the app is the same page in a shell (`app/`, its README says how it gets onto a phone).
- The game knows the shell as `APP` (`window.MUFFIN_APP`, made in app/native.js) and does without it in a browser: messages, share sheet, vibration, a second copy of the save.
- `remind.js` plays his life forward from the moment the game is shut and writes down what is worth a message: hungry, sulking, packed, the last six hours. One a day, two on the day he leaves, none between 22:00 and 9:30. tests/remind.mjs goes through 3200 situations.
- Asked for once, after his first meal in the app; a switch among the tasks.
- `save.js`: the whole save as one line with a checksum. "Kaydı taşı" among the tasks copies it, takes one in, and on an iPhone opens the app with it (`muffin://kayit/`). `…/3d/#tasi` opens that page directly. The album stays behind.
- GitHub builds the app on a Mac with every change in `app/`, starts it in the simulator and pushes the pictures to the branch `ios-pictures`.

## 26. Ill, into the box, to the vet (29 December, 13:17)
"He should fall ill as well, and getting him into his box to take him to the vet has to be a challenge"; "ill if his tray is not cleaned for a long time".
- One cause only: the tray. Four lumps are too many (`FULL`); the hours like that are counted (`foul`). After 9 the line under the picture warns, after 20 he is ill (`SICK`). Never cleaned from the first day that is a little over two days. Cleaning takes the danger away, but does not cure him.
- Ill: he lies about, strains at the tray, groans, walks slowly; a quarter fewer pillows; happiness sinks, but not so far that he would leave for it alone. The app says it on the telephone (`sand`, `ill` in remind.js).
- The box (`carrier.js`), three steps. Catch him: while he looks at you (the eye over his head) he is gone before you touch him; when he pretends to wash he can be caught; a treat holds him, twice. Four paws on the rim: tap them loose, all at the same time; each comes back after a moment, they shuffle along the rim, and at the last moment he catches hold once more; red rings mean he is hissing: hands off, or he scratches and all four are back. The lid: only while his head is down, then two latches. If it goes wrong it gets a little easier; every visit to the vet makes him a little cleverer (`level`).
- The vet (`clinic.js`): a room of its own, a look, a needle, a cone. 400 pillows; who has fewer pays what there is. The cone stays on for six hours, also in a run.
- `tests/vet.py` plays all of it by touch, with quick, usual and slow fingers.

## 27. An app has duties (29 December, 14:03)
"Let us set up TestFlight, then look at battery and performance; now that it is an app we have to be serious about such things."
- Battery (`pace.js`, `howOften` in main.js): 60 pictures a second in a run and whenever something moves fast or a finger is on the glass; 30 while he sits, sleeps, washes; 10 to 15 behind a page that covers the room; screens that beat 120 times are not followed. Whole beats only. The quality control judges the phone only at full speed.
- Sound: muted means that nothing is played and the sound hardware sleeps; other people's music goes on (`ambient`).
- The family comes and goes less often; somebody walking through the room is also what costs most.
- Memory in the room: about 30 MB of pictures and 25 MB of shapes. Start: under a second here, two and a half on a processor a quarter as fast.
- A call or the control centre over the game pauses the run (`appStateChange`), swipes from the edge belong to the game first.
- Challenge and visit links: the browser on an iPhone offers "Uygulamada aç" (`muffin://c/…`, `v`, `b`).
- About page: version, privacy, licences (`licences.js`). Privacy page: `docs/gizlilik/`. Faults are kept on the phone (title held for a second shows them), nothing is sent.

## 28. The ranking (29 December, 15:02)
Game Center, no server of ours. One list (`com.ekursoft.muffin.puan`), shown on a page of our own: this week and all time, everybody who has the app. In TestFlight that is the friends. After a run: how he stands this week and how far away the next one is; nothing is claimed that the list does not say. Apple's sign-in page comes up only when somebody presses "Giriş yap". Only in the app; the browser has the challenge links. Tests: `tests/ranks.mjs`, `app/test.py` with a stand-in.

## 29. The first visit (29 December, 16:10)
"People who install it need an introduction, it should teach by making them tap; in the first run hints like up to jump, down to duck. Only at the very beginning."
- In the room Muffin speaks himself, one thing at a time, and a frame shows where: stroke him, his hunger, a meal, run. Nothing else reacts until it is done (the bubble shakes its head); "Atla" leaves it. When he comes home from the first run: what pillows are for, what he needs every day. `rec.seen.intro`: 1 after the first part, 2 after both. In the app also "Kaydım var" (the save from the browser), and the question about notifications waits for the end.
- The first run (`lesson.js`, no drawing in it): always the same corridor, a basket, a rolled rug, a washing line, a corner. In front of each the time slows down and stands still until the right swipe comes; a wrong one does nothing. So a beginner cannot fail before he knows all four. Afterwards the clock takes four seconds to get back to its pace. No challenge can be sent from this run, because its corridor is not made from a seed.
- By a friend's challenge: first the lesson, then the race; Muffin introduces himself when they come home.
- Left in the middle: it is offered again, up to three runs. Who has played more never sees any of it. Görevler → "Nasıl oynanır" repeats it.
- `tests/lesson.mjs`: 600 players who swipe at random, none of them touches anything. `tests/first.py`: a first visit by touch on three screens, skipping, leaving, a challenge, at night. The random player of `tests/monkey.py` is a newcomer once as well.

## 30. Glass (30 December, 01:33)
"Let us make the bottom bar in Apple's glass design, like this it looks awful, crowded and coarse."
- The black band is gone, the room goes down to the edge of the screen. On it float: four doors in one piece of glass, the run in a piece of its own, and above them five dials without words (white, or dark by day; only what he lacks takes a colour). The record moved from the button into Görevler. Every sheet that opens at the foot of the room (things, wardrobe, food, comb, toys, sand, tricks, hide and seek, the box) is a larger piece of the same glass, always smoked. Buttons are round everywhere.
- `src/lens.js` draws the glass into the picture: it copies what lies behind (only that part), bends it at the rim, frosts it a little, splits the colours at the edge, lights the edge from above. A style sheet only blurs on an iPhone, that is why. The page says where the pieces are (`panes()` in main.js), the letters stay page. A finger lights it up.
- It looks how bright it is behind it (one line of pixels, read without waiting): light glass with dark letters by day, smoked glass with white letters in the evening (`body.day`).
- Standing still, only every fourth picture is copied; while the camera moves, every one.
- Weak phones, phones that refuse the copy and phones that copy nonsense get plain panes from the style sheet (`body.flat`, `body.weak`).
- The lost picture (30 December, night): in the simulator the room stayed black once. Not the glass: the same is in the record of a build from before it (f937031), three of twelve runs, and 35 openings in Safari with parts of the glass left out (`tests/apple.py`, `.github/workflows/glass.yml`) lost none. What was missing: a picture lost in the first seconds, when half of the game is not built yet, left it black. Now it begins again by itself, the second time without the drawn glass for a week (`muffin3d_plain`), three times at most. `tests/lost.py`.

## 31. First words from the friends (30 December, 09:50)
"Do not start the race all of a sudden, let us have a second or two to understand that it has begun, I died two or three times at once." Measured over 400 corridors: the first thing in the way came 1.1 s after the start.
- He lies in wait and wags (1.7 s, 1.1 s when one goes again), the camera a little closer; "Hazır…", then "Koş!" and he is off, the clock at two thirds of its pace for the first second and a half. A swipe starts him at once. After a pause 0.9 s. Nothing in the rules changed (`wait`, `lurk()`, `dash()` in main.js hold the clock, not the sim), so challenges stay valid.
"To the right of the 2 there is something, at 1 and 0 as well" (the countdown of hide and seek): the digits of Shrikhand reach out of their box and Safari only wipes the box. The box is now as wide as the screen.

## 32. "And it stutters horribly" (30 December, 10:03)
The numbers from his phone (13 Pro Max, app build 5): the run 60 a second, but the room 17 late pictures in 24 seconds, the longest 111 ms.
- The glass asked in a rhythm how bright it is behind it. On an iPhone the drawing happens in another process, and every question waits for everything that is still to be drawn. Now it asks when the light or the floor is a new one (`ask`, `measure()` in lens.js), and the test of the copy happens once in a visit, not with every sheet.
- Taking the picture behind the glass interrupts the drawing. `stirs()` in main.js says how often it is needed: every picture while the view moves, every second one with Muffin behind it, every fourth while something is going on, otherwise once in three seconds.
- The television was painted by the graphics chip and fetched back eight times a second; now the processor paints it (`willReadFrequently`).
- The work for the first run (floors, fur, shaders) went on while a finger was on the room. Half a second of it now happens under the first page, the rest only while the room is drawn at half speed.
- The page with the numbers says what the late pictures of the room had to do ("geciken/toplam: cam 0/12, televizyon 1/90 …"), so the next guess is not a guess.

## 33. "Still not as smooth as I want" (30 December, 10:41)
His numbers after 32: room 4 late in 7 seconds, longest 53 ms. The telling part is the "7 seconds": only pictures at full pace were counted, and he had been there far longer. Two and a half seconds after the last touch the room went down to 30 a second to save the battery (29 December), and that is what he saw.
- The room and every page that lets it show run at 60. Only after 40 seconds without a touch, with nobody moving, 30.
- 60 is the ceiling here: Safari and the web view of an app hold every page at 60, also on a 120 Hz screen.
- In the run 2.4 % of the pictures are late, at sharpness 1.5 as well as at 1.8, with 3 ms of our own code. To find out why, the page with the numbers has a button "Telefonu ölç" (`measure()` in main.js): how even are the beats with nothing drawn, and what does a picture cost with and without glass, mirror, shadows, fur, half the pixels. Nothing is saved while it measures.

## 34. "The room is fine, but the corridor is not 120" (30 December, 10:56)
- Measured here (`frame()` fed with exact beats, camera and cat compared from picture to picture): the way per picture is even, median deviation 0 %, at 60 and at 120. So what he sees is the 60 itself: at 30 units a second everything near the edge jumps half a unit from picture to picture.
- The run now follows a screen of 120 where the browser hands its beats to the page (`Pace.fast`, `hurry()` in main.js): Android browsers do, Safari on an iPhone only with the switch "Prefer Page Rendering Updates near 60fps" off. A second `Quality` with the beat of 120 looks for the sharpness that holds it (1.2 to what the phone has at 60); if none does, the run is back at 60 for a day. The room stays at 60.
- The app cannot: Apple's web view is held at 60 and there is no public switch.

## 35. What the phone said (30 December, 11:40)
"Telefonu ölç" on his 13 Pro Max: a picture of the room 19.7 ms (more than the 16.7 there are), without fur 2.9; the run 9.3 ms, standing still 0 late of 220; nothing drawn at all 5 late of 213, so a few are Safari's own.
- Everything dear hung on Muffin's bones: they were sent in every pass and in the middle of it, which makes the chip put half a picture aside. Once per picture now, before the first pass (`bones.js`).
- three.js worked out shader texts again up to fifty times a picture whenever a material changed between one thing and a row of things; that was half of the garbage of a run. It remembers now (`build.mjs`, `quick`).
- The mirror on the floor shows four layers of fur instead of all.
- The measurement has a line "koşu, gerçekten": the run as it really goes on.

## 36. Native (30 December, 11:43)
His decision: the iPhone app becomes Swift and Metal, no web page inside. The web version stays for everybody else. See `native/PLAN.md`.
