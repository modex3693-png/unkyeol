import { useMemo, useState } from 'react';
import { BRANCHES, BRANCHES_HANJA, ELEMENT_KO, STEMS, STEMS_HANJA } from '../engine/constants';
import { upcomingDays } from '../engine/daily';
import type { SajuResult } from '../engine/saju';
import { DAILY_TEXT } from '../content/daily';
import { ELEMENT_TEXT, type Report } from '../content/interpret';
import { shareFortuneCard } from './shareCard';

const WEEK = ['일', '월', '화', '수', '목', '금', '토'];

function Ring({ value }: { value: number }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 128 128" role="img" aria-label={`오늘의 지표 ${value}점`}>
      <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(214,189,138,0.18)" strokeWidth="8" />
      <circle cx="64" cy="64" r={r} fill="none" stroke="var(--gold-2)" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${(c * value) / 100} ${c}`} transform="rotate(-90 64 64)" />
      <text x="64" y="70" textAnchor="middle" className="ring-num">{value}</text>
      <text x="64" y="90" textAnchor="middle" className="ring-sub">/ 100</text>
    </svg>
  );
}

export default function Today({ result: r, report, name }: { result: SajuResult; report: Report; name: string }) {
  const today = useMemo(() => new Date(), []);
  const days = useMemo(() => upcomingDays(r, report.helpful, today, 7), [r, report, today]);
  const [sel, setSel] = useState(0);
  const [shareMsg, setShareMsg] = useState('');
  const f = days[sel];
  const t = DAILY_TEXT[f.god];
  const best = [...days].map((d, i) => ({ s: d.score, i })).sort((a, b) => b.s - a.s).slice(0, 2).map((x) => x.i);
  const el = report.helpful[0];
  const et = ELEMENT_TEXT[el];
  const luckyNum = et.numbers[(f.date.day + f.pillar.branch) % 2];
  const luckyColor = et.colors[f.date.day % et.colors.length];
  const dt = new Date(f.date.year, f.date.month - 1, f.date.day);
  const label = sel === 0 ? '오늘' : sel === 1 ? '내일' : `${f.date.month}월 ${f.date.day}일`;

  const onShare = async () => {
    setShareMsg('');
    try {
      const res = await shareFortuneCard({ name, result: r, report, fortune: f, text: t, luckyColor, luckyNum });
      if (res === 'downloaded') setShareMsg('이미지를 저장했어요. 인스타그램 스토리에 올려 보세요.');
    } catch {
      setShareMsg('이 환경에서는 이미지를 저장할 수 없어요. 화면을 캡처해 공유해 주세요.');
    }
  };

  return (
    <>
      <section className="card lift today-card">
        <div className="today-head">
          <div>
            <div className="section-label">{label}의 운세</div>
            <h2>{t.headline}</h2>
            <p className="sub">
              {f.date.year}.{f.date.month}.{f.date.day}({WEEK[dt.getDay()]}) · {STEMS[f.pillar.stem]}{BRANCHES[f.pillar.branch]}일 ({STEMS_HANJA[f.pillar.stem]}{BRANCHES_HANJA[f.pillar.branch]}) · {f.god}의 날
            </p>
          </div>
        </div>
        <div className="today-score">
          <Ring value={f.score} />
          <div className="areas">
            {([['재물', f.areas.money], ['연애', f.areas.love], ['일', f.areas.work], ['건강', f.areas.health]] as const).map(([k, v]) => (
              <div className="area" key={k}>
                <span>{k}</span>
                <div className="track"><div className="fill" style={{ width: `${v}%`, background: 'var(--navy)' }} /></div>
                <b>{v}</b>
              </div>
            ))}
          </div>
        </div>
        <div className="prose"><p>{t.body}</p></div>
        <div className="kv two">
          <div><small>이렇게 해보세요</small><p>{t.todo}</p></div>
          <div><small>이건 조심해요</small><p>{t.avoid}</p></div>
        </div>
        <div className="lucky">
          <div className="lucky-item"><small>행운의 색</small><strong><span className="swatch" style={{ background: luckyColor.hex }} />{luckyColor.name}</strong></div>
          <div className="lucky-item"><small>행운의 숫자</small><strong>{luckyNum}</strong></div>
          <div className="lucky-item"><small>좋은 방향</small><strong>{et.direction}</strong></div>
          <div className="lucky-item"><small>채우면 좋은 기운</small><strong>{ELEMENT_KO[el]}</strong></div>
        </div>
        <button className="btn-primary" style={{ marginTop: 20 }} onClick={onShare}>공유 이미지 만들기</button>
        {shareMsg && <p className="privacy-note">{shareMsg}</p>}
      </section>

      <section className="card">
        <div className="section-label">이번 주 흐름</div>
        <h2>이번 주 나에게 유리한 날</h2>
        <p className="sub">날짜를 누르면 그날의 운세를 볼 수 있어요.</p>
        <div className="week">
          {days.map((d, i) => {
            const wd = new Date(d.date.year, d.date.month - 1, d.date.day).getDay();
            return (
              <button key={i} className={`wday ${i === sel ? 'sel' : ''} ${best.includes(i) ? 'best' : ''}`} onClick={() => setSel(i)}>
                <span className="wd">{i === 0 ? '오늘' : WEEK[wd]}</span>
                <span className="bar"><span style={{ height: `${((d.score - 35) / 65) * 100}%` }} /></span>
                <span className="ws">{d.score}</span>
                <span className="dd">{d.date.day}일</span>
              </button>
            );
          })}
        </div>
        <div className="callout">
          <p>
            <b>추천하는 날</b> · {best.sort((a, b) => a - b).map((i) => `${days[i].date.month}/${days[i].date.day}(${WEEK[new Date(days[i].date.year, days[i].date.month - 1, days[i].date.day).getDay()]})`).join(', ')}
          </p>
          <p>중요한 약속이나 새로운 시작은 이 날들에 잡아 보세요.</p>
        </div>
      </section>

      <section className="card">
        <div className="section-label">점수 근거</div>
        <h2>이 점수는 이렇게 나왔어요</h2>
        <p className="sub">기본 65점에서 그날의 일진과 내 사주의 관계를 더하고 뺐어요.</p>
        <ul className="tips">
          {f.factors.length ? f.factors.map((x) => <li key={x}>{x}</li>) : <li>내 사주와 특별히 부딪히거나 돕는 관계가 없는 평온한 날이에요.</li>}
          <li>그날의 천간이 일간({STEMS[r.day.stem]})에게 {f.god}에 해당해요.</li>
        </ul>
        <p className="hint" style={{ marginTop: 12 }}>점수는 전통 이론을 바탕으로 한 참고 지표예요. 좋고 나쁨을 단정하지 않아요.</p>
      </section>
    </>
  );
}
