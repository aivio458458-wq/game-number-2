import React from 'react';
import desktopBackdropImg from '../assets/images/desktop_backdrop_1798004167155.jpg';

interface PhoneFrameProps {
  children: React.ReactNode;
}

export const PhoneFrame: React.FC<PhoneFrameProps> = ({children}) => {
  return (
    <div className="wk-desktop-stage">
      {/* Full-bleed illustrated 3D cartoon desktop backdrop */}
      <img
        src={desktopBackdropImg}
        alt=""
        aria-hidden="true"
        referrerPolicy="no-referrer"
        className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-95 hidden min-[500px]:block"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 hidden min-[500px]:block bg-gradient-to-b from-sky-400/20 via-transparent to-amber-200/30"
      />

      {/* Decorative desktop ambient branding tucked gently on wide screens */}
      <div className="pointer-events-none hidden xl:flex flex-col items-start absolute left-10 bottom-10 max-w-[260px] text-slate-900/80">
        <div className="rounded-3xl bg-white/75 backdrop-blur-md px-5 py-4 shadow-lg border border-white/80">
          <p className="text-lg font-extrabold tracking-tight text-sky-900">WonderKids AI</p>
          <p className="text-xs font-semibold text-sky-800/80 mt-0.5">
            Learn · Play · Explore · Create
          </p>
          <p className="text-xs text-slate-600 mt-2 leading-relaxed">
            Safe, ad-free mobile learning games for ages 5–12. Play offline anytime with 1,000 unlocked levels per game.
          </p>
        </div>
      </div>

      {/* Centered smartphone portrait frame (390×844 reference, max 430×900 desktop) */}
      <main
        className="wk-phone-frame z-10"
        aria-label="WonderKids AI mobile game frame"
      >
        {/* Subtle phone speaker notch visible only inside the desktop frame */}
        <div
          aria-hidden="true"
          className="hidden min-[500px]:flex items-center justify-center h-[22px] w-full shrink-0 bg-gradient-to-b from-sky-100/90 to-transparent"
        >
          <div className="h-[5px] w-16 rounded-full bg-slate-800/20" />
        </div>
        {children}
      </main>
    </div>
  );
};
