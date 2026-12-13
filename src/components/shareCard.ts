// SNS 공유용 1080x1920 이미지 카드 (캔버스로 기기에서 직접 생성)
import { ELEMENT_KO, STEMS, STEMS_HANJA, STEM_ELEMENT } from '../engine/constants';
import type { DayFortune } from '../engine/daily';
import type { SajuResult } from '../engine/saju';
import type { Report } from '../content/interpret';

interface Args {
  name: string;
  result: SajuResult;
  report: Report;
  fortune: DayFortune;
  text: { headline: string; todo: string };
  luckyColor: { name: string; hex: string };
  luckyNum: number;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number) {
  const words = text.split(' ');
  const lines: string[] = [];
  let line = '';
  for (const w of words) {
    const test = line ? `${line} ${w}` : w;
    if (ctx.measureText(test).width > maxWidth && line) { lines.push(line); line = w; } else line = test;
  }
  if (line) lines.push(line);
  return lines;
}

export async function drawFortuneCard(a: Args): Promise<HTMLCanvasElement> {
  const W = 1080, H = 1920;
  const c = document.createElement('canvas');
  c.width = W; c.height = H;
  const ctx = c.getContext('2d')!;
  await document.fonts?.ready;
  const serif = "'Noto Serif KR', serif";
  const sans = "'Pretendard Variable', Pretendard, sans-serif";

  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#121a33'); g.addColorStop(1, '#1f2a50');
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.strokeStyle = 'rgba(214,189,138,0.18)'; ctx.lineWidth = 2;
  for (const rad of [420, 520, 620]) { ctx.beginPath(); ctx.arc(W - 60, 260, rad, 0, Math.PI * 2); ctx.stroke(); }
  ctx.strokeStyle = 'rgba(214,189,138,0.5)'; ctx.strokeRect(60, 60, W - 120, H - 120);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#d6bd8a';
  ctx.font = `600 40px ${serif}`;
  ctx.fillText('運 結', W / 2, 190);
  const f = a.fortune;
  ctx.font = `400 34px ${sans}`;
  ctx.fillStyle = 'rgba(245,239,227,0.7)';
  ctx.fillText(`${f.date.year}. ${f.date.month}. ${f.date.day}  ·  ${a.name ? a.name + '님의 ' : ''}오늘의 운세`, W / 2, 260);

  // 점수 링
  const cx = W / 2, cy = 560, R = 190;
  ctx.lineWidth = 22; ctx.strokeStyle = 'rgba(214,189,138,0.18)';
  ctx.beginPath(); ctx.arc(cx, cy, R, 0, Math.PI * 2); ctx.stroke();
  ctx.strokeStyle = '#d6bd8a'; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(cx, cy, R, -Math.PI / 2, -Math.PI / 2 + (Math.PI * 2 * f.score) / 100); ctx.stroke();
  ctx.fillStyle = '#f5efe3'; ctx.font = `700 150px ${serif}`;
  ctx.fillText(String(f.score), cx, cy + 50);
  ctx.font = `400 34px ${sans}`; ctx.fillStyle = 'rgba(245,239,227,0.6)';
  ctx.fillText('/ 100', cx, cy + 110);

  ctx.fillStyle = '#f5efe3'; ctx.font = `600 56px ${serif}`;
  let y = 900;
  for (const line of wrap(ctx, a.text.headline, W - 180)) { ctx.fillText(line, W / 2, y); y += 76; }

  ctx.font = `400 38px ${sans}`; ctx.fillStyle = 'rgba(245,239,227,0.78)';
  y += 10;
  for (const line of wrap(ctx, a.text.todo, W - 260)) { ctx.fillText(line, W / 2, y); y += 58; }

  // 분야 점수
  const areas: [string, number][] = [['재물', f.areas.money], ['연애', f.areas.love], ['일', f.areas.work], ['건강', f.areas.health]];
  const top = 1240, bw = 600, bx = (W - bw) / 2 + 60;
  areas.forEach(([k, v], i) => {
    const yy = top + i * 70;
    ctx.textAlign = 'left'; ctx.fillStyle = 'rgba(245,239,227,0.8)'; ctx.font = `500 34px ${sans}`;
    ctx.fillText(k, bx - 130, yy + 12);
    ctx.fillStyle = 'rgba(214,189,138,0.18)'; ctx.fillRect(bx, yy - 8, bw, 16);
    ctx.fillStyle = '#d6bd8a'; ctx.fillRect(bx, yy - 8, (bw * v) / 100, 16);
    ctx.textAlign = 'right'; ctx.fillStyle = '#f5efe3';
    ctx.fillText(String(v), bx + bw + 90, yy + 12);
  });

  // 행운 정보
  ctx.textAlign = 'center';
  const ly = 1620;
  ctx.fillStyle = 'rgba(214,189,138,0.12)';
  ctx.fillRect(140, ly - 70, W - 280, 130);
  ctx.font = `400 32px ${sans}`; ctx.fillStyle = 'rgba(245,239,227,0.6)';
  ctx.fillText('행운의 색', W / 2 - 250, ly - 18);
  ctx.fillText('행운의 숫자', W / 2, ly - 18);
  ctx.fillText('나의 일간', W / 2 + 250, ly - 18);
  ctx.font = `600 38px ${sans}`; ctx.fillStyle = '#f5efe3';
  ctx.fillText(a.luckyColor.name, W / 2 - 250, ly + 32);
  ctx.fillText(String(a.luckyNum), W / 2, ly + 32);
  const ds = a.result.day.stem;
  ctx.fillText(`${STEMS_HANJA[ds]} ${STEMS[ds]}${ELEMENT_KO[STEM_ELEMENT[ds]]}`, W / 2 + 250, ly + 32);

  ctx.font = `400 28px ${sans}`; ctx.fillStyle = 'rgba(214,189,138,0.8)';
  ctx.fillText('운결 · 천문 계산 기반 정통 만세력', W / 2, H - 110);
  return c;
}

export async function shareFortuneCard(a: Args): Promise<'shared' | 'downloaded'> {
  const canvas = await drawFortuneCard(a);
  const blob: Blob = await new Promise((res, rej) => canvas.toBlob((b) => (b ? res(b) : rej(new Error('blob'))), 'image/png'));
  const file = new File([blob], `unkyeol-${a.fortune.date.year}${a.fortune.date.month}${a.fortune.date.day}.png`, { type: 'image/png' });
  const nav = navigator as Navigator & { canShare?: (d: ShareData) => boolean };
  if (nav.canShare?.({ files: [file] })) {
    try {
      await nav.share({ files: [file], title: '운결 오늘의 운세' });
      return 'shared';
    } catch (e) {
      if ((e as Error).name === 'AbortError') return 'shared';
    }
  }
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url; link.download = file.name;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
  return 'downloaded';
}
