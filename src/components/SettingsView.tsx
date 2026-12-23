import {ArrowLeft, Music, ShieldCheck, Trash2, Volume2, VolumeX} from 'lucide-react';
import React, {useState} from 'react';
import {audioEngine} from '../engine/audio';
import {exportProgressJson} from '../engine/progressManager';
import type {AgeGroup, ParentSettings, PlayerProgress, SoundPrefs} from '../types/game';
import {ParentGate} from './ParentGate';
import {PWAInstallButton} from './PWAUI';

interface SettingsViewProps {
  progress: PlayerProgress;
  onBack: () => void;
  onSetAgeGroup: (age: AgeGroup) => void;
  onSetPlayerName: (name: string) => void;
  onSetSound: (patch: Partial<SoundPrefs>) => void;
  onSetParent: (patch: Partial<ParentSettings>) => void;
  onResetAll: () => void;
}

const AGES: Array<{value: AgeGroup; label: string; desc: string}> = [
  {value: '5-6', label: '5–6 yrs', desc: 'Gentle words & small counts'},
  {value: '7-8', label: '7–8 yrs', desc: 'Core reading & early math'},
  {value: '9-10', label: '9–10 yrs', desc: 'Richer clues & bigger puzzles'},
  {value: '11-12', label: '11–12 yrs', desc: 'Challenging trivia & logic'},
];

