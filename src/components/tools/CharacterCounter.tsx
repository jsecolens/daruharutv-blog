'use client';

import { useEffect, useMemo, useRef, useState } from 'react';

interface Item {
  id: number;
  title: string;
  text: string;
  limit: number; // 0 = 제한 없음
}

type LimitBasis = 'withSpace' | 'withoutSpace' | 'bytes2';

const STORAGE_KEY = 'daruharu-tools-cover-letter-v1';
const MAX_ITEMS = 8;

const LIMIT_BASIS_LABEL: Record<LimitBasis, string> = {
  withSpace: '공백 포함',
  withoutSpace: '공백 제외',
  bytes2: '바이트(한글 2byte)',
};

const SPEECH_SPEED = [
  { key: 'slow', label: '천천히', cpm: 250 },
  { key: 'normal', label: '보통', cpm: 300 },
  { key: 'fast', label: '빠르게', cpm: 350 },
] as const;

type SpeedKey = (typeof SPEECH_SPEED)[number]['key'];

function countText(raw: string) {
  const text = raw.replace(/\r\n/g, '\n');
  const chars = Array.from(text);
  let bytes2 = 0;
  let bytes3 = 0;
  for (const ch of chars) {
    const code = ch.codePointAt(0) ?? 0;
    if (ch === '\n') {
      // 대부분의 채용 사이트는 줄바꿈을 CR+LF(2byte)로 저장
      bytes2 += 2;
      bytes3 += 2;
    } else if (code <= 0x7f) {
      bytes2 += 1;
      bytes3 += 1;
    } else {
      bytes2 += 2;
      bytes3 += code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
    }
  }
  const withoutSpace = chars.filter((c) => !/\s/.test(c)).length;
  const lines = text.length === 0 ? 0 : text.split('\n').length;
  const lineBreaks = text.length === 0 ? 0 : lines - 1;
  return {
    withSpace: chars.length,
    withoutSpace,
    bytes2,
    bytes3,
    lines,
    lineBreaks,
  };
}

function formatSeconds(totalSeconds: number) {
  const s = Math.max(0, Math.round(totalSeconds));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return m > 0 ? `${m}분 ${r}초` : `${r}초`;
}

