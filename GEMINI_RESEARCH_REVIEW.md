# Little Garden: Gemini Araştırma Raporu Değerlendirmesi

**Kaynak:** `Little Garden Oyun Tasarım Denetimi.pdf` (32 sayfa, 25 Aralık 2026)
**Durum:** Tamamı okunmuş ve mevcut proje yönüyle karşılaştırılmış tasarım değerlendirmesi.
**Kapsam:** Bu belge araştırma bulgularını, 36 önerinin kararlarını ve mevcut issue/PR bağımlılıklarını kaydeder. Tek başına kodlama izni veya özelliklerin uygulanmış olduğu anlamına gelmez.

> **Ürün sınırı:** Little Garden yalnızca tek bir kişiye hazırlanmış özel yılbaşı hediyesidir. Public-release oyunu değildir ve asla public release hedefi olmayacaktır. Bu kural tüm önerilerden üstündür.

## 1. Kaynak ve okuma kapsamı

PDF'nin 32 sayfasının tamamı incelendi:
- s. 1–8: proje/teknik denetim, sistem envanteri, ekonomi ve süre hesabı, belge çelişkileri, ilk puanlama.
- s. 9–11: 12 eksenli değerlendirme, 10 temel problem, korunacak güçlü yönler.
- s. 11–24: 14 kategoride Ö1–Ö36 özellik önerileri.
- s. 24–27: sistemler arası canlılık ilkeleri, prosedürel ses yaklaşımı, 5/15/30 dakikalık oturumlar ve üç katmanlı oynanış döngüsü.
- s. 28–31: P0/P1/P2/P3/FINAL iş paketleri, bağımlılıklar, kabul ölçütleri ve final sanat yönü.
- s. 32: raporun sonucu ve önerilen karar sırası.

Rapor, kendi beyanına göre eski `main` dalındaki 131 commitlik görüntüyü incelemiştir. `GAME_VISION.md`, `CORE_GAMEPLAY_DESIGN.md`, `WORLD_INTERACTION_DESIGN.md` ve bazı kod/CSS bölümleri o incelemede erişilebilir değildi. Bu nedenle raporun uygulama durumu ve issue/PR durumuna ilişkin ifadeleri tarihsel anlık görüntüdür; bugünkü durum için kanıt sayılamaz.

## 2. Ana teşhis ve değerlendirme

Raporun ana tezi: temel açık teknik altyapıdan çok, eylemlerin birbirine bağlanması ve mevcut içerik tamamlandıktan sonraki anlamlı oynanışın zayıf kalmasıdır.

Bu teşhis, 25 Aralık'ta onaylanan mevcut yönle uyumludur:
- Küçük ama derin, tutarlı ve kişisel bir bahçe.
- Bahçe tasarımı, bahçıvanlık ve bahçede yaşama birbirinden kopuk olmayan üç sütun.
- Eylemlerin anlık ve kalıcı dünya karşılığı olması.
- Gölet, kulübe/veranda, kedi, hava ve bitkiler arasında ölçülü sistem bağları.
- Yeni içerik yığmak yerine başlangıçtaki altı çiçeğe daha fazla karakter kazandırmak.

Raporun 12 eksenli puanları tarihsel tasarım değerlendirmesidir, nesnel kalite ölçümü veya güncel build kabulü değildir:
- Oynanış derinliği 4,0/10; tekrar oynanabilirlik 3,5/10; oyuncu inisiyatifi 5,0/10; dünya atmosferi 5,5/10.
- Çevresel canlılık 4,5/10; bahçıvanlık derinliği 3,5/10; kişiselleştirme 4,0/10; keşif 4,0/10.
- Duygusal bağ 7,5/10; UX 5,0/10; oyun hissi 4,0/10; sistem bütünlüğü 6,0/10.

Bu puanlar, raporun eski kod kesitleri ve erişemediği dosyalar dikkate alınarak yalnızca başlangıç teşhisi olarak tutulur. Güncel durum yeniden denetlenmeden tekrar puanlama yapılmış gibi sunulamaz.

