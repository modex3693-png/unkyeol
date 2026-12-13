import { useEffect, useState } from 'react';
import BirthForm, { type FormValues } from './components/BirthForm';
import Result from './components/Result';
import Tarot from './components/Tarot';
import { calculateSaju, type SajuResult } from './engine/saju';

const STORAGE_KEY = 'unkyeol:last-input';

export default function App() {
  const [result, setResult] = useState<SajuResult | null>(null);
  const [tarot, setTarot] = useState(false);
  const [name, setName] = useState('');
  const [initial] = useState<FormValues | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as FormValues) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [result, tarot]);

  useEffect(() => {
    const onPop = (e: PopStateEvent) => {
      const v = e.state?.view;
      setTarot(v === 'tarot');
      if (v !== 'result' && v !== 'tarot') setResult(null);
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const handleSubmit = (v: FormValues) => {
    const r = calculateSaju(v.input);
    setName(v.name.trim());
    try {
      if (v.remember) localStorage.setItem(STORAGE_KEY, JSON.stringify(v));
      else localStorage.removeItem(STORAGE_KEY);
    } catch {
      /* 저장소를 쓸 수 없는 환경은 무시 */
    }
    history.pushState({ view: 'result' }, '');
    setTarot(false);
    setResult(r);
  };

  const goHome = () => {
    if (history.state?.view === 'result' || history.state?.view === 'tarot') history.back();
    else {
      setTarot(false);
      setResult(null);
    }
  };

  const openTarot = () => {
    history.pushState({ view: 'tarot' }, '');
    setTarot(true);
  };

  const closeTarot = () => {
    if (history.state?.view === 'tarot') history.back();
    else setTarot(false);
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={goHome} aria-label="운결 처음으로">
          <span className="brand-mark">운결</span>
          <span className="brand-hanja">運結</span>
        </button>
        <div className="topbar-actions">
          {tarot ? (
            <button className="topbar-action" onClick={closeTarot}>
              {result ? '내 사주로' : '사주 보기'}
            </button>
          ) : (
            <>
              <button className="topbar-action tarot-link" onClick={openTarot}>타로</button>
              {result && (
                <button className="topbar-action" onClick={goHome}>
                  다시 입력
                </button>
              )}
            </>
          )}
        </div>
      </header>
      {tarot ? (
        <Tarot />
      ) : result ? (
        <Result result={result} name={name} />
      ) : (
        <BirthForm onSubmit={handleSubmit} initial={initial} onTarot={openTarot} />
      )}
      <footer className="footer">
        <div className="brand-mark">운결</div>
        <div>천문 계산 기반 정통 만세력</div>
      </footer>
    </div>
  );
}
