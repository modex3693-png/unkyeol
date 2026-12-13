import { useMemo, useState } from 'react';
import Today from './Today';
import Compat from './Compat';
import { StarField } from './Celestial';
import {
  BRANCHES, BRANCH_ELEMENT, ELEMENTS, ELEMENT_HANJA, ELEMENT_KO, STEMS, STEMS_HANJA, BRANCHES_HANJA, STEM_ELEMENT, ZODIAC,
  stemIsYang, type Element,
} from '../engine/constants';
import { analyzePillars, gongmang, tenGod } from '../engine/analysis';
import { CITIES } from '../engine/cities';
import type { SajuResult } from '../engine/saju';
import { ELEMENT_TEXT, GROUP_TEXT, buildReport } from '../content/interpret';
import { GOD_FLOW, type GodGroup } from '../content/tenGods';

const elClass = (e: Element) => `el-${e}`;
const pad = (n: number) => String(n).padStart(2, '0');
const GROUP_ORDER: GodGroup[] = ['self', 'output', 'wealth', 'power', 'resource'];

function Glyph({ hanja, ko, element, kind }: { hanja: string; ko: string; element: Element; kind: 'stem' | 'branch' }) {
  return (
    <div className={`glyph ${kind} ${elClass(element)}`}>
      <b>{hanja}</b>
      <i>
        {ko} · {ELEMENT_KO[element]}
      </i>
    </div>
  );
}

