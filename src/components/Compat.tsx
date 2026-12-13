import { useMemo, useState, type FormEvent } from 'react';
import { BRANCHES, ELEMENT_KO, STEMS, STEMS_HANJA, STEM_ELEMENT, ZODIAC } from '../engine/constants';
import { CITIES } from '../engine/cities';
import { compatibility } from '../engine/compat';
import { SajuInputError, calculateSaju, type BirthInput, type SajuResult } from '../engine/saju';
import { GOD_ROLE, RELATION_ADVICE, RELATION_LABEL, scoreHeadline, type RelationType } from '../content/compat';

const KEY = 'unkyeol:partner';
interface Saved { name: string; input: BirthInput; cityId: string; rel: RelationType }
const pad = (n: number) => String(n).padStart(2, '0');

function load(): Saved | null {
  try { const r = localStorage.getItem(KEY); return r ? JSON.parse(r) : null; } catch { return null; }
}

function Ring({ value }: { value: number }) {
  const r = 52, c = 2 * Math.PI * r;
  return (
    <svg className="ring" viewBox="0 0 128 128" role="img" aria-label={`궁합 지표 ${value}점`}>
      <circle cx="64" cy="64" r={r} fill="none" stroke="rgba(214,189,138,0.18)" strokeWidth="8" />
      <circle cx="64" cy="64" r={r} fill="none" stroke="var(--gold-2)" strokeWidth="8" strokeLinecap="round"
        strokeDasharray={`${(c * value) / 100} ${c}`} transform="rotate(-90 64 64)" />
      <text x="64" y="70" textAnchor="middle" className="ring-num">{value}</text>
      <text x="64" y="90" textAnchor="middle" className="ring-sub">/ 100</text>
    </svg>
  );
}