## 3. Korunacak mevcut temeller

Raporun s. 11'de özellikle korunmasını istediği ve proje kararlarıyla örtüşen ilkeler:
- Tek para birimi Yaprak.
- Cezasız bekleme: bitki çürümesi/ölümü, kedi açlığı, seri/streak ve yokluk cezası yok.
- IndexedDB v2, eski kayıt migrasyonu, localStorage yedeği ve doğrulanan JSON içe/dışa aktarma hattı.
- Sıfır CDN, sıfır analitik/telemetri ve özel mektubun yerel kalması.
- 2.5D split-pass derinlik sözleşmesi; görsel katman mantıksal dünya/occupancy kurallarını değiştirmez.
- Altı farklı çiçeğin keşfiyle küçük çayır uzantısının açılması.

Bunlar rapor önerileri uğruna yeniden tasarlanmayacak. Kalıcı veri değişikliği ancak açık migration, eski kayıt ve JSON yedek uyumluluğu, geri dönüş planı ve test kanıtıyla yapılabilir.

## 4. Ö1–Ö36 öneri kararları

Karar etiketleri:
- **Kabul (tasarım yönü):** Fikir mevcut vizyonla uyumlu; kapsamı ayrıca netleştirilmeden uygulama başlamaz.
- **Değiştirerek kabul:** Çekirdek fikir yararlı, rapordaki uygulama biçimi daraltılmalı/değişmeli.
- **Ertelendi:** Final sanat/sonraki aşama veya başka bir bağımlılık beklenmeli.
- **Zaten var / önce doğrula:** Benzer temel mevcut veya ilişkili issue/PR bulunuyor; yeniden geliştirme açılmaz.
- **Reddet:** Ürünün sakin, küçük ve cezasız karakterine aykırı ya da gereksiz karmaşıklık.

### Bahçıvanlık

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö1 | Eşlikçi çiçek uyumu | Değiştirerek kabul | Belirli ikililer görsel uyum ve aralıklı polinatör ziyareti yaratabilir. Sayısal hız bonusu/optimizasyon zorunlu değil; yanlış eşleşmede ceza yok. |
| Ö2 | Doğal mikro iklim bölgeleri | Değiştirerek kabul | Gölet, güneşli yatak ve kulübe gölgesi gibi yumuşak tercihler olabilir. Her çiçek her yerde yetişebilmeli; katı ekim kısıtı, bakım zorunluluğu veya gizli sert ceza yok. |
| Ö3 | Görsel sulama halkası ve sabah çiyi | Değiştirerek kabul | Sulamanın dünya üzerindeki görünür karşılığı değerlidir. Mevcut PR #158 ile gelen toprak/sulama yaşam döngüsü tekrar yapılmayacak; yalnızca eksik kalan kısa, hafif görsel geri bildirim ayrıca doğrulanacak. Reduced-motion karşılığı statik olmalı. |
| Ö4 | Yatak hafızası ve çiçek karakter kartları | Değiştirerek kabul | Tek dokunuşla son türü yeniden ekleme gibi küçük kolaylık ancak gerçekten ihtiyaç varsa. Altı çiçek için uzun botanik ekranları ve yeni karmaşık kayıt alanları oluşturulmayacak. |

