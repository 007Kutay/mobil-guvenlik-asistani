// Mobil güvenlik notları. Kendi cümlelerimizle yazıldı, konu başlıkları OWASP MASVS'ten.
export const notlar = [
  {
    konu: 'Veri saklama', kod: 'MASVS-STORAGE',
    kelimeler: ['sakla', 'token', 'kaydet', 'depola', 'shared', 'preferences', 'yedek'],
    metin: 'Token ve şifre gibi bilgileri düz metin olarak saklama. Android\'de Keystore, iOS\'ta Keychain kullanan bir çözüm seç. Flutter\'da bunun için flutter_secure_storage paketi var.',
  },
  {
    konu: 'Şifreleme', kod: 'MASVS-CRYPTO',
    kelimeler: ['şifrele', 'kripto', 'aes', 'md5', 'sha1', 'anahtar'],
    metin: 'Kendi şifreleme yöntemini yazma. Bilinen kütüphaneleri kullan, anahtarı kodun içine koyma. MD5 ve SHA-1 gibi eski yöntemlerden kaçın.',
  },
  {
    konu: 'Kimlik doğrulama', kod: 'MASVS-AUTH',
    kelimeler: ['giriş', 'parola', 'şifre', 'oturum', 'parmak', 'yüz', 'biyometrik', 'login'],
    metin: 'Yetki kontrolünü yalnızca telefonda yapma, sunucu her istekte yeniden kontrol etmeli. Sabit geçici şifre yerine her seferinde rastgele şifre üret.',
  },
  {
    konu: 'Ağ iletişimi', kod: 'MASVS-NETWORK',
    kelimeler: ['ağ', 'http', 'https', 'wifi', 'wi-fi', 'sertifika', 'internet', 'tls'],
    metin: 'Bütün istekleri HTTPS ile gönder ve sertifika hatalarını görmezden gelme. Ortak Wi-Fi\'de şifresiz HTTP trafiği başkaları tarafından okunabilir.',
  },
  {
    konu: 'Platform kullanımı', kod: 'MASVS-PLATFORM',
    kelimeler: ['izin', 'webview', 'qr', 'link', 'bağlantı', 'kamera', 'konum', 'bildirim'],
    metin: 'Yalnızca gerçekten gereken izinleri iste. Dışarıdan gelen link ve QR içeriğini açmadan önce adresini kontrol et ve kullanıcıya göster.',
  },
  {
    konu: 'Kod kalitesi', kod: 'MASVS-CODE',
    kelimeler: ['güncel', 'güncelle', 'kütüphane', 'paket', 'bağımlılık', 'sürüm', 'girdi'],
    metin: 'Kütüphaneleri güncel tut, açığı bilinen sürümleri kullanma. Kullanıcıdan gelen her girdiyi doğrula.',
  },
  {
    konu: 'Tersine mühendislik', kod: 'MASVS-RESILIENCE',
    kelimeler: ['apk', 'root', 'jailbreak', 'tersine', 'decompile', 'gizli', 'api key'],
    metin: 'APK\'nın içindeki her şey okunabilir. API anahtarı veya şifre gibi gizli bilgileri uygulamaya koyma, sunucuda tut.',
  },
  {
    konu: 'Gizlilik', kod: 'MASVS-PRIVACY',
    kelimeler: ['gizlilik', 'kişisel', 'kvkk', 'veri topla', 'izleme', 'takip'],
    metin: 'Yalnızca gereken kişisel veriyi topla, neden topladığını açıkça yaz ve kullanıcıya silme imkânı ver.',
  },
];

/** Soruda geçen kelimelere göre en uygun en fazla `adet` notu döner. */
export function notBul(soru, adet = 2) {
  const s = ` ${soru.toLocaleLowerCase('tr').replace(/[^\p{L}\p{N}-]+/gu, ' ')} `;
  return notlar
    // Kelime başından eşleştir: "ağ" kelimesi "sağlam" içinde bulunmasın.
    .map((n) => ({ n, puan: n.kelimeler.filter((k) => s.includes(` ${k}`)).length }))
    .filter((x) => x.puan > 0)
    .sort((a, b) => b.puan - a.puan)
    .slice(0, adet)
    .map((x) => x.n);
}
