import {Download, WifiOff} from 'lucide-react';
import React, {useState} from 'react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';
import {usePWAInstall} from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC<{compact?: boolean}> = ({compact = false}) => {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) return null;

  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => {
          install().catch(() => {});
        }}
        className={`wk-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 text-white font-extrabold ${
          compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'w-full px-4 py-3 text-sm min-h-[48px]'
        }`}
        style={{['--wk-btn-shadow' as string]: '#0369A1'}}
      >
        <Download className="w-4 h-4" />
        <span>Install App</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className={`wk-btn-3d inline-flex items-center justify-center gap-2 rounded-2xl bg-sky-500 text-white font-extrabold ${
            compact ? 'px-3 py-2 text-xs min-h-[40px]' : 'w-full px-4 py-3 text-sm min-h-[48px]'
          }`}
          style={{['--wk-btn-shadow' as string]: '#0369A1'}}
        >
          <Download className="w-4 h-4" />
          <span>Add to Home</span>
        </button>

        {showIOSGuide && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
            <div className="w-full max-w-[340px] rounded-3xl bg-white p-6 shadow-2xl border-2 border-sky-100">
              <h3 className="text-lg font-extrabold text-slate-900">
                Install WonderKids AI
              </h3>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                1. Tap the <strong>Share</strong> button in Safari.
                <br />
                2. Scroll down and tap <strong>Add to Home Screen</strong>.
                <br />
                3. Open WonderKids AI anytime—even offline!
              </p>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="wk-btn-3d mt-5 w-full min-h-[46px] rounded-2xl bg-sky-500 text-white font-extrabold text-sm"
                style={{['--wk-btn-shadow' as string]: '#0369A1'}}
              >
                Got it
              </button>
            </div>
          </div>
        )}
      </>
    );
  }

  return null;
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className="shrink-0 mx-3 mt-1.5 flex items-center justify-center gap-2 rounded-2xl bg-amber-100 border border-amber-300 px-3 py-1.5 text-xs font-bold text-amber-900"
    >
      <WifiOff className="w-3.5 h-3.5 shrink-0" />
      <span>Offline mode — Playing from saved device cache</span>
    </div>
  );
};
