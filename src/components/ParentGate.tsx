import {ShieldCheck, X} from 'lucide-react';
import React, {useMemo, useState} from 'react';

interface ParentGateProps {
  onPass: () => void;
  onCancel: () => void;
}

export const ParentGate: React.FC<ParentGateProps> = ({onPass, onCancel}) => {
  const challenge = useMemo(() => {
    const a = 6 + Math.floor(Math.random() * 6);
    const b = 3 + Math.floor(Math.random() * 5);
    return {a, b, answer: a * b};
  }, []);

  const [input, setInput] = useState('');
  const [error, setError] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (parseInt(input.trim(), 10) === challenge.answer) {
      onPass();
    } else {
      setError(true);
      setInput('');
    }
  };

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-slate-900/55 backdrop-blur-sm p-4">
      <div className="w-full max-w-[330px] rounded-3xl bg-white p-6 shadow-2xl border-4 border-sky-100 wk-animate-enter">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-black text-slate-900">Grown-Ups Only</h2>
              <p className="text-[11px] font-semibold text-slate-500">Quick parent check</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close parent check"
            className="w-9 h-9 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-4 text-sm font-bold text-slate-700">
          To open Parent Settings, please solve:
        </p>
        <div className="mt-2 rounded-2xl bg-sky-50 py-3 text-center text-2xl font-black text-sky-900 wk-tabular">
          {challenge.a} × {challenge.b} = ?
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-3">
          <input
            type="number"
            inputMode="numeric"
            value={input}
            onChange={(e) => {
              setInput(e.target.value);
              setError(false);
            }}
            placeholder="Enter answer"
            aria-label="Parent gate answer"
            className="min-h-[48px] rounded-2xl border-2 border-slate-200 px-4 text-center text-lg font-extrabold text-slate-900 focus:border-sky-500 focus:outline-none"
            autoFocus
          />
          {error && (
            <p className="text-xs font-bold text-rose-600 text-center">
              Not quite — please try again.
            </p>
          )}
          <button
            type="submit"
            className="wk-btn-3d min-h-[48px] rounded-2xl bg-sky-500 text-white font-black text-sm"
            style={{['--wk-btn-shadow' as string]: '#0369A1'}}
          >
            Confirm
          </button>
        </form>
      </div>
    </div>
  );
};
