import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { cevapla } from './src/cevapla.js';
import { saglayiciSec } from './src/saglayicilar.js';

const EN_UZUN_SORU = 500;

async function govdeOku(req) {
  const parcalar = [];
  let boyut = 0;
  for await (const p of req) {
    boyut += p.length;
    if (boyut > 10_000) throw new Error('İstek çok büyük.');
    parcalar.push(p);
  }
  return JSON.parse(Buffer.concat(parcalar).toString('utf8'));
}

export function sunucu(saglayici = saglayiciSec()) {
  return createServer(async (req, res) => {
    const hata = (kod, mesaj) => {
      res.writeHead(kod, { 'Content-Type': 'application/json; charset=utf-8' });
      res.end(JSON.stringify({ hata: mesaj }));
    };

    if (req.method === 'GET' && req.url === '/') {
      const sayfa = await readFile(new URL('./public/index.html', import.meta.url));
      res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'X-Content-Type-Options': 'nosniff' });
      return res.end(sayfa);
    }
    if (req.method !== 'POST' || req.url !== '/api/sor') return hata(404, 'Sayfa bulunamadı.');

    let soru;
    try {
      soru = (await govdeOku(req)).soru;
    } catch {
      return hata(400, 'İstek okunamadı.');
    }
    if (typeof soru !== 'string' || !soru.trim()) return hata(400, 'Bir soru yaz.');
    if (soru.length > EN_UZUN_SORU) return hata(400, `Soru en fazla ${EN_UZUN_SORU} karakter olabilir.`);

    try {
      for await (const parca of cevapla({ saglayici, soru: soru.trim() })) {
        if (!res.headersSent) res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
        res.write(parca);
      }
      if (!res.headersSent) return hata(502, 'Yapay zeka boş cevap verdi.');
      res.end();
    } catch (e) {
      console.error(e.message);
      if (!res.headersSent) return hata(502, 'Yapay zekaya ulaşılamadı.');
      res.end('\n\n[Cevap yarıda kesildi.]');
    }
  });
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const saglayici = saglayiciSec();
  const port = Number(process.env.PORT) || 3000;
  // Yalnızca bu bilgisayardan erişilsin.
  sunucu(saglayici).listen(port, '127.0.0.1', () => {
    console.log(`http://localhost:${port} · sağlayıcı: ${saglayici.ad}`);
  });
}