function formatClock(ms: number) {
  const totalTenths = Math.floor(ms / 100);
  const m = Math.floor(totalTenths / 600);
  const s = Math.floor((totalTenths % 600) / 10);
  const t = totalTenths % 10;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}.${t}`;
}

const defaultItems = (): Item[] => [{ id: 1, title: '문항 1', text: '', limit: 0 }];

export default function CharacterCounter() {
  const [items, setItems] = useState<Item[]>(defaultItems);
  const [activeId, setActiveId] = useState(1);
  const [basis, setBasis] = useState<LimitBasis>('withSpace');
  const [speed, setSpeed] = useState<SpeedKey>('normal');
  const [loaded, setLoaded] = useState(false);
  const [copied, setCopied] = useState(false);

  // 저장된 내용 불러오기 (브라우저에만 저장)
  // 정적 페이지라 서버 렌더와 맞추기 위해 마운트 후에 localStorage를 읽음
  /* eslint-disable react-hooks/set-state-in-effect */
  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed.items) && parsed.items.length > 0) {
          setItems(parsed.items);
          setActiveId(parsed.activeId ?? parsed.items[0].id);
        }
        if (parsed.basis && parsed.basis in LIMIT_BASIS_LABEL) setBasis(parsed.basis);
      }
    } catch {
      // 저장 데이터가 깨졌으면 무시
    }
    setLoaded(true);
  }, []);
  /* eslint-enable react-hooks/set-state-in-effect */

  useEffect(() => {
    if (!loaded) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ items, activeId, basis }));
    } catch {
      // 저장 공간 부족 등은 무시
    }
  }, [items, activeId, basis, loaded]);

  const active = items.find((i) => i.id === activeId) ?? items[0];
  const stats = useMemo(() => countText(active.text), [active.text]);

  const current = stats[basis];
  const over = active.limit > 0 && current > active.limit;
  const ratio = active.limit > 0 ? Math.min(100, (current / active.limit) * 100) : 0;

  const cpm = SPEECH_SPEED.find((s) => s.key === speed)!.cpm;
  const speechSeconds = (stats.withoutSpace / cpm) * 60;

  const updateActive = (patch: Partial<Item>) => {
    setItems((prev) => prev.map((i) => (i.id === active.id ? { ...i, ...patch } : i)));
  };

  const addItem = () => {
    if (items.length >= MAX_ITEMS) return;
    const id = Math.max(...items.map((i) => i.id)) + 1;
    setItems((prev) => [...prev, { id, title: `문항 ${prev.length + 1}`, text: '', limit: 0 }]);
    setActiveId(id);
  };

  const removeActive = () => {
    if (items.length <= 1) {
      if (active.text && !confirm('이 문항의 내용을 모두 지울까요?')) return;
      setItems(defaultItems());
      setActiveId(1);
      return;
    }
    if (active.text && !confirm(`'${active.title}'을(를) 삭제할까요? 작성한 내용도 함께 지워집니다.`)) return;
    const idx = items.findIndex((i) => i.id === active.id);
    const next = items.filter((i) => i.id !== active.id);
    setItems(next);
    setActiveId(next[Math.max(0, idx - 1)].id);
  };

  const copyText = async () => {
    try {
      await navigator.clipboard.writeText(active.text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {
      alert('복사에 실패했습니다. 직접 선택해서 복사해 주세요.');
    }
  };

  return (
    <div className="space-y-8">
      {/* 글자수 세기 */}
      <section className="bg-white rounded-2xl shadow-md border border-gray-200 p-4 sm:p-6">
        {/* 문항 탭 */}
        <div className="flex flex-wrap items-center gap-2 mb-4">
          {items.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveId(item.id)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                item.id === active.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {item.title || '제목 없음'}
            </button>
          ))}
          {items.length < MAX_ITEMS && (
            <button
              onClick={addItem}
              className="px-3 py-1.5 rounded-lg text-sm font-medium border border-dashed border-gray-400 text-gray-600 hover:border-blue-500 hover:text-blue-600"
            >
              + 문항 추가
            </button>
          )}
        </div>

        {/* 문항 설정 */}
        <div className="grid sm:grid-cols-3 gap-3 mb-3">
          <label className="block">
            <span className="block text-xs font-semibold text-gray-600 mb-1">문항 이름</span>
            <input
              type="text"
              value={active.title}
              onChange={(e) => updateActive({ title: e.target.value.slice(0, 30) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="예: 지원동기"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-gray-600 mb-1">제한 글자수 (없으면 비워두기)</span>
            <input
              type="number"
              inputMode="numeric"
              min={0}
              value={active.limit || ''}
              onChange={(e) => updateActive({ limit: Math.max(0, parseInt(e.target.value || '0', 10) || 0) })}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              placeholder="예: 1000"
            />
          </label>
          <label className="block">
            <span className="block text-xs font-semibold text-gray-600 mb-1">제한 기준</span>
            <select
              value={basis}
              onChange={(e) => setBasis(e.target.value as LimitBasis)}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {(Object.keys(LIMIT_BASIS_LABEL) as LimitBasis[]).map((k) => (
                <option key={k} value={k}>
                  {LIMIT_BASIS_LABEL[k]}
                </option>
              ))}
            </select>
          </label>
        </div>

        <textarea
          value={active.text}
          onChange={(e) => updateActive({ text: e.target.value })}
          rows={12}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl text-base leading-relaxed focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-y"
          placeholder="자기소개서 내용을 붙여넣거나 바로 작성해 보세요. 입력한 내용은 이 브라우저에만 저장되고, 어디에도 전송되지 않습니다."
        />

        {/* 진행 바 */}
        {active.limit > 0 && (
          <div className="mt-3">
            <div className="flex justify-between text-sm mb-1">
              <span className={over ? 'text-red-600 font-semibold' : 'text-gray-700'}>
                {LIMIT_BASIS_LABEL[basis]} {current.toLocaleString()} / {active.limit.toLocaleString()}
              </span>
              <span className={over ? 'text-red-600 font-semibold' : 'text-gray-500'}>
                {over
                  ? `${(current - active.limit).toLocaleString()} 초과`
                  : `${(active.limit - current).toLocaleString()} 남음`}
              </span>
            </div>
            <div className="h-2.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full transition-all ${over ? 'bg-red-500' : ratio >= 90 ? 'bg-green-500' : 'bg-blue-500'}`}
                style={{ width: `${ratio}%` }}
              />
            </div>
          </div>
        )}

        {/* 통계 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4">
          <Stat label="공백 포함" value={stats.withSpace} unit="자" highlight={basis === 'withSpace'} />
          <Stat label="공백 제외" value={stats.withoutSpace} unit="자" highlight={basis === 'withoutSpace'} />
          <Stat label="바이트 (한글 2byte)" value={stats.bytes2} unit="byte" highlight={basis === 'bytes2'} />
          <Stat label="바이트 (UTF-8, 한글 3byte)" value={stats.bytes3} unit="byte" />
        </div>
        <p className="text-xs text-gray-500 mt-2">
          줄 수 {stats.lines.toLocaleString()} · 줄바꿈 {stats.lineBreaks.toLocaleString()}개 (줄바꿈은 공백 포함 글자수에 1자, 바이트에 2byte로 계산)
        </p>

        <div className="flex flex-wrap gap-2 mt-4">
          <button
            onClick={copyText}
            disabled={!active.text}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-40"
          >
            {copied ? '복사됨 ✓' : '내용 복사'}
          </button>
          <button
            onClick={removeActive}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200"
          >
            {items.length > 1 ? '이 문항 삭제' : '내용 지우기'}
          </button>
        </div>
      </section>

      {/* 1분 자기소개 */}
      <section className="bg-white rounded-2xl shadow-md border border-gray-200 p-4 sm:p-6">
        <h2 className="text-xl font-bold text-gray-900 mb-1">⏱️ 1분 자기소개 연습</h2>
        <p className="text-sm text-gray-600 mb-4">
          위에 쓴 글을 소리 내어 읽으면 대략 얼마나 걸리는지 계산하고, 타이머로 직접 재 볼 수 있어요.
        </p>

        <div className="bg-blue-50 rounded-xl p-4 mb-5">
          <div className="flex flex-wrap items-center gap-2 mb-2">
            <span className="text-sm font-semibold text-gray-700">말하는 속도</span>
            {SPEECH_SPEED.map((s) => (
              <button
                key={s.key}
                onClick={() => setSpeed(s.key)}
                className={`px-3 py-1 rounded-full text-xs font-medium ${
                  speed === s.key ? 'bg-blue-600 text-white' : 'bg-white text-gray-700 border border-gray-300'
                }`}
              >
                {s.label} ({s.cpm}자/분)
              </button>
            ))}
          </div>
          <p className="text-gray-800">
            &lsquo;{active.title || '현재 문항'}&rsquo; 예상 발표 시간:{' '}
            <span className="text-2xl font-bold text-blue-700">
              {stats.withoutSpace === 0 ? '-' : `약 ${formatSeconds(speechSeconds)}`}
            </span>
          </p>
          {stats.withoutSpace > 0 && (
            <p className="text-xs text-gray-500 mt-1">
              공백 제외 {stats.withoutSpace.toLocaleString()}자 기준 · 1분 자기소개라면 공백 제외 약{' '}
              {cpm - 30}~{cpm}자가 적당해요.
            </p>
          )}
        </div>

        <SpeechTimer />
      </section>
    </div>
  );
}

