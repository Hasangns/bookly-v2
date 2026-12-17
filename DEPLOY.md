# Bookly'yi internette yayınlama

İki parça ayrı ayrı yayınlanır: **backend** (Express API) ve **uygulama** (web derlemesi). İkisi de ücretsiz planlarla yapılabilir. Hesap açma ve giriş adımlarını senin yapman gerekir.

## 1. Backend: Render

1. Projeyi GitHub'a yükle (bookly-v2 klasörü). `.env` dosyası `.gitignore` içinde, yüklenmez.
2. [render.com](https://render.com) → **New → Web Service** → GitHub deposunu seç.
3. Ayarlar:
   - **Root Directory:** `bookly-backend`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
4. **Environment** sekmesine ekle:
   - `JWT_SECRET` = uzun rastgele bir metin
   - `ANTHROPIC_API_KEY` = (isteğe bağlı) AI için anahtar
5. Yayınlanınca bir adres verir, örneğin `https://bookly-api.onrender.com`. Tarayıcıda `…/api/health` açınca `{"status":"OK"}` görmelisin.

Bilmen gerekenler:
- Ücretsiz planda sunucu 15 dakika kullanılmazsa uyur; ilk istek 30–60 saniye sürebilir. Sunumdan birkaç dakika önce `/api/health` adresini bir kez aç.
- Ücretsiz planda disk kalıcı değildir: sunucu yeniden başlayınca `db.json` başlangıç verisine döner (demo hesapları her zaman çalışır). Kalıcı veri için sonraki adım PostgreSQL.

## 2. Uygulama: Netlify

1. Proje klasöründe, backend adresini vererek web derlemesini al (PowerShell):

   ```powershell
   $env:EXPO_PUBLIC_API_URL="https://bookly-api.onrender.com"
   npx expo export --platform web
   ```

   Bu, `dist` klasörünü oluşturur. `public/_redirects` dosyası sayesinde `/business/1` gibi adresler yenilenince de açılır.
2. [app.netlify.com/drop](https://app.netlify.com/drop) adresine `dist` klasörünü sürükle bırak.
3. Netlify bir adres verir (ör. `https://bookly-demo.netlify.app`). Bu bağlantıyı arkadaşlarına gönderebilirsin; telefonda da açılır.

Uygulamada her değişiklikten sonra 1. ve 2. adımı tekrarla.

## Paylaşmadan önce

- Demo hesapları (README'de) herkese açık şifrelerdir. Gerçek kişisel veri girilmemesini söyle.
- AI anahtarı yalnızca Render'da durur; uygulamaya gömülmez. Yine de kullanım ücretini sınırlamak için Anthropic konsolunda harcama limiti koy.
