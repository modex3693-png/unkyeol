// 빌드 전에 1909년 라이더-웨이트-스미스 원판(공개 저작물) 이미지를 Wikimedia Commons에서 받아 public/tarot에 저장한다.
// 받지 못해도 빌드는 계속되고, 화면은 그림 카드로 대체된다.
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const out = join(process.cwd(), 'public', 'tarot');
mkdirSync(out, { recursive: true });

const majors = ['Fool', 'Magician', 'High Priestess', 'Empress', 'Emperor', 'Hierophant', 'Lovers', 'Chariot', 'Strength', 'Hermit', 'Wheel of Fortune', 'Justice', 'Hanged Man', 'Death', 'Temperance', 'Devil', 'Tower', 'Star', 'Moon', 'Sun', 'Judgement', 'World'];
const pad = (n) => String(n).padStart(2, '0');
const jobs = majors.map((m, i) => [`maj-${pad(i)}`, `RWS Tarot ${pad(i)} ${m}.jpg`]);
for (const [prefix, name] of [['wan', 'Wands'], ['cup', 'Cups'], ['swo', 'Swords'], ['pen', 'Pents']]) {
  for (let r = 1; r <= 14; r++) jobs.push([`${prefix}-${pad(r)}`, `${name}${pad(r)}.jpg`]);
}

const todo = jobs.filter(([id]) => !existsSync(join(out, `${id}.jpg`)));
let ok = 0, fail = 0;
async function get([id, file]) {
  const url = `https://commons.wikimedia.org/wiki/Special:FilePath/${encodeURIComponent(file.replace(/ /g, '_'))}?width=360`;
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, { headers: { 'User-Agent': 'UnkyeolSiteBuild/1.0 (static site build; public-domain tarot images)' }, signal: AbortSignal.timeout(20000) });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 2000) throw new Error('too small');
      writeFileSync(join(out, `${id}.jpg`), buf);
      ok++;
      return;
    } catch (e) {
      if (attempt === 2) { fail++; console.warn(`[tarot-images] ${id} 실패: ${e.message}`); }
      else await new Promise((r) => setTimeout(r, 800 * (attempt + 1)));
    }
  }
}
const queue = [...todo];
await Promise.all(Array.from({ length: 4 }, async () => { while (queue.length) await get(queue.shift()); }));
console.log(`[tarot-images] 기존 ${jobs.length - todo.length}장, 새로 ${ok}장, 실패 ${fail}장`);
