import { notBul } from './bilgi.js';

/** Soruyu notlarla birleştirip seçilen sağlayıcıya gönderir. */
export function cevapla({ saglayici, soru }) {
  const notlar = notBul(soru);
  const sistem = [
    'Mobil uygulama güvenliği konusunda yardımcı olan bir asistansın.',
    'Türkçe, kısa ve sade yaz. Emin değilsen bunu söyle.',
    'Yalnızca savunma amaçlı bilgi ver, izinsiz erişime yardım etme.',
    notlar.length ? `Şu notlardan yararlan:\n${notlar.map((n) => `- ${n.kod}: ${n.metin}`).join('\n')}` : '',
  ].filter(Boolean).join('\n');
  return saglayici.akis({ sistem, soru, notlar });
}