function Stat({ label, value, unit, highlight }: { label: string; value: number; unit: string; highlight?: boolean }) {
  return (
    <div
      className={`rounded-xl p-3 text-center border ${
        highlight ? 'border-blue-400 bg-blue-50' : 'border-gray-200 bg-gray-50'
      }`}
    >
      <div className="text-xs text-gray-600 mb-1">{label}</div>
      <div className="text-xl font-bold text-gray-900">
        {value.toLocaleString()}
        <span className="text-xs font-normal text-gray-500 ml-1">{unit}</span>
      </div>
    </div>
  );
}

const TARGETS = [30, 60, 90, 120];

function SpeechTimer() {
  const [target, setTarget] = useState(60);
  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(false);
  const startRef = useRef(0);
  const baseRef = useRef(0);

  useEffect(() => {
    if (!running) return;
    startRef.current = performance.now();
    const timer = setInterval(() => {
      setElapsed(baseRef.current + (performance.now() - startRef.current));
    }, 100);
    return () => clearInterval(timer);
  }, [running]);

  const toggle = () => {
    if (running) {
      baseRef.current += performance.now() - startRef.current;
      setElapsed(baseRef.current);
    }
    setRunning(!running);
  };

  const reset = () => {
    setRunning(false);
    baseRef.current = 0;
    setElapsed(0);
  };

  const targetMs = target * 1000;
  const over = elapsed > targetMs;
  const ratio = Math.min(100, (elapsed / targetMs) * 100);
  const nearEnd = !over && elapsed >= targetMs - 10000;

  return (
    <div>
      <div className="flex flex-wrap items-center gap-2 mb-4">
        <span className="text-sm font-semibold text-gray-700">목표 시간</span>
        {TARGETS.map((t) => (
          <button
            key={t}
            onClick={() => setTarget(t)}
            disabled={running}
            className={`px-3 py-1 rounded-full text-xs font-medium disabled:opacity-50 ${
              target === t ? 'bg-gray-900 text-white' : 'bg-white text-gray-700 border border-gray-300'
            }`}
          >
            {t < 60 ? `${t}초` : t % 60 === 0 ? `${t / 60}분` : `${Math.floor(t / 60)}분 ${t % 60}초`}
          </button>
        ))}
      </div>

      <div className="text-center">
        <div
          className={`text-5xl sm:text-6xl font-mono font-bold tabular-nums ${
            over ? 'text-red-600' : nearEnd ? 'text-orange-500' : 'text-gray-900'
          }`}
        >
          {formatClock(elapsed)}
        </div>
        <p className={`text-sm mt-2 h-5 ${over ? 'text-red-600 font-semibold' : 'text-gray-500'}`}>
          {over
            ? `목표보다 ${formatSeconds((elapsed - targetMs) / 1000)} 초과했어요`
            : elapsed > 0
              ? `남은 시간 ${formatSeconds((targetMs - elapsed) / 1000)}`
              : '시작을 누르고 소리 내어 읽어 보세요'}
        </p>
        <div className="h-2 bg-gray-200 rounded-full overflow-hidden mt-3 max-w-md mx-auto">
          <div
            className={`h-full ${over ? 'bg-red-500' : nearEnd ? 'bg-orange-400' : 'bg-blue-500'}`}
            style={{ width: `${ratio}%` }}
          />
        </div>
        <div className="flex justify-center gap-3 mt-5">
          <button
            onClick={toggle}
            className={`px-8 py-3 rounded-xl text-white font-semibold ${
              running ? 'bg-orange-500 hover:bg-orange-600' : 'bg-blue-600 hover:bg-blue-700'
            }`}
          >
            {running ? '일시정지' : elapsed > 0 ? '계속' : '시작'}
          </button>
          <button
            onClick={reset}
            className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200"
          >
            초기화
          </button>
        </div>
      </div>
    </div>
  );
}
