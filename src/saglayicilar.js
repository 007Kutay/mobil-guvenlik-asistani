// Her sağlayıcı aynı biçimdedir: { ad, akis({ sistem, soru, notlar }) }
// akis() cevabı parça parça veren bir "async generator"dır.
// Böylece uygulamanın geri kalanı hangi yapay zekanın kullanıldığını bilmek zorunda kalmaz.

const bekle = (ms) => new Promise((r) => setTimeout(r, ms));

/** API anahtarı istemez. Cevabı yerel notlardan hazırlar. */
export function demo({ gecikme = 25 } = {}) {
  return {
    ad: 'demo',
    async *akis({ notlar }) {
      const metin = notlar.length
        ? notlar.map((n) => `${n.konu} (${n.kod}): ${n.metin}`).join('\n\n')
        : 'Bu konuda notum yok. Veri saklama, ağ, izinler veya giriş hakkında sorabilirsin.';
      for (const parca of metin.match(/\S+\s*/g)) {
        yield parca;
        if (gecikme) await bekle(gecikme);
      }
    },
  };
}

/** Google Gemini API. */
export function gemini({ anahtar, model, getir = fetch }) {
  return {
    ad: `gemini (${model})`,
    async *akis({ sistem, soru }) {
      const res = await getir(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-goog-api-key': anahtar },
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: sistem }] },
            contents: [{ role: 'user', parts: [{ text: soru }] }],
          }),
        },
      );
      if (!res.ok) throw new Error(`Gemini hata verdi (${res.status})`);
      for await (const veri of sseOku(res.body)) {
        for (const p of veri.candidates?.[0]?.content?.parts ?? []) if (p.text) yield p.text;
      }
    },
  };
}

/** "data: {...}" satırlarını okuyup JSON olarak verir. Satır iki parçaya bölünse de çalışır. */
export async function* sseOku(govde) {
  const cozucu = new TextDecoder();
  let kalan = '';
  const isle = (satir) => {
    const s = satir.trim();
    return s.startsWith('data:') && s !== 'data: [DONE]' ? JSON.parse(s.slice(5)) : null;
  };
  for await (const parca of govde) {
    kalan += cozucu.decode(parca, { stream: true });
    const satirlar = kalan.split('\n');
    kalan = satirlar.pop();
    for (const satir of satirlar) {
      const veri = isle(satir);
      if (veri) yield veri;
    }
  }
  const son = isle(kalan);
  if (son) yield son;
}

/** Ortam değişkenlerine göre sağlayıcı seçer. Anahtar yoksa demo çalışır. */
export function saglayiciSec(env = process.env) {
  if (env.GEMINI_API_KEY && env.GEMINI_MODEL) {
    return gemini({ anahtar: env.GEMINI_API_KEY, model: env.GEMINI_MODEL });
  }
  return demo();
}
