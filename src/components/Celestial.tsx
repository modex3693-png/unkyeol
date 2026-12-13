// 첫 화면의 천문 원반과 별밤. 순수 SVG/CSS로 그려 외부 이미지 없이 가볍게 동작한다.
import { useEffect, useRef } from 'react';
import { BRANCHES_HANJA, STEMS_HANJA } from '../engine/constants';

/** 포인터(또는 기기 기울기)를 따라 --px, --py(-1~1) CSS 변수를 갱신한다. */
export function useParallax<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let raf = 0;
    const set = (x: number, y: number) => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        el.style.setProperty('--px', x.toFixed(3));
        el.style.setProperty('--py', y.toFixed(3));
      });
    };
    const onMove = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      set(((e.clientX - r.left) / r.width) * 2 - 1, ((e.clientY - r.top) / r.height) * 2 - 1);
    };
    const onTilt = (e: DeviceOrientationEvent) => {
      if (e.gamma == null || e.beta == null) return;
      set(Math.max(-1, Math.min(1, e.gamma / 30)), Math.max(-1, Math.min(1, (e.beta - 45) / 30)));
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('deviceorientation', onTilt);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('deviceorientation', onTilt);
    };
  }, []);
  return ref;
}

export function Nebula() {
  return (
    <div className="nebula" aria-hidden="true">
      <span className="neb a" />
      <span className="neb b" />
      <span className="neb c" />
    </div>
  );
}

export function ShootingStars() {
  return (
    <div className="shooting" aria-hidden="true">
      <span style={{ top: '12%', left: '62%', animationDelay: '1.5s' }} />
      <span style={{ top: '30%', left: '88%', animationDelay: '6s' }} />
      <span style={{ top: '6%', left: '35%', animationDelay: '11s' }} />
    </div>
  );
}

const TERMS = ['입춘', '경칩', '청명', '입하', '망종', '소서', '입추', '백로', '한로', '입동', '대설', '소한'];

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  };
}

export function StarField({ count = 70, seed = 7 }: { count?: number; seed?: number }) {
  const r = seeded(seed);
  const stars = Array.from({ length: count }, () => ({
    x: r() * 100, y: r() * 100, s: r() < 0.12 ? 2.2 : r() < 0.5 ? 1.3 : 0.8, d: r() * 6, o: 0.35 + r() * 0.6, f: r() < 0.25,
  }));
  return (
    <div className="stars" aria-hidden="true">
      {stars.map((s, i) => (
        <i key={i} className={s.f ? 'drift' : undefined} style={{ left: `${s.x}%`, top: `${s.y}%`, width: s.s, height: s.s, animationDelay: `${s.d}s`, opacity: s.o }} />
      ))}
    </div>
  );
}

const polar = (cx: number, cy: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
};

export default function Celestial() {
  const c = 200;
  return (
    <div className="celestial" aria-hidden="true">
      <div className="moon-glow" />
      <svg viewBox="0 0 400 400" className="disc">
        <defs>
          <radialGradient id="core" cx="50%" cy="45%" r="55%">
            <stop offset="0%" stopColor="#f3e3bd" />
            <stop offset="55%" stopColor="#d6bd8a" />
            <stop offset="100%" stopColor="#8a6b38" />
          </radialGradient>
          <mask id="crescent">
            <circle cx="200" cy="200" r="52" fill="#fff" />
            <circle cx="220" cy="190" r="46" fill="#000" />
          </mask>
        </defs>

        {/* 바깥 고리: 12절 */}
        <g className="ring ring-slow">
          <circle cx={c} cy={c} r="186" className="line faint" />
          <circle cx={c} cy={c} r="156" className="line" />
          {Array.from({ length: 72 }, (_, i) => {
            const [x1, y1] = polar(c, c, 186, i * 5);
            const [x2, y2] = polar(c, c, i % 6 === 0 ? 174 : 181, i * 5);
            return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className={i % 6 === 0 ? 'tick strong' : 'tick'} />;
          })}
          {TERMS.map((t, i) => {
            const [x, y] = polar(c, c, 166, i * 30 + 15);
            return <text key={t} x={x} y={y} className="term" textAnchor="middle" dominantBaseline="central" transform={`rotate(${i * 30 + 15} ${x} ${y})`}>{t}</text>;
          })}
        </g>

        {/* 중간 고리: 12지지 (반대 방향) */}
        <g className="ring ring-rev">
          <circle cx={c} cy={c} r="128" className="line faint" />
          {BRANCHES_HANJA.map((b, i) => {
            const [x, y] = polar(c, c, 142, i * 30);
            const [lx1, ly1] = polar(c, c, 128, i * 30 + 15);
            const [lx2, ly2] = polar(c, c, 156, i * 30 + 15);
            return (
              <g key={b}>
                <text x={x} y={y} className="branch" textAnchor="middle" dominantBaseline="central">{b}</text>
                <line x1={lx1} y1={ly1} x2={lx2} y2={ly2} className="line faint" />
              </g>
            );
          })}
        </g>

        {/* 안쪽 고리: 10천간 */}
        <g className="ring ring-mid">
          <circle cx={c} cy={c} r="98" className="line" />
          {STEMS_HANJA.map((s, i) => {
            const [x, y] = polar(c, c, 113, i * 36);
            return <text key={s} x={x} y={y} className="stem" textAnchor="middle" dominantBaseline="central">{s}</text>;
          })}
        </g>

        {/* 별자리 선 */}
        <g className="constellation">
          {[[200, 112, 252, 150], [252, 150, 268, 212], [268, 212, 228, 270], [228, 270, 160, 262], [160, 262, 134, 196], [134, 196, 200, 112]].map(([a, b, d, e], i) => (
            <line key={i} x1={a} y1={b} x2={d} y2={e} />
          ))}
          {[[200, 112], [252, 150], [268, 212], [228, 270], [160, 262], [134, 196]].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.2" />
          ))}
        </g>

        {/* 중심: 달 */}
        <circle cx={c} cy={c} r="52" className="core-dim" />
        <circle cx={c} cy={c} r="52" fill="url(#core)" className="core" mask="url(#crescent)" />
        <circle cx={c} cy={c} r="60" className="line faint" />
      </svg>
    </div>
  );
}