export default function Compat({ me, myName }: { me: SajuResult; myName: string }) {
  const saved = useMemo(load, []);
  const si = saved?.input;
  const [rel, setRel] = useState<RelationType>(saved?.rel ?? 'lover');
  const [name, setName] = useState(saved?.name ?? '');
  const [gender, setGender] = useState<BirthInput['gender']>(si?.gender ?? (me.input.gender === 'female' ? 'male' : 'female'));
  const [calendar, setCalendar] = useState<BirthInput['calendar']>(si?.calendar ?? 'solar');
  const [leap, setLeap] = useState(si?.leapMonth ?? false);
  const [year, setYear] = useState(si ? String(si.year) : '');
  const [month, setMonth] = useState(si ? String(si.month) : '');
  const [day, setDay] = useState(si ? String(si.day) : '');
  const [time, setTime] = useState(si && si.hour !== null ? `${pad(si.hour)}:${pad(si.minute ?? 0)}` : '');
  const [unknown, setUnknown] = useState(si ? si.hour === null : false);
  const [cityId, setCityId] = useState(saved?.cityId ?? 'seoul');
  const [error, setError] = useState('');
  const [partner, setPartner] = useState<SajuResult | null>(null);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const y = Number(year), m = Number(month), d = Number(day);
    if (!y || !m || !d) return setError('상대의 생년월일을 모두 입력해 주세요.');
    let hour: number | null = null, minute: number | null = null;
    if (!unknown) {
      const mt = time.match(/^(\d{1,2}):(\d{2})$/);
      if (!mt) return setError('태어난 시간을 입력하거나 "시간을 몰라요"를 선택해 주세요.');
      hour = Number(mt[1]); minute = Number(mt[2]);
    }
    const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];
    const input: BirthInput = { calendar, year: y, month: m, day: d, leapMonth: calendar === 'lunar' && leap, hour, minute, gender, longitude: city.longitude, zasi: me.input.zasi, correction: me.input.correction };
    try {
      const r = calculateSaju(input);
      setPartner(r);
      try { localStorage.setItem(KEY, JSON.stringify({ name, input, cityId, rel })); } catch { /* 무시 */ }
      setTimeout(() => document.getElementById('compat-result')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
    } catch (err) {
      setError(err instanceof SajuInputError ? err.message : '계산 중 문제가 생겼어요. 입력값을 확인해 주세요.');
    }
  };

  const res = partner ? compatibility(me, partner) : null;
  const meLabel = myName || '나';
  const pLabel = name.trim() || '상대';

  return (
    <>
      <form className="card lift form-glass compat-form" onSubmit={submit} noValidate>
        <div className="section-label">궁합</div>
        <h2>누구와의 궁합이 궁금하세요?</h2>
        <p className="sub">두 사람의 원국을 비교해 관계의 흐름을 살펴봐요.</p>
        {error && <div className="error" role="alert">{error}</div>}
        <div className="field">
          <span className="field-label">관계</span>
          <div className="rel-chips">
            {(Object.keys(RELATION_LABEL) as RelationType[]).map((k) => (
              <button type="button" key={k} aria-pressed={rel === k} onClick={() => setRel(k)}>{RELATION_LABEL[k]}</button>
            ))}
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="p-name">상대 이름 (선택)</label>
            <input id="p-name" className="input" value={name} onChange={(e) => setName(e.target.value)} maxLength={20} autoComplete="off" />
          </div>
          <div className="field">
            <span className="field-label">성별</span>
            <div className="segmented" role="group" aria-label="상대 성별">
              <button type="button" aria-pressed={gender === 'female'} onClick={() => setGender('female')}>여성</button>
              <button type="button" aria-pressed={gender === 'male'} onClick={() => setGender('male')}>남성</button>
            </div>
          </div>
        </div>
        <div className="field">
          <span className="field-label">생년월일</span>
          <div className="segmented" role="group" aria-label="달력 종류" style={{ marginBottom: 10 }}>
            <button type="button" aria-pressed={calendar === 'solar'} onClick={() => setCalendar('solar')}>양력</button>
            <button type="button" aria-pressed={calendar === 'lunar'} onClick={() => setCalendar('lunar')}>음력</button>
          </div>
          <div className="row">
            <input className="input grow2" inputMode="numeric" placeholder="연도" value={year} maxLength={4} onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))} aria-label="상대 태어난 연도" />
            <input className="input" inputMode="numeric" placeholder="월" value={month} maxLength={2} onChange={(e) => setMonth(e.target.value.replace(/\D/g, ''))} aria-label="상대 태어난 월" />
            <input className="input" inputMode="numeric" placeholder="일" value={day} maxLength={2} onChange={(e) => setDay(e.target.value.replace(/\D/g, ''))} aria-label="상대 태어난 일" />
          </div>
          {calendar === 'lunar' && (
            <label className="check"><input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} />윤달이에요</label>
          )}
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="p-time">태어난 시간</label>
            <input id="p-time" type="time" className="input" value={unknown ? '' : time} disabled={unknown} onChange={(e) => setTime(e.target.value)} />
            <label className="check"><input type="checkbox" checked={unknown} onChange={(e) => setUnknown(e.target.checked)} />시간을 몰라요</label>
          </div>
          <div className="field">
            <label htmlFor="p-city">태어난 곳</label>
            <select id="p-city" className="select" value={cityId} onChange={(e) => setCityId(e.target.value)}>
              {CITIES.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
        </div>
        <button type="submit" className="btn-primary">궁합 보기</button>
        <p className="privacy-note">상대 정보도 이 기기에만 저장되고 서버로 보내지 않아요.</p>
      </form>

      {res && partner && (
        <>
          <section className="card compat-hero" id="compat-result">
            <div className="section-label">{RELATION_LABEL[rel]} 궁합</div>
            <h2>{scoreHeadline(res.score, rel)}</h2>
            <div className="pair">
              <div className="person">
                <div className={`pglyph el-${STEM_ELEMENT[me.day.stem]}`}>{STEMS_HANJA[me.day.stem]}</div>
                <strong>{meLabel}</strong>
                <small>{STEMS[me.day.stem]}{ELEMENT_KO[STEM_ELEMENT[me.day.stem]]} · {ZODIAC[me.year.branch]}띠</small>
              </div>
              <Ring value={res.score} />
              <div className="person">
                <div className={`pglyph el-${STEM_ELEMENT[partner.day.stem]}`}>{STEMS_HANJA[partner.day.stem]}</div>
                <strong>{pLabel}</strong>
                <small>{STEMS[partner.day.stem]}{ELEMENT_KO[STEM_ELEMENT[partner.day.stem]]} · {ZODIAC[partner.year.branch]}띠</small>
              </div>
            </div>
            <div className="el-bars" style={{ marginTop: 20 }}>
              {([['소통', res.sub.communication], ['감정', res.sub.emotion], ['가치관', res.sub.values], ['보완', res.sub.complement]] as const).map(([k, v]) => (
                <div className="el-bar" key={k}>
                  <span className="name">{k}</span>
                  <div className="track"><div className="fill" style={{ width: `${v}%`, background: 'var(--navy)' }} /></div>
                  <span className="val">{v}</span>
                </div>
              ))}
            </div>
          </section>

          <section className="card">
            <div className="section-label">서로에게 어떤 사람인가</div>
            <h2>두 사람의 역할</h2>
            <div className="kv">
              <div><small>{meLabel}에게 {pLabel}은(는) · {res.godBtoA}</small><p>{GOD_ROLE[res.godBtoA]}</p></div>
              <div><small>{pLabel}에게 {meLabel}은(는) · {res.godAtoB}</small><p>{GOD_ROLE[res.godAtoB]}</p></div>
            </div>
            {(res.aGetsFromB.length > 0 || res.bGetsFromA.length > 0) && (
              <div className="callout">
                {res.aGetsFromB.length > 0 && <p>{pLabel}은(는) {meLabel}에게 부족한 <b>{res.aGetsFromB.map((e) => ELEMENT_KO[e]).join('·')}</b> 기운을 채워줘요.</p>}
                {res.bGetsFromA.length > 0 && <p>{meLabel}은(는) {pLabel}에게 부족한 <b>{res.bGetsFromA.map((e) => ELEMENT_KO[e]).join('·')}</b> 기운을 채워줘요.</p>}
              </div>
            )}
          </section>

          <section className="card">
            <div className="section-label">관계 조언</div>
            <h2>더 좋은 관계를 위해</h2>
            <div className="kv two">
              <div><small>이렇게 하면 좋아요</small><p>{RELATION_ADVICE[rel].good}</p></div>
              <div><small>이건 챙겨요</small><p>{RELATION_ADVICE[rel].care}</p></div>
            </div>
          </section>

          <section className="card">
            <div className="section-label">점수 근거</div>
            <h2>이 점수는 이렇게 나왔어요</h2>
            <p className="sub">기본 62점에서 두 사람의 일간, 일지, 띠, 오행 보완 관계를 더하고 뺐어요.</p>
            <ul className="factor-list">
              {res.factors.map((f) => (
                <li key={f.text}><span className={f.delta >= 0 ? 'plus' : 'minus'}>{f.delta >= 0 ? '+' : ''}{f.delta}</span>{f.text}</li>
              ))}
              {res.factors.length === 1 && <li><span className="plus">0</span>일지와 띠 사이에 특별히 부딪히거나 합하는 관계는 없어요.</li>}
            </ul>
            <p className="hint" style={{ marginTop: 12 }}>
              {meLabel} 일주 {STEMS[me.day.stem]}{BRANCHES[me.day.branch]} · {pLabel} 일주 {STEMS[partner.day.stem]}{BRANCHES[partner.day.branch]}. 궁합은 관계를 이해하기 위한 참고 지표이며, 관계의 성패를 단정하지 않아요.
            </p>
          </section>
        </>
      )}
    </>
  );
}
