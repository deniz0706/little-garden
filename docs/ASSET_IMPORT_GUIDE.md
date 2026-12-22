# Little Garden görsel asset içe aktarma rehberi

Bu rehber, Google Flow / Gemini ile üretilen görselleri oyunda kullanılabilir sprite'lara dönüştürmek için hazırlandı. Kod değiştirmen gerekmez. Görsel dosyasını depoya ekleyip `assets/asset-manifest.json` içine tanımını eklemek yeterlidir.

## 1. Flow'dan görseli nasıl dışa aktarmalı?

- Mümkünse 2K PNG üret.
- Şeffaf arka plan seçeneği varsa kullan.
- Şeffaflık yoksa düz, tek renk arka plan tercih et. Sonradan arka planı temizleyip kenarlarda beyaz hale kalmadığını kontrol et.
- Nesneler birbirine değmesin ve gölgeleri kesilmesin.
- Aynı sheet'teki nesneler aynı izometrik kamera, ışık yönü ve sanat stilini paylaşsın.
- Sheet'i tek parça bahçe resmi olarak değil, ayrı ayrı kullanılabilecek nesneler koleksiyonu olarak üret.

Orijinal üretimi saklamak istersen `assets/source/` altında tut. Oyunda yüklenecek temizlenmiş dosyaları `assets/environment/`, `assets/flowers/`, `assets/cat/` veya `assets/decor/` gibi klasörlere koy.

## 2. Düzensiz sprite sheet kullanımı

Bir sheet'te ev, ağaç ve çalı gibi farklı ölçülerde nesneler varsa hepsini eşit karelere bölmek zorunda değilsin.

Örnek dosya:

`assets/environment/nature-sheet.png`

Her nesne için sheet üzerindeki kırpma dikdörtgenini tanımla:

- `x`: kırpmanın sol üst köşesinin yatay piksel koordinatı.
- `y`: kırpmanın sol üst köşesinin dikey piksel koordinatı.
- `width`: kırpmanın kaynak görseldeki genişliği.
- `height`: kırpmanın kaynak görseldeki yüksekliği.

Koordinatlar görselin sol üst köşesinden başlar. Bu değerler kaynak görselin gerçek piksel ölçüleridir.

Aynı kaynak görseli birden fazla asset kaydında kullanabilirsin. Böylece her nesne bağımsız kimliğe, boyuta ve zemin ankrajına sahip olurken dosya tek kalır.

## 3. Asset manifest kaydı

Örnek: aynı sheet'ten iki ağaç çıkarmak.

```json
{
  "schemaVersion": 1,
  "assets": [
    {
      "id": "tree_blossom",
      "src": "assets/environment/nature-sheet.png",
      "frame": {
        "x": 32,
        "y": 24,
        "width": 420,
        "height": 510,
        "count": 1
      },
      "size": [210, 255],
      "anchor": [105, 246]
    },
    {
      "id": "tree_willow",
      "src": "assets/environment/nature-sheet.png",
      "frame": {
        "x": 480,
        "y": 18,
        "width": 390,
        "height": 540,
        "count": 1
      },
      "size": [195, 270],
      "anchor": [98, 260]
    }
  ]
}
```

Yukarıdaki koordinatlar yalnızca örnektir. Gerçek sheet'in ölçülerini kullanmalısın.

### `size` ile `frame` arasındaki fark

- `frame.width` ve `frame.height`: kaynak görselde kaç piksel kırpılacağını belirler.
- `size`: nesnenin oyunda 1x zoom seviyesinde kaç piksel genişlik ve yükseklikte çizileceğini belirler.

Örnekte kaynak kırpma 420×510 piksel, oyun içi çizim boyutu 210×255 pikseldir. Bu, 2x kaynak yoğunluğu sağlar.

### `anchor` nedir?

Ankraj, nesnenin dünyaya temas ettiği noktadır. Koordinatları kırpılmış nesnenin sol üst köşesine göredir.