### Bahçe düzenleme

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö5 | Akıllı yerleştirme önizlemesi, Undo ve güvenli taşıma | Zaten var / önce doğrula | #143, #150, #152 ve açık PR #160 kapsamıyla çakışır. Tekrar iş açma yok; PR/issue kabul ölçütleri ve cihaz kanıtı kontrol edilerek eksikler mevcut işlerde kapatılacak. |
| Ö6 | Doğal bordür ve yatak kenarı stilleri | Ertelendi | Az sayıda, sade seçenek ileride değerlendirilebilir; terrain/autotile ve üretim görselleri FINAL aşamasına kadar yapılmayacak. |
| Ö7 | Sıcak Köşe kümelenmesi | Kabul (tasarım yönü) | Bank, fener ve saksı gibi yakın nesneler anlamlı bir dinlenme köşesi oluşturabilir; sayısal puan değil görsel atmosfer ve kedinin olası tercihi. Komşuluk hesabı yalnızca yerleştirme/taşıma sonrası çalışmalı. |
| Ö8 | Basamak taşı patikası ve çiçekli saksı sergisi | Değiştirerek kabul | Patika bağlantısı ve saksı sergisi hoş; hasat edilmiş çiçek için ayrı envanter/taşıma/kayıp riski yaratacak sistem eklenmeyecek. Önce mevcut saksının rolü ve veri modeli doğrulanmalı. |

### Dünya etkileşimi

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö9 | Yaşayan kulübe, veranda ve kuş evi | Değiştirerek kabul | Akşam pencere ışığı ve kuş evine küçük tepki, dünyayı yaşatır. Duman/ses gibi ayrıntılar ikincil; önce güvenli dokunma alanları ve temel etkileşim. |
| Ö10 | Bahçe kemeri ve çayır geçiş ritüeli | Değiştirerek kabul | Çayırın ilk açılışı tek seferlik, zarif bir an olabilir. Final sanatına bağlı yaprak/sprite gösterisi ertelenir; açılışın tekrar oynatılmaması gerekir. |
| Ö11 | Dekorasyonların doğrudan dokunma tepkileri | Değiştirerek kabul | Her nesneye mini oyun eklenmez. Fener aç/kapa, bankta kısa mola, yün topu itme gibi az sayıda rolüne uygun tepki seçilir. |

### Kedi

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö12 | Favori Köşe Hafızası | Kabul (tasarım yönü) | Kedi oyuncunun kurduğu köşeleri zamanla tercih edebilir; tercih olasılıksal olmalı, kediyi tek noktaya kilitlememeli. Sayaç, sevgi azalması veya bakım zorunluluğu yok. |
| Ö13 | Gölet kıyısı merakı ve bankta uyuklama | Kabul (tasarım yönü) | Gölet ve yerleştirilen bank ile kedi arasında sıcak bir bağ kurar. Bank kaldırılırsa kedi güvenli yürünebilir noktaya dönmeli. |
| Ö14 | Yavaş göz kırpma ve parmak takip anı | Değiştirerek kabul | Yavaş göz kırpma/kulak hareketi uygun. Parmak takibi kamera pan hareketiyle çakışabileceğinden şimdilik kapsam dışı; yakınlık ve giriş ayrımı kanıtlanmadan eklenmez. |

### Gölet

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö15 | Dokunulabilir su halkaları ve yağmur damlaları | Kabul (tasarım yönü) | Gölet için ilk ve en değerli etkileşim. Halka sayısı sınırlandırılır; yağmur otomatik damlaları seyrek olmalı; dokunma alanı kıyı öğeleriyle çakışmamalı. |
| Ö16 | İki küçük balık ve sazlık hareketi | Değiştirerek kabul | Az sayıda, sakin, yalnızca atmosfer amaçlı balık ve rüzgârla hareket eden sazlık düşünülebilir. Besleme, yakalama, ölüm veya bakım mini oyunu yok. |
| Ö17 | Kıyı köşesi düzenlemesi | Değiştirerek kabul | Birkaç doğal kıyı öğesi yeterli. Göletin dokunma alanını veya kedi/yaya erişimini kapatmamalı; dev dekor kataloğuna dönüşmemeli. |

