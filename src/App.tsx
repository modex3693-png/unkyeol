import { useEffect, useState } from 'react';
import BirthForm, { type FormValues } from './components/BirthForm';
import Result from './components/Result';
import { calculateSaju, type SajuResult } from './engine/saju';

const STORAGE_KEY = 'unkyeol:last-input';

export default function App() {
  const [result, setResult] = useState<SajuResult | null>(null);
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
  }, [result]);

  useEffect(() => {
    const onPop = () => setResult(null);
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
    setResult(r);
  };

  const goHome = () => {
    if (history.state?.view === 'result') history.back();
    else setResult(null);
  };

  return (
    <div className="app">
      <header className="topbar">
        <button className="brand" onClick={goHome} aria-label="운결 처음으로">
          <span className="brand-mark">운결</span>
          <span className="brand-hanja">運結</span>
        </button>
        {result && (
          <button className="topbar-action" onClick={goHome}>
            다시 입력
          </button>
        )}
      </header>
      {result ? <Result result={result} name={name} /> : <BirthForm onSubmit={handleSubmit} initial={initial} />}
      <footer className="footer">
        <div className="brand-mark">운결</div>
        <div>천문 계산 기반 정통 만세력</div>
      </footer>
    </div>
  );
}