- Ağaç: gövdenin zemine değdiği nokta.
- Ev: yapının zemine oturduğu taban noktası.
- Kedi: patilerin yere bastığı nokta.
- Saksı: saksının alt merkezi.
- Gölet: göletin zemin üzerinde sabitlenmesini istediğin referans noktası.

Ankraj görselin ortası değildir. Büyük ağaçlarda ankraj genellikle alt kısma yakın olur. Yanlış ankraj, nesnenin zeminden havada durmasına veya toprağa gömülmesine neden olur.

## 4. Animasyon sheet'leri

Kedi yürüyüşü gibi eşit ölçülü animasyonlarda mevcut ızgara biçimini kullanmaya devam et:

```json
{
  "id": "cat_walk",
  "src": "assets/cat/cat_walk.png",
  "frame": { "width": 192, "height": 160, "count": 4 },
  "size": [96, 80],
  "anchor": [48, 68],
  "fps": 6
}
```

Kareler soldan sağa, sonra yukarıdan aşağıya okunur. `fps: 0` veya `fps` alanının olmaması statik görsel demektir. Animasyon kareleri aynı karakter ölçeğini ve aynı ayak tabanını korumalıdır.

## 5. Oyunda kullanılabilen sprite kimlikleri

Manifest'teki `id` alanı, uygulamanın tanıdığı kimlikle aynı olmalıdır.

- Zemin: `ground_grass`, `ground_edge`, `ground_path`, `ground_soil`, `ground_planted`
- Yapı ve çevre: `cottage`, `pond`, `tree_oak`, `tree_blossom`, `tree_willow`, `mailbox`
- Dekorasyon: `decor_pot`, `decor_bench`, `decor_lantern`, `decor_stepping_stone`
- Kedi: `cat_idle`, `cat_walk`, `cat_sit`, `cat_sleep`
- Çiçek: `flower_<species>_stage_<0-4>`

Çiçek türü adları: `tulip`, `daisy`, `lavender`, `rose`, `peony`, `hydrangea`.

Manifest'te tanımlanmamış veya yüklenemeyen bir sprite için oyun mevcut geçici çizimini kullanır. Bu, gerçek görselin oyuna başarıyla entegre edildiği anlamına gelmez.

## 6. Kontrol listesi

Bir sheet'i oyuna almadan önce:

1. [ ] Kamera açısı diğer asset'lerle aynı.
2. [ ] Nesnelerin etrafında kesim payı var.
3. [ ] Hiçbir nesne kadraj dışında değil.
4. [ ] Arka plan gerçekten şeffaf; kenarlarda açık renk hale yok.
5. [ ] Her kırpma dikdörtgeni doğru nesneyi içeriyor.
6. [ ] `size` gerçek oyun ölçeğinde okunabilir.
7. [ ] `anchor` zemine doğru oturuyor.
8. [ ] Dosya yolu `assets/` ile başlıyor ve büyük/küçük harfleri doğru.
9. [ ] Sprite ID uygulamadaki render slot'larından biriyle eşleşiyor.
10. [ ] Sheet gerçek telefon/tablet ölçeğinde incelendi.

## 7. GitHub'a ekleme ve doğrulama

1. Görsel dosyasını uygun `assets/` klasörüne yükle.
2. `assets/asset-manifest.json` dosyasına yeni asset kayıtlarını ekle. Aynı sheet'teki her nesne için ayrı kayıt oluşturabilirsin.
3. Değişiklikleri bir branch üzerinden PR olarak gönder.
4. GitHub Actions otomatik olarak JavaScript, manifest, görsel boyutları, şeffaflık, atlas sınırları ve regresyon testlerini kontrol eder.
5. PR birleştikten sonra Pages dağıtımı yeni asset'leri offline önbelleğe alır.

Atlas dosyası birden fazla kayıtta geçse bile uygulama görseli bir kez yükler ve service worker dosyayı önbelleğe bir kez ekler.

**Önemli:** CI'nin başarılı olması görselin sanatsal olarak iyi, izometrik olarak tutarlı veya oyunda doğru konumlanmış olduğunu kanıtlamaz. Son karar için sheet'i ve oyundaki gerçek görünümünü ayrıca incelemek gerekir.
