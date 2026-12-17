# SENG 224: Bookly Sunum ve Jüri Savunma Kılavuzu

> 5 dakikalık canlı demo akışı, slayt taslağı ve olası sorulara cevaplar. Cevaplar kodda gerçekten olanı anlatır. Hoca kodu açıp baksa da her cümle doğrulanabilir.

## Sunumdan önce (10 dakika)

1. `baslat.bat` ile backend ve uygulamayı açın. Backend penceresinde **"Bookly API çalışıyor"** yazısını görün.
2. AI anahtarı eklediyseniz aynı pencerede **"AI etkin"** yazmalı.
3. Admin hesabıyla giriş yapıp **Profil → Sistem** sekmesinde dört satırın da yeşil olduğunu kontrol edin.
4. Sınıfta internet zayıfsa: işletme fotoğrafları gelmez, kartlarda kategori ikonu görünür. Uygulama yine çalışır. AI için ise internet gerekir.

---

## 5 dakikalık demo akışı

### 1. dakika: Problem ve açılış
**Söylenecek:** *"Yerel işletmelerde randevu hâlâ telefonla alınıyor. Bu yüzden saat çakışmaları, boş kalan kapasite ve hangi yoruma güveneceğini bilememe sorunları yaşanıyor. Bookly bu üç sorunu tek uygulamada çözmeyi hedefliyor."*
**Ekranda:** Ana sayfa. Kampanya bandının kaydığını gösterin, sağ üstten koyu temaya geçin.

### 2. dakika: Keşif ve AI Concierge
**Söylenecek:** *"Kullanıcı ne istediğini günlük dille yazıyor. Backend, isteği ve onaylı işletme listesini Claude modeline gönderiyor. Model sadece listedeki işletmelerden seçebiliyor; uydurma bir işletme dönerse sunucu onu eliyor. API anahtarı yoksa kategori, semt ve bütçeye göre skor veren kural tabanlı bir yedek devreye giriyor."*
**Ekranda:** "AI Concierge'a Sor" → *"Çankaya'da 600 TL altı saç kesimi"* yazın. Başlıkta hangi modun aktif olduğu görünür.

### 3. dakika: Randevu ve çakışma kontrolü
**Söylenecek:** *"Randevu alınırken istek backend'e JWT ile gidiyor. Sunucu aynı işletme, tarih ve saat için ikinci bir randevuyu 409 koduyla reddediyor."*
**Ekranda:** Nord Atelier → Randevu Al → uzman, tarih, saat, `HOSGELDIN20` kuponu → Onayla → E-makbuz.

### 4. dakika: Roller ve güvenlik
**Söylenecek:** *"Üç rolümüz var. Parolalar bcrypt ile saklanıyor. Kayıt sırasında kimse kendini admin yapamıyor. Bir randevuyu sadece sahibi, o işletmenin sahibi ya da admin değiştirebiliyor."*
**Ekranda:** Çıkış → "İşletme sahibi olarak giriş" → İşletme paneli, gelen randevular, gelir grafiği.

### 5. dakika: Admin ve kapanış
**Söylenecek:** *"Admin, belgeleri onaylanmayan işletmelerin vitrine çıkmasını engelliyor. Sistem durumu kartı sunucu ve AI bağlantısını canlı gösteriyor."*
**Ekranda:** Admin girişi → Onay kuyruğu → bir işletmeyi onaylayın → Sistem sekmesi.

---

## 10 slaytlık taslak

1. **Kapak:** Bookly, grup üyeleri, SENG 224
2. **Problem:** Telefonla randevu, çakışmalar, güvenilmeyen yorumlar
3. **Çözüm ve roller:** Müşteri, işletme sahibi, admin
4. **Mimari:** Expo/React Native ↔ Express REST API ↔ db.json, Claude API backend üzerinden
5. **Güvenlik:** bcrypt, JWT, rol kısıtı, randevu bazlı yetki kontrolü
6. **Randevu motoru:** Çakışma kontrolü (409), erteleme, bekleme listesi
7. **AI Concierge:** İstek → katalog → model → doğrulama. Kural tabanlı yedek
8. **İşletme ve admin panelleri:** Vitrin, hizmetler, onay kuyruğu
9. **Sınırlar (dürüstlük slaytı):** Google girişi ve ödeme simülasyon, veriler örnek, db.json tek sunucu için
10. **Gelecek:** PostgreSQL, gerçek OAuth, ödeme sağlayıcısı test modu, otomatik testler

---

## Olası sorular ve cevaplar

**"İki kişi aynı saate aynı anda basarsa ne olur?"**
> `POST /api/appointments` kaydetmeden önce aynı işletme, tarih ve saatte iptal edilmemiş randevu var mı diye bakıyor. Varsa `409 Conflict` dönüyor ve uygulama kullanıcıya "saat doldu" bildirimi gösterip yerel randevuyu geri alıyor. Node.js tek iş parçacıklı ve bu kontrol ile yazma arasında bekleme yok, bu yüzden tek sunucuda yarış durumu oluşmuyor. Birden fazla sunucuya geçersek veritabanında benzersizlik kısıtı (unique constraint) gerekir.

**"Yapay zekâ gerçekten var mı, nasıl çalışıyor?"**
> Evet, AI anahtarı tanımlıysa. Backend, kullanıcının mesajını ve onaylı işletmelerin kısa bir özetini (ad, kategori, semt, puan, fiyatlar) Claude'a gönderiyor ve JSON formatında cevap istiyor. Model listede olmayan bir işletme kimliği döndürürse sunucu onu atıyor. Anahtar kod içinde değil, `.env` dosyasında duruyor ve uygulamaya hiç gitmiyor. Anahtar yoksa kural tabanlı eşleştirme çalışıyor ve bunu ekranda açıkça yazıyoruz.

**"Ana sayfadaki %97 memnuniyet gibi sayılar nereden geliyor?"**
> Ana sayfadaki hazır özetler örnek veridir. Kullanıcı yeni bir yorum yazdığında ve AI açıksa, o işletmenin yorumları Claude ile yeniden özetleniyor ve oran güncelleniyor.

**"Veriler kalıcı mı?"**
> Kullanıcılar, randevular ve hediye kartları backend'de `db.json` dosyasına yazılıyor, sunucu yeniden başlasa da duruyor. Parolalar bcrypt ile özetlenmiş olarak saklanıyor. Ölçeklenebilir bir sürüm için sonraki adım PostgreSQL.

**"Sunucu kapanırsa ne olur?"**
> Uygulama çevrimdışı demo moduna geçiyor: giriş ve randevular tarayıcıda saklanıyor ve kullanıcıya bunun bir demo oturumu olduğu söyleniyor.

**"Google ile giriş ve ödeme gerçek mi?"**
> Hayır, ikisi de simülasyon ve README'de böyle yazıyor. Gerçek Google girişi bir OAuth istemci kimliği, gerçek ödeme ise bir ödeme sağlayıcısı hesabı gerektiriyor. Mimari buna hazır, çünkü kimlik doğrulama zaten token tabanlı.