export const SettingsView: React.FC<SettingsViewProps> = ({
  progress,
  onBack,
  onSetAgeGroup,
  onSetPlayerName,
  onSetSound,
  onSetParent,
  onResetAll,
}) => {
  const [showGate, setShowGate] = useState(false);
  const [parentUnlocked, setParentUnlocked] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [exportMsg, setExportMsg] = useState<string | null>(null);

  const handleExport = () => {
    try {
      const json = exportProgressJson(progress);
      const blob = new Blob([json], {type: 'application/json'});
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'wonderkids-ai-progress.json';
      a.click();
      URL.revokeObjectURL(url);
      setExportMsg('Backup saved to your device.');
    } catch {
      setExportMsg('Could not create backup file.');
    }
    window.setTimeout(() => setExportMsg(null), 2500);
  };

  return (
    <div className="relative flex flex-col h-full w-full overflow-hidden">
      <header className="shrink-0 flex items-center gap-3 px-4 py-3 bg-white/95 border-b-2 border-sky-100">
        <button
          type="button"
          onClick={() => {
            audioEngine.tap();
            onBack();
          }}
          aria-label="Go back"
          className="min-w-[42px] min-h-[42px] rounded-2xl bg-slate-100 text-slate-700 flex items-center justify-center"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <h1 className="text-lg font-black text-slate-900">Settings</h1>
      </header>

      <div className="wk-scroll-area p-4 flex flex-col gap-4 wk-animate-enter">
        {/* Player Name */}
        <section className="rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm">
          <label htmlFor="wk-player-name" className="text-sm font-black text-slate-900 block">
            Explorer Name
          </label>
          <p className="text-xs text-slate-500 mt-0.5">
            Stored only on this device—no personal info collected.
          </p>
          <input
            id="wk-player-name"
            type="text"
            maxLength={18}
            value={progress.playerName}
            onChange={(e) => onSetPlayerName(e.target.value)}
            className="mt-2.5 w-full min-h-[44px] rounded-2xl bg-slate-50 border-2 border-slate-200 px-3.5 text-sm font-bold text-slate-900 focus:border-sky-500 focus:outline-none"
          />
        </section>

        {/* Age-Adaptive Difficulty */}
        <section className="rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm">
          <h2 className="text-sm font-black text-slate-900">Age Group</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            Adapts vocabulary, number ranges, and puzzle complexity. All 1,000 levels stay unlocked.
          </p>
          <div className="grid grid-cols-2 gap-2 mt-3">
            {AGES.map((a) => {
              const active = progress.ageGroup === a.value;
              return (
                <button
                  key={a.value}
                  type="button"
                  onClick={() => {
                    audioEngine.tap();
                    onSetAgeGroup(a.value);
                  }}
                  className={`rounded-2xl border-2 p-2.5 text-left transition-transform active:scale-95 ${
                    active
                      ? 'bg-sky-50 border-sky-500 text-sky-950'
                      : 'bg-slate-50 border-slate-200 text-slate-700'
                  }`}
                >
                  <div className="text-sm font-black">{a.label}</div>
                  <div className="text-[11px] font-semibold text-slate-500 mt-0.5">{a.desc}</div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Sound & Music */}
        <section className="rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm flex flex-col gap-3">
          <h2 className="text-sm font-black text-slate-900">Sound & Music</h2>
          <button
            type="button"
            onClick={() => {
              const next = !progress.sound.enabled;
              onSetSound({enabled: next});
              if (next) {
                window.setTimeout(() => audioEngine.correct(), 40);
              }
            }}
            className={`w-full min-h-[48px] rounded-2xl border-2 px-3.5 flex items-center justify-between text-sm font-extrabold ${
              progress.sound.enabled
                ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                : 'bg-slate-50 border-slate-200 text-slate-700'
            }`}
          >
            <span className="flex items-center gap-2">
              {progress.sound.enabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>Game Audio</span>
            </span>
            <span>{progress.sound.enabled ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            disabled={!progress.sound.enabled}
            onClick={() => onSetSound({sfx: !progress.sound.sfx})}
            className="w-full min-h-[44px] rounded-2xl bg-slate-50 border border-slate-200 px-3.5 flex items-center justify-between text-xs font-extrabold text-slate-700 disabled:opacity-45"
          >
            <span>Button & Reward Effects</span>
            <span>{progress.sound.sfx ? 'On' : 'Off'}</span>
          </button>

          <button
            type="button"
            disabled={!progress.sound.enabled}
            onClick={() => onSetSound({music: !progress.sound.music})}
            className="w-full min-h-[44px] rounded-2xl bg-slate-50 border border-slate-200 px-3.5 flex items-center justify-between text-xs font-extrabold text-slate-700 disabled:opacity-45"
          >
            <span className="flex items-center gap-2">
              <Music className="w-3.5 h-3.5" />
              <span>Gentle Background Melody</span>
            </span>
            <span>{progress.sound.music ? 'On' : 'Off'}</span>
          </button>
        </section>

        {/* Install PWA */}
        <section className="rounded-3xl bg-white p-4 border-2 border-sky-100 shadow-sm flex flex-col gap-2.5">
          <h2 className="text-sm font-black text-slate-900">Offline Play & App Install</h2>
          <p className="text-xs text-slate-600 leading-relaxed">
            WonderKids AI saves all progress locally on your device. No account, no ads, no chat, and no internet needed once cached.
          </p>
          <PWAInstallButton />
        </section>

        {/* Parent Settings protected by Parent Gate */}
        <section className="rounded-3xl bg-white p-4 border-2 border-indigo-100 shadow-sm">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <h2 className="text-sm font-black text-slate-900">Parent Settings</h2>
            </div>
            {!parentUnlocked && (
              <button
                type="button"
                onClick={() => setShowGate(true)}
                className="rounded-xl bg-indigo-100 px-3 py-1.5 text-xs font-extrabold text-indigo-800 min-h-[36px]"
              >
                Unlock
              </button>
            )}
          </div>

          {parentUnlocked && (
            <div className="mt-3 flex flex-col gap-3 border-t border-slate-100 pt-3">
              <button
                type="button"
                onClick={() =>
                  onSetParent({hintsAlwaysVisible: !progress.parent.hintsAlwaysVisible})
                }
                className="w-full min-h-[44px] rounded-2xl bg-slate-50 border border-slate-200 px-3.5 flex items-center justify-between text-xs font-extrabold text-slate-700"
              >
                <span>Show Hints Automatically</span>
                <span>{progress.parent.hintsAlwaysVisible ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={() => onSetParent({reduceEffects: !progress.parent.reduceEffects})}
                className="w-full min-h-[44px] rounded-2xl bg-slate-50 border border-slate-200 px-3.5 flex items-center justify-between text-xs font-extrabold text-slate-700"
              >
                <span>Reduce Motion & Confetti</span>
                <span>{progress.parent.reduceEffects ? 'On' : 'Off'}</span>
              </button>

              <button
                type="button"
                onClick={handleExport}
                className="w-full min-h-[44px] rounded-2xl bg-sky-50 border border-sky-200 text-sky-900 font-extrabold text-xs"
              >
                Export Progress Backup (JSON)
              </button>
              {exportMsg && (
                <p className="text-xs font-bold text-emerald-700 text-center">{exportMsg}</p>
              )}

              {!confirmReset ? (
                <button
                  type="button"
                  onClick={() => setConfirmReset(true)}
                  className="w-full min-h-[44px] rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 font-extrabold text-xs flex items-center justify-center gap-1.5"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Reset All Progress</span>
                </button>
              ) : (
                <div className="rounded-2xl bg-rose-50 p-3 border border-rose-200 flex flex-col gap-2">
                  <p className="text-xs font-bold text-rose-900 text-center">
                    Clear all stars, scores, badges, and saved drawings?
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmReset(false)}
                      className="min-h-[40px] rounded-xl bg-white border border-slate-200 text-xs font-bold text-slate-700"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onResetAll();
                        setConfirmReset(false);
                      }}
                      className="min-h-[40px] rounded-xl bg-rose-600 text-xs font-extrabold text-white"
                    >
                      Reset Everything
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </section>

        <p className="text-center text-[11px] font-bold text-slate-400 pb-2">
          WonderKids AI · Child-Safe · Zero Ads · Offline Ready
        </p>
      </div>

      {showGate && (
        <ParentGate
          onPass={() => {
            setShowGate(false);
            setParentUnlocked(true);
          }}
          onCancel={() => setShowGate(false)}
        />
      )}
    </div>
  );
};
