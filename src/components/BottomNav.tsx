import {Award, CalendarCheck, Compass, Home} from 'lucide-react';
import React from 'react';
import {audioEngine} from '../engine/audio';
import type {ActiveRoute} from '../types/game';

interface BottomNavProps {
  route: ActiveRoute;
  onNavigate: (route: ActiveRoute) => void;
  dailyDoneToday: boolean;
}

export const BottomNav: React.FC<BottomNavProps> = ({route, onNavigate, dailyDoneToday}) => {
  const tabs: Array<{
    id: string;
    label: string;
    active: boolean;
    icon: React.FC<{className?: string}>;
    color: string;
    target: ActiveRoute;
    dot?: boolean;
  }> = [
    {
      id: 'home',
      label: 'Home',
      active: route.name === 'home',
      icon: Home,
      color: 'text-sky-600',
      target: {name: 'home'},
    },
    {
      id: 'worlds',
      label: 'Worlds',
      active: route.name === 'worlds' || route.name === 'world' || route.name === 'levels',
      icon: Compass,
      color: 'text-emerald-600',
      target: {name: 'worlds'},
    },
    {
      id: 'daily',
      label: 'Daily',
      active: route.name === 'daily',
      icon: CalendarCheck,
      color: 'text-amber-600',
      target: {name: 'daily'},
      dot: !dailyDoneToday,
    },
    {
      id: 'achievements',
      label: 'Badges',
      active: route.name === 'achievements',
      icon: Award,
      color: 'text-purple-600',
      target: {name: 'achievements'},
    },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="shrink-0 w-full bg-white/95 backdrop-blur-md border-t-2 border-sky-100 px-2 pt-1.5 wk-safe-bottom z-20"
    >
      <div className="grid grid-cols-4 gap-1">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                audioEngine.tap();
                onNavigate(tab.target);
              }}
              aria-current={tab.active ? 'page' : undefined}
              className={`relative min-h-[48px] flex flex-col items-center justify-center rounded-2xl transition-transform active:scale-95 ${
                tab.active ? 'bg-sky-50 ' + tab.color : 'text-slate-500 hover:bg-slate-50'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[11px] font-bold leading-tight mt-0.5 whitespace-nowrap">
                {tab.label}
              </span>
              {tab.dot && !tab.active && (
                <span
                  aria-label="New challenge available"
                  className="absolute top-1.5 right-4 h-2.5 w-2.5 rounded-full bg-amber-500 border-2 border-white"
                />
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
};
