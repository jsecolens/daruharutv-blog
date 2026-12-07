'use client';

import { useState } from 'react';

const SCALES = [4.5, 4.3, 4.0, 100] as const;
type Scale = (typeof SCALES)[number];

function scaleLabel(s: Scale) {
  return s === 100 ? '100점 만점' : `${s.toFixed(1)} 만점`;
}

function formatValue(v: number, s: Scale) {
  return s === 100 ? v.toFixed(1) : v.toFixed(2);
}

export default function GpaConverter() {
  const [gpaInput, setGpaInput] = useState('');
  const [from, setFrom] = useState<Scale>(4.5);

  const gpa = parseFloat(gpaInput);
  const hasValue = gpaInput.trim() !== '' && !Number.isNaN(gpa);
  const invalid = hasValue && (gpa < 0 || gpa > from);
  const valid = hasValue && !invalid;
  const ratio = valid ? gpa / from : 0;

  return (
    <section className="bg-white rounded-2xl shadow-md border border-gray-200 p-4 sm:p-6">
      <div className="grid sm:grid-cols-2 gap-4 mb-6">
        <label className="block">
          <span className="block text-sm font-bold text-gray-800 mb-2">내 학점</span>
          <input
            type="number"
            inputMode="decimal"
            step="0.01"
            min={0}
            max={from}
            value={gpaInput}
            onChange={(e) => setGpaInput(e.target.value)}
            placeholder={from === 100 ? '예: 88.5' : '예: 3.85'}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg text-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
          />
        </label>
        <div>
          <span className="block text-sm font-bold text-gray-800 mb-2">우리 학교 만점 기준</span>
          <div className="grid grid-cols-4 gap-2">
            {SCALES.map((s) => (
              <button
                key={s}
                onClick={() => setFrom(s)}
                className={`py-3 rounded-lg text-sm font-semibold transition-colors ${
                  from === s ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                {s === 100 ? '100점' : s.toFixed(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {invalid && (
        <p className="text-red-600 text-sm mb-4">
          0 이상 {from === 100 ? '100' : from.toFixed(1)} 이하로 입력해 주세요.
        </p>
      )}

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {SCALES.map((s) => (
          <div
            key={s}
            className={`rounded-xl p-4 text-center border ${
              s === from ? 'border-gray-300 bg-gray-50' : 'border-blue-300 bg-blue-50'
            }`}
          >
            <div className="text-xs text-gray-600 mb-1">{scaleLabel(s)}</div>
            <div className="text-2xl font-bold text-gray-900">{valid ? formatValue(ratio * s, s) : '-'}</div>
            {s === from && <div className="text-[11px] text-gray-500 mt-1">입력한 기준</div>}
          </div>
        ))}
      </div>

      <p className="text-xs text-gray-500 mt-4 leading-relaxed">
        계산 방식: 환산 학점 = 내 학점 ÷ 내 만점 × 바꿀 만점 (단순 비례 환산). 지원하는 기관이 별도 환산표나
        공식을 안내하는 경우에는 그 기준을 따라 주세요.
      </p>
    </section>
  );
}
