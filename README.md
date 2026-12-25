# Mobil Güvenlik Asistanı

Mobil uygulama güvenliği hakkında soru sorduğun küçük bir sayfa. Cevap, yazılırken parça parça ekrana gelir.

NEXA Fellowship, Ekip 2, Week 3 için yapıldı.

## Çalıştırma

Node.js 20 veya üstü yeterli, `npm install` gerekmiyor.

```bash
npm start
```

Sonra tarayıcıda `http://localhost:3000` adresini aç.

Anahtar vermezsen **demo** çalışır: gerçek yapay zeka kullanmaz, cevabı `src/bilgi.js` içindeki notlardan verir.

### Gemini ile çalıştırma (isteğe bağlı)

PowerShell:

```powershell
$env:GEMINI_API_KEY="anahtarın"
$env:GEMINI_MODEL="kullanacağın model"
npm start
```

Anahtarı koda yazma ve GitHub'a yükleme.

## Nasıl çalışıyor?

1. `public/index.html` soruyu sunucuya gönderir.
2. `src/bilgi.js` soruyla ilgili güvenlik notlarını bulur.
3. `src/cevapla.js` notları ve soruyu birleştirir.
4. `src/saglayicilar.js` cevabı parça parça üretir (demo veya Gemini).
5. `server.js` gelen parçaları bekletmeden sayfaya iletir.

## Test

```bash
npm test
```

## Esinlendiğim proje

[vercel/ai](https://github.com/vercel/ai) (Apache-2.0). Aldığım fikirler:

- **Ortak sağlayıcı yapısı:** Yapay zeka değişse de uygulamanın geri kalanı aynı kalıyor.
- **Akış:** Cevabın tamamı beklenmeden gösteriliyor.

Kodu kopyalanmadı, daha küçük bir sürüm baştan yazıldı. Not başlıkları [OWASP MASVS](https://mas.owasp.org/MASVS/) kategorilerinden, metinler özgün.

Kod Claude'un yardımıyla yazıldı.

**Lisans:** [MIT](LICENSE)

## Sınırlar

- Notlar 8 kısa başlıktan oluşuyor, tam bir güvenlik denetiminin yerini tutmaz.
- Konu bulma yalnızca kelimelere bakıyor.
- Sohbet geçmişi yok, her soru tek başına cevaplanır.
- Gemini bağlantısı sahte cevaplarla test edildi, gerçek anahtarla denenmedi.