### Doğal yaşam

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö18 | Arılar ve ek kelebek renkleri | Değiştirerek kabul | Çiçek uyumu ve açmış tür çeşitliliğine bağlı, az sayıda polinatör. Yakalama/koleksiyon görevi yok; ekranda canlı kalabalığı sınırlandırılır. |
| Ö19 | Zamana bağlı kuşlar ve ateş böcekleri | Değiştirerek kabul | Sabah kuşu ve akşam ateş böceği atmosferi olabilir; saat kaçırma cezası veya her zaman diliminde yeni içerik zorunluluğu yok. |
| Ö20 | Dört hava durumunun çevresel kimliği | Kabul (tasarım yönü) | Sunny/cloudy/rainy/foggy durumları gerçekten mevcutsa ışık, su, bitki ve kedi tepkileri tutarlı olmalı. Önce kod ve cihazda dört durumun güncel varlığı doğrulanmalı; sis/karartma okunabilirliği bozmamalı. |
| Ö21 | Opsiyonel mevsim tonu (#144) | Ertelendi | #144 ve mevcut tasarım kararı sahibin açık seçimine bağlı. Otomatik takvim/mevsim simülasyonu yok; onay verilmeden uygulanmayacak. |

### Keşif ve koleksiyon

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö22 | Çevredeki küçük doğal detaylar | Değiştirerek kabul | Mevcut mantar/eğrelti/kemer gibi unsurlara az sayıda bağlamsal tepki olabilir. Her dokunuş koleksiyon maddesi veya ödül olmayacak. |
| Ö23 | Nadide atmosfer anları | Kabul (tasarım yönü) | Yağmur sonrası gökkuşağı veya fener altında uyuyan kedi gibi az sayıda, kaçırma cezası olmayan sürpriz. Test edilebilir tetik koşulları olmalı; koleksiyon şişirilmemeli. |
| Ö24 | İki sekmeli Bahçe Kitabı | Değiştirerek kabul | Çiçekler ve seçili anılar ayrımı ancak mevcut koleksiyon gerçekten kalabalıksa yapılır. Eski WORLD_DISCOVERIES ID'leri ve mevcut kayıtlar korunur; 10–12 kart üst sınırı katı hedef değil, sadelik ilkesi. |
| Ö25 | Anı kartında tarih ve hatırlatma | Ertelendi | Kişisel hatıra değeri var, ancak önce hangi anıların kaydedileceği belirlenmeli. Tarih geri alma/zaman dilimi sapmaları ve yedek migrasyonu çözülmeden kalıcı alan eklenmez. |

### Ses ve atmosfer

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö26 | Dosyasız prosedürel Web Audio doğa katmanı | Değiştirerek kabul | Teknik araştırma adayı; ilk sürümde sürekli ses motoru yerine kısa, seyrek rüzgâr/yağmur/su efektleri. Varsayılan kapalı, ayrı ortam/SFX kontrolü ve iOS Safari/arka plan/pil testleri şart. |
| Ö27 | Malzeme ve etkileşim duyarlı mikro SFX | Kabul (tasarım yönü) | Var olan altı temel SFX'i tekrarlamadan, yalnızca eksik ve anlamlı eylemlere kısa ses. Eşzamanlılık/temizlik sınırı ve varsayılan sessiz/kapalı tercih korunur. |

### Arayüz ve kullanım

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö28 | Bağlamsal dokunma menüsü ve “Dükkan/Yerleştir” ayrımı | Değiştirerek kabul | Etiket belirsizliği giderilmeli; bağlamsal aksiyonlar gerçek mobil kullanım testiyle tasarlanmalı. Mevcut toolbar körlemesine kaldırılmayacak; bahçe görünürlüğü öncelikli. |
| Ö29 | Alıcı/sahip modu ve mektup güvenliği | Zaten var / önce doğrula | #156 ve mevcut local-only mektup güvenliği kurallarıyla birlikte incelenir. Alıcı tarafında düzenleme/sıfırlama görünürlüğü kesin test edilmeden yeni bir mod icat edilmez. Mektup metni repo, log veya JSON yedeğine girmez. |
| Ö30 | Akıllı Service Worker yedek dönüşü ve güncelleme şeridi | Zaten var / önce doğrula | #151/#157 ve güncel SW v31 davranışıyla yeniden denetlenir. HTML dışı isteklere HTML fallback, zorla reload ve kurulu PWA güncellemesi gerçek cihazda test edilir; raporun v30 bulgusu güncel gerçek sayılmaz. |

### Oyun hissi

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö31 | Hafif prosedürel parçacık havuzu | Ertelendi | Oyun hissi için uygun olabilir ama özel görsel efekt üretimi final sanat sınırına ve reduced-motion/performance kabulüne tabidir. Şimdilik gameplay-first işlerinin önüne geçmez. |
| Ö32 | Büyüme açılışı, yerleştirme oturması ve hafif haptik | Ertelendi | Animasyon cilası final aşamasında. Haptik opsiyonel ve destek yoksa sessizce atlanmalı; hareket çok hafif olmalı. |

### İlerleme

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö33 | Dört Bahçe Projesi | Kabul (tasarım yönü) | En güçlü uzun vadeli önerilerden. Kulübe girişi, gölet kıyısı, sıcak dinlenme köşesi ve çayır düzeni gibi açık uçlu sonuçlar; görev sayacı değil, oyuncunun kendi tasarımı. Her proje birden fazla geçerli çözümü kabul etmeli. |
| Ö34 | Yaprak sönümleme için kürasyonlu köşe ince ayarları | Ertelendi | Büyük dekor kataloğu yerine az sayıda yüksek değerli varyant fikri korunur. Final görsel aşamasına kadar sprite/asset çalışması yok; ekonomi ve gerçek ihtiyaç önce doğrulanır. |

### Kişisel ve duygusal dokunuşlar

| ID | Öneri | Karar | Proje kararı |
|---|---|---|---|
| Ö35 | Zarf açılış ritüeli ve ikinci kişisel not | Değiştirerek kabul | Zarf açılışının küçük ritüeli düşünülebilir. İkinci not yalnızca hediye sahibinin yazdığı/yerel olarak ayarladığı içerik olabilir; repo, JSON yedek ve loglara asla girmez. İçerik boşsa özellik görünmez. |
| Ö36 | Cihaz içi PNG anı kartpostalı | Ertelendi | Hoş bir isteğe bağlı hediye ayrıntısı; çekirdek oynanıştan sonra. Mektup metni kesinlikle karta dahil edilmez; cihazda dosya kaydetme davranışı fiziksel cihazda sınanır. |

## 5. Raporun sistemler arası canlılık modeli

Raporun s. 24–27'deki en güçlü katkısı tek tek özelliklerden çok, küçük bir olayın birkaç sistemi anlamlı biçimde etkilemesi fikridir.

Örnek yağmur zinciri:
- Toprakta görünür nem izi.
- Gölette seyrek su halkaları.
- Kedinin uygun sığınağa yönelmesi.
- Kulübe ışığının yağmurlu atmosferle daha sıcak görünmesi.
- Kullanıcı açtıysa kısa yağmur/su sesi.

Örnek bahçe kompozisyonu zinciri:
- Oyuncu bir bank, fener ve saksı yerleştirir.
- Bu alan görsel olarak dinlenme köşesi olur.
- Kedi zaman zaman o köşeyi seçebilir.
- Oyuncu sonucu dünyada gözlemler; puan/ödül zorunlu değildir.

Örnek çiçek zinciri:
- Çiçek türü ve komşuluk tercihi görsel ipucu sağlar.
- Uyumlu gruplar seyrek polinatör ziyareti çekebilir.
- Bu ziyaretler zorunlu koleksiyon veya bakım üretmez.

Bu zincirler hedef tasarım örnekleridir. Kodda var oldukları iddia edilmez. Birbirine bağlanan sistem sayısını artırmak tek başına kalite değildir; her bağ sakin, okunabilir, performanslı ve cezasız olmalıdır.

## 6. Oynanış döngüsü ve oturum ölçütleri

### Üç katmanlı yumuşak döngü
- **Mikro (10 sn–3 dk):** Bahçeyi gözlemle, bir nesneye/çiçeğe/gölete/kediye dokun, anlamlı bir yanıt gör.
- **Mezo (4 saat–4 gün):** Çiçek seç, yatağı/kompozisyonu düzenle, büyümeyi izle, hasat et ve kendi bahçe köşeni geliştir.
- **Makro (haftalar–aylar):** Bahçenin kişisel karakter kazanması, açık uçlu Bahçe Projeleri ve az sayıda seçili anı.

Makro döngü günlük giriş, seri, kaçırılan etkinlik, ikinci not veya PNG kartpostal zorunluluğuna bağlanmaz. Ana motivasyon bahçeyi merak etmek ve sahiplenmektir.

### 5/15/30 dakika kalite kontrolü
- **5 dakika:** Oyuncu tek bir küçük eylem yapıp görünür bir karşılık alabilmeli; görev penceresi veya zorunlu bildirim olmamalı.
- **15 dakika:** Oyuncu bahçe kompozisyonunu değiştirebilmeli ve dünyanın/kedinin buna verdiği tepkiyi izleyebilmeli.
- **30 dakika:** Bahçeyi gezmek, küçük keşifler ve kişisel alanlarda vakit geçirmek mümkün olmalı; oturum görev listesi veya yeni sistemlerle doldurulmamalı.

Raporun oturum senaryolarındaki balık, arı, bankta uyuma, ikinci not ve diğer zincirler varsayımsal örneklerdir; kabul edilmiş implementasyon olarak görülmez.

## 7. Güncel depo işleriyle eşleştirme

Raporun eski PR/issue anlık görüntüsü güncel proje takibinin yerine geçmez. Mevcut ROADMAP ve GitHub kayıtları esas alınır.

| Rapor konusu | Güncel takip noktası | Yapılacak işlem |
|---|---|---|
| Geçerli yataklar ve çayır | #145, PR #158 | Tamamlandı olarak roadmap'te korunur; yeniden açılmaz. |
| Toprak/sulama yaşam döngüsü | #146, PR #158 | Tamamlandı olarak korunur; Ö3'ün eksik görsel geri bildirimi ayrı doğrulanır. |
| Dekorasyon preview/taşıma/Undo | #143, #150, #152, PR #160 | Var olan iş/PR üzerinden doğrula; kopya issue açma. |
| Kedi ve ziyaretçi tepkileri | #148, #149, PR #164 | PR durumu, mevcut kod ve cihaz kanıtı kontrol edilir; birleşmiş varsayılmaz. |
| İlk açılış/posta kutusu | #140, PR #194 | PR #194'ün gerçek kapsamı korunur; kalan mailbox keşif kabulü ayrıca izlenir. |
| Koleksiyon ve keşif | #141, #142 | Ö23/Ö24 gibi öneriler mevcut collection ID'leri ve ödül atomikliğiyle uyumlu incelenir. |
| Mektup gizliliği | #156 | Yerel mektup ve alıcı/sahip ayrımı testleri; özel içerik depoya eklenmez. |
| Save/JSON/SW ve cihaz QA | #151, #157, #4, #5; SW v31 değişikliği PR #200 | Güncel test matrisi ve cihaz kabulü; rapordaki v30 tespiti tarihsel kalır. |
| Hava/zaman/mevsim | #144 | Mevsim kararı açıkça onaylanmadan implementasyon yok. |
| 2.5D ve final sanat | #187 | Teknik mimari ilerleyebilir; üretim sprite/terrain/autotile FINAL aşamasında. |

## 8. Rapordaki P0–FINAL planının güncel yorumu

Raporun iş paketi sıralaması faydalı bir bağımlılık haritasıdır; ancak P0 paketleri otomatik olarak yeni issue veya yeni kod işi açma izni değildir.

1. **P0 güvenilirlik ve mevcut işler:** Placement (#143/#150/#152), mektup (#156), arayüz, Service Worker ve save QA (#151/#157) mevcut takip noktalarına eşlenir. Mevcut PR/issue kapsamı doğrulanır; kopya iş açılmaz.
2. **P0 görsel sulama:** #146/PR #158'in mevcut toprak ve sulama semantiğiyle farkı belirlenmeden yeniden uygulanmaz.
3. **P1 bahçıvanlık ve yaşayan dünya:** Ö1/Ö2/Ö4, Ö9, Ö12/Ö13, Ö15 ve Ö33 tasarım prototipi/bağımlılık sırasıyla değerlendirilir. Önce en küçük anlamlı dikey kesit seçilir.
4. **P1 koleksiyon ve anılar:** Ö23/Ö24/Ö25/Ö35 yalnızca collection/save/privacy sözleşmesi netleşince.
5. **P2 atmosfer ve doğal yaşam:** Ö16/Ö18/Ö19/Ö26/Ö27/Ö22, performans ve cihaz uyumluluğu kanıtıyla; içerik kalabalığına dönüşmeden.
6. **P3 ve FINAL:** Ö21/Ö34/Ö36 ile Ö6/Ö31/Ö32 final sanat/kişisel cilaya bırakılır. Terrain/autotile ve sprite üretimi erkene çekilmez.

Her iş için dört ayrı kanıt seviyesi korunur: uygulandı, otomatik test edildi, manuel test edildi, gerçek cihazda doğrulandı. CI yeşili fiziksel cihaz kabulü değildir.

## 9. Uygulama öncesi zorunlu tasarım filtresi

Yeni öneri veya iş paketi ancak aşağıdaki soruların tümüne makul yanıt veriyorsa ilerler:
1. Oyuncu hangi anlamlı kararı veriyor?
2. Bahçede gözle görülür/duyulur hangi karşılık oluşuyor?
3. Sonuç kalıcıysa kayıt ve JSON yedek uyumluluğu nasıl korunuyor?
4. Var olan bir issue/PR veya sistem bu işi zaten kapsıyor mu?
5. Küçük ve bütünlüklü bahçe vizyonuna hizmet ediyor mu?
6. Yokluk cezası, günlük görev, grind, bakım zorunluluğu veya yeni para birimi yaratıyor mu? Yaratıyorsa reddedilir.
7. Dokunmatik kullanım, reduced-motion, çevrimdışı çalışma ve performans güvenli mi?
8. Özel mektup ve kişisel içerik yerel kalıyor mu?
9. Final sanat/terrain/autotile ertelemesini ihlal ediyor mu? Ediyorsa ertelenir.
10. Özellik, tek kişilik özel hediye deneyimini iyileştiriyor mu? Public-release, pazar veya genel kullanıcı ölçeği gerekçesi kullanılamaz.

## 10. Sonuç ve sonraki işlem

Raporun en değerli katkıları:
- Bahçıvanlık kararlarına yumuşak kimlik ve komşuluk ilişkisi kazandırmak.
- Gölet, kulübe, kedi, hava, çiçek ve dekoru az sayıda anlamlı nedensellik zinciriyle bağlamak.
- İçerik sonrası boşluğu görev listesi yerine açık uçlu Bahçe Projeleri ve kişisel kompozisyonla doldurmak.
- Eylem geri bildirimini yalnızca toast değil, dünyanın görünür durumu olarak ele almak.

Raporun tamamı uygulanmayacak. Öneriler yukarıdaki karar etiketleriyle kayıt altına alınmıştır. Bir sonraki geliştirme adımı, mevcut issue/PR ve güncel kodu denetleyerek ilk küçük dikey kesiti belirlemektir. Bu belgeyi eklemek hiçbir PR'ı merge etmez, kodu değiştirmez, cihaz kabulü iddia etmez ve public-release yönü oluşturmaz.
