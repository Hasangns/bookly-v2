import { LegalPage } from '@/components/ui/LegalPage';

export default function PrivacyScreen() {
  return (
    <LegalPage
      title="Gizlilik ve KVKK Aydınlatma Metni"
      updated="17 Aralık 2026"
      intro="Bookly, 6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) kapsamında veri sorumlusu sıfatıyla, hangi kişisel verileri neden işlediğini ve haklarınızı aşağıda açıklar. Yalnızca hizmeti sunmak için gereken verileri topluyoruz."
      sections={[
        {
          heading: 'Hangi verileri işliyoruz?',
          body: [
            'Hesap bilgileri: ad soyad, e-posta adresi, şifre (yalnızca geri döndürülemez bcrypt özeti olarak saklanır), şehir ve ilçe.',
            'İşletme sahipleri için ek olarak: işletme adı, adresi ve işletme telefonu.',
            'Kullanım verileri: oluşturduğunuz randevular, favorileriniz, yazdığınız yorumlar ve puanlar, sadakat puanınız.',
            'Ödeme: Bookly gerçek ödeme almaz. Uygulamadaki kart ekranları demodur; kart numarası hiçbir sunucuya gönderilmez.',
          ],
        },
        {
          heading: 'Verileri neden işliyoruz? (Hukuki sebep)',
          body: [
            'Randevu oluşturmak, işletmeye iletmek ve hatırlatmak için (KVKK m.5/2-c: sözleşmenin kurulması ve ifası).',
            'Hesabınızı korumak ve kötüye kullanımı önlemek için (m.5/2-f: meşru menfaat).',
            'Kampanya e-postaları yalnızca ayarlardan açık onay verirseniz gönderilir (m.5/1: açık rıza).',
          ],
        },
        {
          heading: 'Veriler nerede saklanıyor?',
          body: [
            'Hesap, randevu ve hediye kartı kayıtları Bookly sunucusunda saklanır.',
            'Tema tercihi, oturum anahtarı ve çevrimdışı demo verileri yalnızca tarayıcınızın yerel deposunda (localStorage) tutulur.',
          ],
        },
        {
          heading: 'Çerezler ve analiz araçları',
          body: [
            'Bookly çerez kullanmaz; reklam veya analiz (ör. Google Analytics) aracı da bulunmaz. Bu nedenle çerez onay penceresi gösterilmez.',
            'Tarayıcının yerel deposunu temizleyerek bu cihazdaki tüm Bookly verilerini istediğiniz an silebilirsiniz.',
          ],
        },
        {
          heading: 'Üçüncü taraflarla paylaşım',
          body: [
            'Randevu bilgileriniz yalnızca randevu aldığınız işletmeyle paylaşılır.',
            'Yapay zekâ özellikleri açıksa, AI Concierge\'a yazdığınız mesaj ve işletme listesi ile yorum metinleri (isimler olmadan) yanıt üretmek için Anthropic\'in Claude API\'sine gönderilir. Mesajlarınıza kimlik, sağlık veya ödeme bilgisi yazmamanızı öneririz.',
            'Fotoğraflar Unsplash üzerinden yüklenir; bu sırada tarayıcınız Unsplash sunucularına bağlanır.',
            'Verileriniz satılmaz ve reklam amacıyla paylaşılmaz.',
          ],
        },
        {
          heading: 'Saklama süresi',
          body: [
            'Hesap verileri hesabınız açık kaldığı sürece saklanır. Hesap silme talebinizi aşağıdaki adrese iletebilirsiniz; kayıtlarınız 30 gün içinde silinir veya anonim hale getirilir. Yasal saklama yükümlülüğü olan kayıtlar bu süreler boyunca tutulur.',
          ],
        },
        {
          heading: 'KVKK m.11 kapsamındaki haklarınız',
          body: [
            'Verilerinizin işlenip işlenmediğini öğrenme, bilgi talep etme, düzeltilmesini veya silinmesini isteme, işleme amacını öğrenme, aktarıldığı üçüncü kişileri bilme ve zarara uğramanız halinde tazmin talep etme haklarına sahipsiniz.',
            'Başvurularınızı proje ekibine iletebilirsiniz: iletisim@bookly.example (örnek adres). Başvurular en geç 30 gün içinde yanıtlanır.',
          ],
        },
      ]}
    />
  );
}
