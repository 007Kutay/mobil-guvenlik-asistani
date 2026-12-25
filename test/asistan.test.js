import test from 'node:test';
import assert from 'node:assert/strict';
import { notBul } from '../src/bilgi.js';
import { demo, gemini, saglayiciSec, sseOku } from '../src/saglayicilar.js';
import { sunucu } from '../server.js';

const topla = async (akis) => { let s = ''; for await (const p of akis) s += p; return s; };

test('soruya uygun not bulunur', () => {
  assert.equal(notBul('Token\'ı nasıl saklamalıyım?')[0].kod, 'MASVS-STORAGE');
  assert.equal(notBul('Ortak Wi-Fi güvenli mi?')[0].kod, 'MASVS-NETWORK');
  assert.equal(notBul('QR kodu açmadan önce ne yapmalıyım?')[0].kod, 'MASVS-PLATFORM');
  assert.equal(notBul('API key\'i APK içine koyabilir miyim?')[0].kod, 'MASVS-RESILIENCE');
});

test('ilgisiz soruda not bulunmaz', () => {
  assert.deepEqual(notBul('Sağlam bir masa önerir misin?'), []);
});

test('ikiye bölünmüş SSE satırı doğru okunur', async () => {
  const b = new TextEncoder().encode('data: {"a":"ş"}\n\ndata: {"a":"2"}');
  const parcalar = [b.slice(0, 12), b.slice(12)];
  const sonuc = [];
  for await (const v of sseOku(parcalar)) sonuc.push(v.a);
  assert.deepEqual(sonuc, ['ş', '2']);
});

test('gemini sağlayıcısı metni birleştirir ve hatayı bildirir', async () => {
  const veri = (t) => `data: ${JSON.stringify({ candidates: [{ content: { parts: [{ text: t }] } }] })}\n\n`;
  const iyi = gemini({ anahtar: 'x', model: 'm', getir: async () => new Response(veri('Mer') + veri('haba')) });
  assert.equal(await topla(iyi.akis({ sistem: '', soru: 's' })), 'Merhaba');
  const kotu = gemini({ anahtar: 'x', model: 'm', getir: async () => new Response('', { status: 429 }) });
  await assert.rejects(topla(kotu.akis({ sistem: '', soru: 's' })), /429/);
});

test('anahtar yoksa demo seçilir', () => {
  assert.equal(saglayiciSec({}).ad, 'demo');
});

test('sunucu cevap verir, boş ve uzun soruyu reddeder', async (t) => {
  const s = sunucu(demo({ gecikme: 0 }));
  await new Promise((r) => s.listen(0, '127.0.0.1', r));
  t.after(() => s.close());
  const adres = `http://127.0.0.1:${s.address().port}`;
  const sor = (soru) => fetch(`${adres}/api/sor`, { method: 'POST', body: JSON.stringify({ soru }) });
  assert.match(await (await sor('token saklama')).text(), /Keystore/);
  assert.equal((await sor('  ')).status, 400);
  assert.equal((await sor('a'.repeat(501))).status, 400);
  assert.equal((await fetch(`${adres}/yok`)).status, 404);
  assert.match(await (await fetch(adres)).text(), /Mobil Güvenlik Asistanı/);
});
