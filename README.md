# Bookly: Yerel Hizmet ve Randevu Platformu

> **SENG 224 dönem projesi.** Müşteri, işletme sahibi ve sistem yöneticisi rollerine sahip, web ve mobilde çalışan bir randevu ve keşif uygulaması.

Bookly; kuaför, spa, atölye, oto servis gibi yerel işletmeleri keşfetmeyi, uygun saati görüp randevu almayı ve işletmenin kendi vitrinini yönetmesini tek bir uygulamada birleştirir.

---

## Hızlı başlangıç

**Gereken:** Node.js 20 veya üstü.

En kolay yol: proje klasöründeki **`baslat.bat`** dosyasına çift tıklayın. Bu dosya:
1. Eksikse bağımlılıkları kurar (`npm install`, ilk seferde birkaç dakika sürer),
2. Backend'i ayrı bir pencerede başlatır (`http://localhost:5000`),
3. Uygulamayı tarayıcıda açar (`http://localhost:8081`).

Elle başlatmak isterseniz iki terminal açın:

```powershell
# 1. terminal: backend
cd bookly-backend
npm install
npm start

# 2. terminal: uygulama
npm install
npx expo start --web
```

### Gerçek yapay zekâyı açmak (isteğe bağlı)

1. `bookly-backend/.env.example` dosyasını kopyalayıp adını `.env` yapın.
2. [console.anthropic.com](https://console.anthropic.com) adresinden bir API anahtarı alıp `ANTHROPIC_API_KEY=` satırına yazın.
3. `JWT_SECRET=` satırına uzun, rastgele bir metin yazın.
4. Backend'i yeniden başlatın. Konsolda `AI etkin` yazısını görmelisiniz.

Anahtar yoksa uygulama çalışmaya devam eder. AI Concierge bu durumda kural tabanlı eşleştiriciyi kullanır. Hangi modun açık olduğu Concierge ekranının başlığında ve admin panelindeki **Sistem durumu** kartında görünür.

### Demo hesapları

| Rol | E-posta | Şifre |
|---|---|---|
| Müşteri | `hasan.gunes@gmail.com` | `123456` |
| İşletme sahibi | `owner@nordatelier.com` | `123456` |
| Sistem yöneticisi | `admin@bookly.com` | `admin123` |

Profil sekmesindeki "Tek tıkla giriş" düğmeleri bu hesaplarla gerçek giriş yapar.

---

## Mimari

```
┌──────────────────────────────┐        HTTPS / JSON        ┌──────────────────────────────┐
│  Uygulama (Expo / RN Web)    │  ───────────────────────►  │  bookly-backend (Express)    │
│  Expo Router, NativeWind     │   Authorization: Bearer    │  JWT + bcrypt kimlik doğrul. │
│  Context API (durum)         │  ◄───────────────────────  │  db.json (dosya veritabanı)  │
│  utils/api.ts (istemci)      │                            │  /api/ai/* → Claude API      │
└──────────────────────────────┘                            └──────────────────────────────┘
```

- **Uygulama:** React Native 0.86, React 19, Expo SDK 57, Expo Router, NativeWind (Tailwind), TypeScript strict.
- **Backend:** Node.js + Express 5, `jsonwebtoken`, `bcryptjs`, dosya tabanlı `db.json`.
- **Yapay zekâ:** Anthropic Claude API (Messages API), yalnızca backend üzerinden çağrılır. Anahtar asla uygulamaya gömülmez.

### Çevrimdışı demo modu

Backend'e ulaşılamazsa (sunucu kapalı, ağ yok) uygulama çökmez. Giriş ve randevular tarayıcıdaki yerel depoya yazılır ve kullanıcıya "Çevrimdışı demo modu" bildirimi gösterilir. Böylece sunum sırasında bir bağlantı sorunu yaşansa bile akış bozulmaz.

---

## Modüller

| Modül | Nasıl çalışıyor |
|---|---|
| **Kimlik doğrulama** | Backend'de bcrypt ile şifrelenmiş parola, 7 günlük JWT. Kayıtta rol kısıtlı: kimse kendini admin olarak kaydedemez. |
| **Randevu motoru** | Saat seçimi, uzman seçimi, çift/grup randevusu, kupon. Aynı işletme + tarih + saat için sunucu `409 Conflict` döner; istemci de aynı kontrolü yapar. |
| **İptal politikası** | Müşteri randevuyu başlangıcından en az 2 saat önceye kadar iptal edebilir veya erteleyebilir. Kural hem arayüzde hem sunucuda uygulanır; işletme sahibi ve admin bu sınıra tabi değildir. |
| **Yetkilendirme** | Bir randevuyu yalnızca sahibi, ilgili işletmenin sahibi ya da admin görebilir, erteleyebilir veya iptal edebilir. |
| **AI Concierge** | Anahtar varsa: kullanıcının cümlesi ve onaylı işletme kataloğu Claude'a gönderilir. Model yalnızca katalogdaki işletmeleri önerebilir, uydurma kimlikler sunucuda elenir. Anahtar yoksa: kategori anahtar kelimeleri, semt, bütçe ("600 TL altı") ve puana göre skorlayan kural tabanlı eşleştirici. |
| **Yorum özeti** | Kullanıcı yorum yazdığında, AI etkinse işletmenin yorumları Claude ile özetlenir ve memnuniyet oranı yeniden hesaplanır. Ana sayfadaki hazır özetler örnek veridir. |
| **Harita** | Ankara semtlerine göre işletme pinleri. "Yol tarifi" Google Haritalar'da arama bağlantısı açar (Maps API anahtarı kullanılmaz). |
| **Sadakat** | Randevu başına puan, şans çarkı, kuponlar, hediye kartı. |
| **İşletme paneli** | Randevu yönetimi, hizmet ve personel ekleme, vitrin düzenleme, gelir grafikleri. |
| **Admin paneli** | İşletme onay kuyruğu, belge doğrulama, kuponlar, gerçek zamanlı sistem durumu. Onay ve askıya alma kararları sunucuda saklanır. |
| **KVKK** | Gizlilik ve aydınlatma metni, kullanım koşulları, kayıtta açık onay kutusu, profilde "Hesabımı sil" (kişisel veriler silinir, geçmiş randevular kimliksizleştirilir). |
| **Arayüz** | Masaüstünde üst menülü web düzeni, mobilde alt sekmeler. Kayan seçim göstergesi, basılı tutarak onay, düğmeden ilerlemeye geçiş, iskelet yükleme, sıvı kalp animasyonu. "Hareketi azalt" ayarına uyar. |
| **E-makbuz** | KDV kırılımlı dijital makbuz, takvime ekleme. Ödeme ve banka provizyonu simülasyondur. |

### Bilinçli olarak simüle edilen kısımlar

Dürüstlük için, bunlar gerçek servislere bağlı değildir:
- **Google ile giriş:** Gerçek OAuth için bir Google istemci kimliği gerekir; düğme demo hesabıyla giriş yapar.
- **Ödeme:** Kart bilgisi hiçbir yere gönderilmez; makbuzdaki provizyon kodu rastgele üretilir.
- **İşletme verileri:** `data/mock.ts` içindeki işletmeler, yorumlar ve skorlar örnek veridir.

---

## Dizin yapısı

```
bookly-v2/
├── app/                     # Ekranlar (Expo Router, dosya tabanlı)
│   ├── (tabs)/              # Keşfet, Randevularım, Bildirimler, Profil
│   ├── ai-assistant.tsx     # AI Concierge
│   ├── booking/[id].tsx     # Randevu alma
│   ├── owner/               # İşletme paneli
│   └── admin/               # Yönetici ekranları
├── components/
│   ├── home/                # Ana sayfa parçaları (kampanya bandı, kartlar, harita…)
│   ├── profile/             # GuestProfile, AdminPanel
│   └── ui/                  # PageHeader, CoverImage
├── context/BookingContext.tsx  # Uygulama durumu + backend senkronizasyonu
├── utils/
│   ├── api.ts               # Backend istemcisi (zaman aşımı, token)
│   └── concierge.ts         # AI / kural tabanlı eşleştirme
├── data/mock.ts             # Örnek işletme verisi
└── bookly-backend/
    ├── server.js            # REST API
    └── .env.example         # Ortam değişkenleri şablonu
```

## API uç noktaları

| Yöntem | Yol | Yetki |
|---|---|---|
| POST | `/api/auth/register` | Herkes (rol: customer / business_owner) |
| POST | `/api/auth/login` | Herkes |
| GET | `/api/auth/me` | Giriş yapmış |
| GET | `/api/appointments` | Giriş yapmış (yalnızca erişebildiği randevular) |
| POST | `/api/appointments` | Giriş yapmış |
| PUT | `/api/appointments/:id/reschedule` | Sahibi / işletme sahibi / admin |
| DELETE | `/api/appointments/:id` | Sahibi (son 2 saat hariç) / işletme sahibi / admin |
| PUT | `/api/owner/appointments/:id/status` | Yalnızca o işletmenin sahibi / admin |
| GET | `/api/businesses/verification` | Herkes |
| PUT | `/api/admin/businesses/:id/verification` | Admin |
| DELETE | `/api/auth/me` | Giriş yapmış (admin hariç) |
| GET, POST | `/api/loyalty/gift-cards` | Giriş yapmış |
| POST | `/api/ai/concierge` | Herkes (AI anahtarı gerekli) |
| POST | `/api/ai/review-summary` | Herkes (AI anahtarı gerekli) |
| GET | `/api/health`, `/api/ai/status` | Herkes |

## Testler

Backend için 9 otomatik test vardır (ek paket gerekmez, Node'un kendi test aracı):

```powershell
cd bookly-backend
npm test
```

Kapsananlar: admin olarak kayıt olunamaması, yanlış şifre, token olmadan erişim, çakışan randevu (409), başkasının randevusunu iptal edememe, 2 saat kuralı, işletme sahibinin başka işletmeye karışamaması, admin onayının kalıcılığı, hesap silme.

## Uzaktan paylaşım

- **Hızlı demo bağlantısı:** Web derlemesi claude.ai üzerinde paylaşılabilir bir sayfa olarak yayınlanabilir. Bu bağlantıda sunucu yoktur; uygulama otomatik olarak çevrimdışı demo moduna geçer ve üstte bunu bildiren bir şerit gösterir.
- **Tam yayın (giriş, sunucu ve AI dahil):** `DEPLOY.md` dosyasındaki adımlar.

## Gelecek adımlar

- `db.json` yerine PostgreSQL (eşzamanlı yazmalarda veri kaybını önlemek için)
- Gerçek Google OAuth ve bir ödeme sağlayıcısının test modu
- İşletme panelinin (`owner/dashboard.tsx`) sekmelere göre bileşenlere bölünmesi
- Uçtan uca arayüz testleri (Playwright)