export default function Result({ result: r, name }: { result: SajuResult; name: string }) {
  const report = useMemo(() => buildReport(r), [r]);
  const [tab, setTab] = useState<'today' | 'saju' | 'compat'>('today');
  const pillars = analyzePillars(r);
  const dm = report.dayMaster;
  const me = STEM_ELEMENT[r.day.stem];
  const [g1, g2] = gongmang(r.day);
  const city = CITIES.find((c) => Math.abs(c.longitude - r.input.longitude) < 0.001);

  const birthLine = [
    `${r.input.calendar === 'solar' ? '양력' : `음력${r.input.leapMonth ? '(윤)' : ''}`} ${r.input.year}.${pad(r.input.month)}.${pad(r.input.day)}`,
    r.timeUnknown ? '시간 모름' : `${pad(r.input.hour!)}:${pad(r.input.minute!)}`,
    r.input.gender === 'female' ? '여성' : '남성',
    city?.name,
  ].filter(Boolean).join(' · ');

  const altDate = r.input.calendar === 'solar'
    ? r.lunarDate && `음력 ${r.lunarDate.year}.${pad(r.lunarDate.month)}.${pad(r.lunarDate.day)}${r.lunarDate.leap ? '(윤)' : ''}`
    : `양력 ${r.solarDate.year}.${pad(r.solarDate.month)}.${pad(r.solarDate.day)}`;

  const basis = [
    '입춘 기준 연주',
    '절기 기준 월주',
    r.input.correction === 'none' ? '시간 보정 없음' : r.input.correction === 'apparent' ? '진태양시 보정' : '경도 보정',
    r.input.zasi === 'standard' ? '23시 일주 변경' : '야자시 구분',
  ];

  const maxGroup = Math.max(...GROUP_ORDER.map((g) => report.groups[g]));
  const helpfulMain = report.helpful[0];
  const ht = ELEMENT_TEXT[helpfulMain];

  return (
    <>
      <section className="result-hero">
        <StarField count={40} seed={21} />
        <p className="meta">
          {birthLine}
          {altDate && <><br />{altDate} · {ZODIAC[r.year.branch]}띠</>}
        </p>
        <div className="dm-badge">
          <div className="dm-glyph">{STEMS_HANJA[r.day.stem]}</div>
          <div className="dm-text">
            <small>{name ? `${name}님의 일간` : '나의 일간'} · {STEMS[r.day.stem]}{ELEMENT_KO[me]}</small>
            <strong>{dm.title}</strong>
            <span>{dm.image}</span>
          </div>
        </div>
        <div className="chips">
          {dm.keywords.map((k) => <span key={k} className="chip">{k}</span>)}
          <span className="chip">{report.strength.level}</span>
        </div>
        <div className="tabs" role="tablist">
          <button role="tab" aria-selected={tab === 'today'} onClick={() => setTab('today')}>오늘의 운세</button>
          <button role="tab" aria-selected={tab === 'saju'} onClick={() => setTab('saju')}>사주 분석</button>
          <button role="tab" aria-selected={tab === 'compat'} onClick={() => setTab('compat')}>궁합</button>
        </div>
      </section>

      <div className="result-body">
      {tab === 'today' ? <Today result={r} report={report} name={name} /> : tab === 'compat' ? <Compat me={r} myName={name} /> : <>

      <section className="card lift">
        <div className="section-label">사주 원국</div>
        <h2>{r.timeUnknown ? '삼주(三柱)' : '사주팔자(四柱八字)'}</h2>
        <p className="sub">가운데 금색 테두리가 나를 나타내는 일간이에요.</p>
        <div className={`pillars ${pillars.length === 4 ? 'cols-4' : 'cols-3'}`}>
          {pillars.map((p) => (
            <div key={p.key} className={`pcol ${p.key === 'day' ? 'is-day' : ''}`}>
              <div className="plabel">{p.label}</div>
              <div className="god">{p.stemGod}</div>
              <Glyph kind="stem" hanja={STEMS_HANJA[p.pillar.stem]} ko={STEMS[p.pillar.stem]} element={STEM_ELEMENT[p.pillar.stem]} />
              <Glyph kind="branch" hanja={BRANCHES_HANJA[p.pillar.branch]} ko={BRANCHES[p.pillar.branch]} element={BRANCH_ELEMENT[p.pillar.branch]} />
              <div className="god">{p.branchGod}</div>
              <div className="hidden-stems">
                {p.hiddenStems.map((h) => STEMS[h.stem]).join(' ')}
              </div>
              <div className="stage">{p.stage}</div>
            </div>
          ))}
        </div>
        <div className="basis">
          <div className="basis-tags">{basis.map((b) => <span key={b}>{b}</span>)}</div>
          {r.solarTime && (
            <div>
              보정된 태양시 {pad(r.solarTime.hour)}:{pad(r.solarTime.minute)}
              {r.input.correction !== 'none' && ` (${r.solarTime.correctionMinutes > 0 ? '+' : ''}${Math.round(r.solarTime.correctionMinutes)}분)`}
              {' · '}공망 {BRANCHES[g1]}{BRANCHES[g2]}
            </div>
          )}
          {!r.solarTime && <div>공망 {BRANCHES[g1]}{BRANCHES[g2]}</div>}
          {r.notes.length > 0 && <ul>{r.notes.map((n) => <li key={n}>{n}</li>)}</ul>}
        </div>
      </section>

      <section className="card">
        <div className="section-label">오행 분석</div>
        <h2>다섯 기운의 균형</h2>
        <p className="sub">지장간과 계절(월지)의 힘을 반영한 세력 비율이에요.</p>
        <div className="el-bars">
          {ELEMENTS.map((e) => (
            <div className="el-bar" key={e}>
              <span className="name"><span className="el-dot" style={{ background: `var(--${e})` }} />{ELEMENT_KO[e]} {ELEMENT_HANJA[e]}</span>
              <div className="track"><div className="fill" style={{ width: `${report.balance.strength[e]}%`, background: `var(--${e})` }} /></div>
              <span className="val">{report.balance.strength[e]}% · {report.balance.counts[e]}자</span>
            </div>
          ))}
        </div>
        <div className="stat-row">
          <div className="stat"><small>가장 강한 기운</small><strong>{ELEMENT_KO[report.balance.dominant]}</strong></div>
          <div className="stat"><small>일간의 힘</small><strong>{report.strength.level}</strong></div>
          <div className="stat"><small>보완하면 좋은 기운</small><strong>{report.helpful.map((e) => ELEMENT_KO[e]).join('·')}</strong></div>
        </div>
        <div className="callout">
          <p>{report.helpfulReason}</p>
          {report.elementAdvice.map((a) => (
            <p key={a.element}>
              <b>{ELEMENT_KO[a.element]}({ELEMENT_HANJA[a.element]}) {a.kind === 'lack' ? '부족' : '과다'}</b> · {a.text}
            </p>
          ))}
        </div>
      </section>

      <section className="card">
        <div className="section-label">생활 속 개운법</div>
        <h2>{ELEMENT_KO[helpfulMain]}({ELEMENT_HANJA[helpfulMain]})의 기운을 채워보세요</h2>
        <p className="sub">{ht.nature} · {ht.virtue}</p>
        <div className="lucky">
          <div className="lucky-item">
            <small>행운의 색</small>
            <strong>{ht.colors.map((c) => <span key={c.name} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}><span className="swatch" style={{ background: c.hex }} />{c.name}</span>)}</strong>
          </div>
          <div className="lucky-item"><small>행운의 숫자</small><strong>{ht.numbers.join(', ')}</strong></div>
          <div className="lucky-item"><small>좋은 방향</small><strong>{ht.direction}</strong></div>
          <div className="lucky-item"><small>기운이 강해지는 때</small><strong>{ht.season}</strong></div>
        </div>
        <ul className="tips">{ht.boost.map((t) => <li key={t}>{t}</li>)}</ul>
      </section>

      <section className="card">
        <div className="section-label">타고난 기질</div>
        <h2>{STEMS[r.day.stem]}{ELEMENT_KO[me]}({STEMS_HANJA[r.day.stem]}{ELEMENT_HANJA[me]}) 일간</h2>
        <p className="sub">{stemIsYang(r.day.stem) ? '양(陽)' : '음(陰)'}의 {ELEMENT_KO[me]} · {dm.image}</p>
        <div className="prose"><p>{dm.summary}</p></div>
        <div className="kv">
          <div><small>강점</small><p>{dm.strengths}</p></div>
          <div><small>이런 점은 챙겨요</small><p>{dm.cautions}</p></div>
          <div><small>잘 맞는 환경</small><p>{dm.style}</p></div>
        </div>
      </section>

      <section className="card">
        <div className="section-label">십성 분석</div>
        <h2>내 안의 다섯 가지 힘</h2>
        <p className="sub">일간을 기준으로 나머지 글자들이 맡는 역할이에요.</p>
        <div className="group-bars">
          {GROUP_ORDER.map((g) => (
            <div key={g} className={`gbar ${g === report.strongGroup ? 'top' : ''}`}>
              <span className="pct">{report.groups[g]}%</span>
              <div className="col" style={{ height: `${Math.max(6, (report.groups[g] / maxGroup) * 100)}%` }} />
            </div>
          ))}
        </div>
        <div className="glabels">
          {GROUP_ORDER.map((g) => <div key={g}>{GROUP_TEXT[g].name}<small>{GROUP_TEXT[g].meaning.split(',')[0]}</small></div>)}
        </div>
        <div className="kv">
          <div>
            <small>가장 두드러진 힘 · {GROUP_TEXT[report.strongGroup].name}({GROUP_TEXT[report.strongGroup].gods})</small>
            <p>{GROUP_TEXT[report.strongGroup].strong}</p>
          </div>
          <div>
            <small>보완하면 좋은 힘 · {GROUP_TEXT[report.weakGroup].name}({GROUP_TEXT[report.weakGroup].gods})</small>
            <p>{GROUP_TEXT[report.weakGroup].weak}</p>
          </div>
        </div>
      </section>

      <section className="card">
        <div className="section-label">대운 흐름</div>
        <h2>10년마다 바뀌는 큰 운</h2>
        <p className="sub">
          {r.daewoon.forward ? '순행' : '역행'} · 대운수 {r.daewoon.startAge} (만 {r.daewoon.startAgeExact.toFixed(1)}세에 시작)
        </p>
        <div className="daewoon">
          {r.daewoon.cycles.map((c, i) => {
            const god = tenGod(r.day.stem, c.pillar.stem);
            return (
              <div key={c.index} className={`dw ${i === report.currentDaewoonIndex ? 'now' : ''}`}>
                <div className="age">{c.startAge}세</div>
                <div className="gz">
                  <span style={{ color: i === report.currentDaewoonIndex ? undefined : `var(--${STEM_ELEMENT[c.pillar.stem]})` }}>{STEMS_HANJA[c.pillar.stem]}</span>
                  <span style={{ color: i === report.currentDaewoonIndex ? undefined : `var(--${BRANCH_ELEMENT[c.pillar.branch]})` }}>{BRANCHES_HANJA[c.pillar.branch]}</span>
                </div>
                <div className="yr">{c.startYear}~</div>
                <div className="gd">{god}</div>
              </div>
            );
          })}
        </div>
        {report.currentDaewoonIndex >= 0 && (() => {
          const c = r.daewoon.cycles[report.currentDaewoonIndex];
          const god = tenGod(r.day.stem, c.pillar.stem);
          return (
            <div className="callout">
              <p><b>지금은 {STEMS[c.pillar.stem]}{BRANCHES[c.pillar.branch]} 대운 ({c.startYear}~{c.startYear + 9})</b></p>
              <p>대운의 천간이 {god}에 해당해요. {GOD_FLOW[god]}</p>
            </div>
          );
        })()}
      </section>

      <section className="card">
        <div className="section-label">세운</div>
        <h2>올해와 내년의 흐름</h2>
        <p className="sub">그해의 천간이 나에게 어떤 역할로 들어오는지 봤어요.</p>
        {report.years.map((y) => (
          <div className="year-card" key={y.year}>
            <header>
              <strong>{y.year}년 {STEMS[y.pillar.stem]}{BRANCHES[y.pillar.branch]}년 ({STEMS_HANJA[y.pillar.stem]}{BRANCHES_HANJA[y.pillar.branch]})</strong>
              <span>{y.god}</span>
            </header>
            <p>{y.text}</p>
          </div>
        ))}
      </section>

      </>}

      <p className="disclaimer">
        운결의 풀이는 전통 명리학 이론에 바탕을 둔 참고용 콘텐츠예요. 건강, 투자, 결혼 등 중요한 결정은 전문가와 상의하고 스스로 판단해 주세요.
        만세력 계산은 한국천문연구원 절기 시각과 1분 이내로 일치하도록 검증했어요.
      </p>
      </div>
    </>
  );
}
