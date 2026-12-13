import { useState, type FormEvent } from 'react';
import Celestial, { Nebula, ShootingStars, StarField, useParallax } from './Celestial';
import { CITIES } from '../engine/cities';
import { SajuInputError, calculateSaju, type BirthInput, type TimeCorrection, type ZasiRule } from '../engine/saju';

export interface FormValues {
  name: string;
  input: BirthInput;
  cityId: string;
  remember: boolean;
}

interface Props {
  onSubmit: (v: FormValues) => void;
  onTarot?: () => void;
  initial: FormValues | null;
}

const pad = (n: number) => String(n).padStart(2, '0');

export default function BirthForm({ onSubmit, initial, onTarot }: Props) {
  const i = initial?.input;
  const [name, setName] = useState(initial?.name ?? '');
  const [gender, setGender] = useState<BirthInput['gender']>(i?.gender ?? 'female');
  const [calendar, setCalendar] = useState<BirthInput['calendar']>(i?.calendar ?? 'solar');
  const [leap, setLeap] = useState(i?.leapMonth ?? false);
  const [year, setYear] = useState(i ? String(i.year) : '');
  const [month, setMonth] = useState(i ? String(i.month) : '');
  const [day, setDay] = useState(i ? String(i.day) : '');
  const [time, setTime] = useState(i && i.hour !== null ? `${pad(i.hour)}:${pad(i.minute ?? 0)}` : '');
  const [unknownTime, setUnknownTime] = useState(i ? i.hour === null : false);
  const [cityId, setCityId] = useState(initial?.cityId ?? 'seoul');
  const [zasi, setZasi] = useState<ZasiRule>(i?.zasi ?? 'standard');
  const [correction, setCorrection] = useState<TimeCorrection>(i?.correction ?? 'mean');
  const [remember, setRemember] = useState(initial?.remember ?? true);
  const [error, setError] = useState('');
  const heroRef = useParallax<HTMLElement>();

  const submit = (e: FormEvent) => {
    e.preventDefault();
    setError('');
    const y = Number(year), m = Number(month), d = Number(day);
    if (!y || !m || !d) return setError('생년월일을 모두 입력해 주세요.');
    if (y < 1900 || y > 2050) return setError('1900년부터 2050년 사이의 연도를 입력해 주세요.');
    if (m < 1 || m > 12) return setError('월은 1부터 12 사이로 입력해 주세요.');
    if (d < 1 || d > 31) return setError('일은 1부터 31 사이로 입력해 주세요.');
    let hour: number | null = null, minute: number | null = null;
    if (!unknownTime) {
      const mt = time.match(/^(\d{1,2}):(\d{2})$/);
      if (!mt) return setError('태어난 시간을 입력하거나 "시간을 몰라요"를 선택해 주세요.');
      hour = Number(mt[1]);
      minute = Number(mt[2]);
    }
    const city = CITIES.find((c) => c.id === cityId) ?? CITIES[0];
    const input: BirthInput = {
      calendar, year: y, month: m, day: d, leapMonth: calendar === 'lunar' && leap,
      hour, minute, gender, longitude: city.longitude, zasi, correction,
    };
    try {
      calculateSaju(input); // 입력 검증
    } catch (err) {
      return setError(err instanceof SajuInputError ? err.message : '계산 중 문제가 생겼어요. 입력값을 확인해 주세요.');
    }
    onSubmit({ name, input, cityId, remember });
  };

  return (
    <div className="home">
      <section className="hero mystic" ref={heroRef}>
        <Nebula />
        <StarField count={90} />
        <ShootingStars />
        <Celestial />
        <div className="hero-copy">
          <p className="eyebrow">運結 · 정통 만세력</p>
          <h1>
            태어난 순간의 하늘을
            <br />
            정확하게 읽습니다
          </h1>
          <p>별과 절기의 움직임을 분 단위로 계산해 당신의 사주팔자를 세워요.</p>
          <a className="hero-cta" href="#birth-form">내 사주 보러 가기</a>
          {onTarot && <button type="button" className="hero-tarot" onClick={onTarot}>✦ 타로 한 장 뽑기</button>}
        </div>
      </section>

      <form id="birth-form" className="card lift form-glass" onSubmit={submit} noValidate>
        <div className="section-label">기본 정보</div>
        <h2>생년월일시를 알려주세요</h2>
        <p className="sub">입력한 정보는 이 기기에만 저장돼요.</p>

        {error && <div className="error" role="alert">{error}</div>}

        <div className="field">
          <label htmlFor="name">이름 (선택)</label>
          <input id="name" className="input" value={name} onChange={(e) => setName(e.target.value)} placeholder="결과 화면에 표시돼요" maxLength={20} autoComplete="off" />
        </div>

        <div className="field">
          <span className="field-label">성별</span>
          <div className="segmented" role="group" aria-label="성별">
            <button type="button" aria-pressed={gender === 'female'} onClick={() => setGender('female')}>여성</button>
            <button type="button" aria-pressed={gender === 'male'} onClick={() => setGender('male')}>남성</button>
          </div>
        </div>

        <div className="field">
          <span className="field-label">생년월일</span>
          <div className="segmented" role="group" aria-label="달력 종류" style={{ marginBottom: 10 }}>
            <button type="button" aria-pressed={calendar === 'solar'} onClick={() => setCalendar('solar')}>양력</button>
            <button type="button" aria-pressed={calendar === 'lunar'} onClick={() => setCalendar('lunar')}>음력</button>
          </div>
          <div className="row">
            <input className="input grow2" inputMode="numeric" placeholder="연도" value={year} maxLength={4}
              onChange={(e) => setYear(e.target.value.replace(/\D/g, ''))} aria-label="태어난 연도" />
            <input className="input" inputMode="numeric" placeholder="월" value={month} maxLength={2}
              onChange={(e) => setMonth(e.target.value.replace(/\D/g, ''))} aria-label="태어난 월" />
            <input className="input" inputMode="numeric" placeholder="일" value={day} maxLength={2}
              onChange={(e) => setDay(e.target.value.replace(/\D/g, ''))} aria-label="태어난 일" />
          </div>
          {calendar === 'lunar' && (
            <label className="check">
              <input type="checkbox" checked={leap} onChange={(e) => setLeap(e.target.checked)} />
              윤달이에요
            </label>
          )}
        </div>

        <div className="field">
          <label htmlFor="time">태어난 시간</label>
          <input id="time" type="time" className="input" value={unknownTime ? '' : time} disabled={unknownTime}
            onChange={(e) => setTime(e.target.value)} />
          <label className="check">
            <input type="checkbox" checked={unknownTime} onChange={(e) => setUnknownTime(e.target.checked)} />
            시간을 몰라요
          </label>
          <div className="hint">출생증명서나 산모수첩의 시각을 그대로 입력하세요. 서머타임은 자동으로 반영돼요.</div>
        </div>

        <div className="field">
          <label htmlFor="city">태어난 곳</label>
          <select id="city" className="select" value={cityId} onChange={(e) => setCityId(e.target.value)}>
            {CITIES.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <div className="hint">경도에 따라 태어난 시각을 보정해요. (서울은 약 32분)</div>
        </div>

        <details className="advanced">
          <summary>계산 기준 설정</summary>
          <div className="field" style={{ marginTop: 14 }}>
            <span className="field-label">밤 11시~자정 출생 (자시)</span>
            <div className="radio-list">
              <label className="radio">
                <input type="radio" name="zasi" checked={zasi === 'standard'} onChange={() => setZasi('standard')} />
                <span><strong>밤 11시부터 다음 날로 보기 (기본)</strong><small>자시가 하루의 시작이라는 전통 방식</small></span>
              </label>
              <label className="radio">
                <input type="radio" name="zasi" checked={zasi === 'split'} onChange={() => setZasi('split')} />
                <span><strong>야자시·조자시 구분</strong><small>자정 전까지는 당일 일주를 유지</small></span>
              </label>
            </div>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <span className="field-label">시간 보정</span>
            <div className="radio-list">
              <label className="radio">
                <input type="radio" name="corr" checked={correction === 'mean'} onChange={() => setCorrection('mean')} />
                <span><strong>출생지 경도 보정 (기본)</strong><small>지방평균태양시. 가장 널리 쓰는 방식</small></span>
              </label>
              <label className="radio">
                <input type="radio" name="corr" checked={correction === 'apparent'} onChange={() => setCorrection('apparent')} />
                <span><strong>진태양시</strong><small>경도에 균시차(계절별 최대 ±16분)까지 보정</small></span>
              </label>
              <label className="radio">
                <input type="radio" name="corr" checked={correction === 'none'} onChange={() => setCorrection('none')} />
                <span><strong>보정 안 함</strong><small>시계 시각 그대로 사용</small></span>
              </label>
            </div>
          </div>
        </details>

        <button type="submit" className="btn-primary">내 사주 보기</button>
        <label className="check" style={{ display: 'flex', justifyContent: 'center' }}>
          <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
          이 기기에 입력 정보 기억하기
        </label>
        <p className="privacy-note">입력 정보는 서버로 전송되지 않고, 계산은 모두 기기 안에서 이루어져요.</p>
        {initial && (
          <p className="privacy-note">
            <button type="button" className="link-btn" onClick={() => {
              try { localStorage.removeItem('unkyeol:last-input'); } catch { /* 무시 */ }
              setName(''); setYear(''); setMonth(''); setDay(''); setTime(''); setUnknownTime(false); setRemember(false);
            }}>이 기기에 저장된 정보 삭제</button>
          </p>
        )}
      </form>
    </div>
  );
}
