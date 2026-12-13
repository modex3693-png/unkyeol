// 타로 뽑기 로직. 화면과 분리해 테스트할 수 있게 둔다.
export interface Drawn {
  id: number;
  reversed: boolean;
}

export type Rng = () => number;

/** 브라우저 암호학 난수로 0 이상 1 미만의 수를 만든다. */
export const cryptoRng: Rng = () => {
  const a = new Uint32Array(1);
  crypto.getRandomValues(a);
  return a[0] / 2 ** 32;
};

/** 문자열 시드로 재현 가능한 난수 (mulberry32). */
export function seededRng(seed: string): Rng {
  let h = 1779033703 ^ seed.length;
  for (let i = 0; i < seed.length; i++) {
    h = Math.imul(h ^ seed.charCodeAt(i), 3432918353);
    h = (h << 13) | (h >>> 19);
  }
  let t = h >>> 0;
  return () => {
    t = (t + 0x6d2b79f5) >>> 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

/** 피셔-예이츠 셔플로 섞은 덱 (각 카드의 정·역방향 포함). */
export function shuffleDeck(size: number, rng: Rng, reverseChance = 0.5): Drawn[] {
  const ids = Array.from({ length: size }, (_, i) => i);
  for (let i = size - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids.map((id) => ({ id, reversed: rng() < reverseChance }));
}

export function localDateKey(d = new Date()): string {
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

/** 오늘의 한 장: 같은 날, 같은 기기에서는 같은 카드가 나온다. */
export function dailyCard(size: number, dateKey: string, salt = ''): Drawn {
  const rng = seededRng(`unkyeol-tarot:${dateKey}:${salt}`);
  return shuffleDeck(size, rng, 0.3)[0];
}
