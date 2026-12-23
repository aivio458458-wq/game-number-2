import React from 'react';

/**
 * Offline inline SVG country flags so Flag Finder looks crisp on every device and OS.
 */
export const FlagSvg: React.FC<{code: string; className?: string}> = ({
  code,
  className = 'w-44 h-28',
}) => {
  const renderFlag = () => {
    switch (code) {
      case 'JP':
        return (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            <circle cx="60" cy="40" r="22" fill="#DC2626" />
          </>
        );
      case 'FR':
        return (
          <>
            <rect width="40" height="80" fill="#1D4ED8" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#DC2626" />
          </>
        );
      case 'IT':
        return (
          <>
            <rect width="40" height="80" fill="#15803D" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#DC2626" />
          </>
        );
      case 'DE':
        return (
          <>
            <rect width="120" height="27" fill="#111827" />
            <rect y="27" width="120" height="26" fill="#DC2626" />
            <rect y="53" width="120" height="27" fill="#FACC15" />
          </>
        );
      case 'IN':
        return (
          <>
            <rect width="120" height="27" fill="#F97316" />
            <rect y="27" width="120" height="26" fill="#FFFFFF" />
            <rect y="53" width="120" height="27" fill="#16A34A" />
            <circle cx="60" cy="40" r="9" fill="none" stroke="#1E3A8A" strokeWidth="2.5" />
            <circle cx="60" cy="40" r="2.2" fill="#1E3A8A" />
          </>
        );
      case 'BR':
        return (
          <>
            <rect width="120" height="80" fill="#16A34A" />
            <polygon points="60,10 108,40 60,70 12,40" fill="#FACC15" />
            <circle cx="60" cy="40" r="16" fill="#1D4ED8" />
            <path d="M45 38 Q60 32 75 43" fill="none" stroke="#FFFFFF" strokeWidth="3.5" />
          </>
        );
      case 'CA':
        return (
          <>
            <rect width="30" height="80" fill="#DC2626" />
            <rect x="30" width="60" height="80" fill="#FFFFFF" />
            <rect x="90" width="30" height="80" fill="#DC2626" />
            <path
              d="M60 18 L64 31 L76 28 L71 39 L79 44 L67 48 L68 55 L61 52 L61 63 L59 63 L59 52 L52 55 L53 48 L41 44 L49 39 L44 28 L56 31 Z"
              fill="#DC2626"
            />
          </>
        );
      case 'SE':
        return (
          <>
            <rect width="120" height="80" fill="#0284C7" />
            <rect x="36" width="16" height="80" fill="#FACC15" />
            <rect y="32" width="120" height="16" fill="#FACC15" />
          </>
        );
      case 'UA':
        return (
          <>
            <rect width="120" height="40" fill="#2563EB" />
            <rect y="40" width="120" height="40" fill="#FACC15" />
          </>
        );
      case 'IE':
        return (
          <>
            <rect width="40" height="80" fill="#16A34A" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#F97316" />
          </>
        );
      case 'NL':
        return (
          <>
            <rect width="120" height="27" fill="#DC2626" />
            <rect y="27" width="120" height="26" fill="#FFFFFF" />
            <rect y="53" width="120" height="27" fill="#1D4ED8" />
          </>
        );
      case 'PL':
        return (
          <>
            <rect width="120" height="40" fill="#FFFFFF" />
            <rect y="40" width="120" height="40" fill="#DC2626" />
          </>
        );
      case 'ID':
        return (
          <>
            <rect width="120" height="40" fill="#DC2626" />
            <rect y="40" width="120" height="40" fill="#FFFFFF" />
          </>
        );
      case 'CH':
        return (
          <>
            <rect width="120" height="80" fill="#DC2626" />
            <rect x="49" y="16" width="22" height="48" rx="2" fill="#FFFFFF" />
            <rect x="36" y="29" width="48" height="22" rx="2" fill="#FFFFFF" />
          </>
        );
      case 'NG':
        return (
          <>
            <rect width="40" height="80" fill="#15803D" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#15803D" />
          </>
        );
      case 'BD':
        return (
          <>
            <rect width="120" height="80" fill="#047857" />
            <circle cx="52" cy="40" r="21" fill="#DC2626" />
          </>
        );
      case 'BE':
        return (
          <>
            <rect width="40" height="80" fill="#111827" />
            <rect x="40" width="40" height="80" fill="#FACC15" />
            <rect x="80" width="40" height="80" fill="#DC2626" />
          </>
        );
      case 'FI':
        return (
          <>
            <rect width="120" height="80" fill="#FFFFFF" />
            <rect x="34" width="18" height="80" fill="#1D4ED8" />
            <rect y="31" width="120" height="18" fill="#1D4ED8" />
          </>
        );
      case 'CO':
        return (
          <>
            <rect width="120" height="40" fill="#FACC15" />
            <rect y="40" width="120" height="20" fill="#1D4ED8" />
            <rect y="60" width="120" height="20" fill="#DC2626" />
          </>
        );
      case 'PE':
        return (
          <>
            <rect width="40" height="80" fill="#DC2626" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#DC2626" />
          </>
        );
      case 'MX':
        return (
          <>
            <rect width="40" height="80" fill="#15803D" />
            <rect x="40" width="40" height="80" fill="#FFFFFF" />
            <rect x="80" width="40" height="80" fill="#DC2626" />
            <circle cx="60" cy="40" r="10" fill="#B45309" />
            <circle cx="60" cy="42" r="6" fill="#FDE68A" />
          </>
        );
      case 'EG':
        return (
          <>
            <rect width="120" height="27" fill="#DC2626" />
            <rect y="27" width="120" height="26" fill="#FFFFFF" />
            <rect y="53" width="120" height="27" fill="#111827" />
            <polygon points="60,31 66,46 54,46" fill="#D97706" />
          </>
        );
      default:
        return (
          <>
            <rect width="120" height="80" fill="#0EA5E9" />
            <circle cx="60" cy="40" r="18" fill="#FACC15" />
          </>
        );
    }
  };

  return (
    <svg
      viewBox="0 0 120 80"
      className={`rounded-2xl border-4 border-white shadow-md ${className}`}
      role="img"
      aria-label="Country flag illustration"
    >
      {renderFlag()}
    </svg>
  );
};

const ICON_EMOJI: Record<string, string> = {
  abc: '🔤',
  math: '🔢',
  science: '🔬',
  world: '🌍',
  gamezone: '🎮',
  story: '📚',
  creative: '🎨',
  quiz: '🏆',
  alphabet: '🅰️',
  letter_match: '🔡',
  missing: '🧩',
  blocks: '🧱',
  star: '⭐',
  picture: '🖼️',
  count: '🍎',
  plus: '➕',
  minus: '➖',
  multiply: '✖️',
  divide: '➗',
  sequence: '📈',
  race: '🏁',
  paw: '🐾',
  heart: '❤️',
  rocket: '🚀',
  leaf: '🌱',
  cloud: '⛅',
  search: '🔍',
  flag: '🚩',
  globe: '🌎',
  wave: '🌊',
  compass: '🧭',
  landmark: '🏛️',
  cards: '🃏',
  match: '🔗',
  tiles: '🔠',
  puzzle: '🧩',
  brain: '🧠',
  maze: '🌀',
  sort: '🗂️',
  eye: '👀',
  book: '📖',
  friends: '🤝',
  sparkles: '✨',
  planet: '🪐',
  brush: '🖌️',
  palette: '🎨',
  shapes: '🔺',
  grid: '💠',
  smile: '😄',
  trophy: '🏅',
};

export const GameIconBadge: React.FC<{
  iconKey: string;
  color: string;
  size?: 'sm' | 'md' | 'lg';
}> = ({iconKey, color, size = 'md'}) => {
  const dim =
    size === 'sm'
      ? 'w-10 h-10 rounded-xl text-xl'
      : size === 'lg'
        ? 'w-16 h-16 rounded-2xl text-3xl'
        : 'w-12 h-12 rounded-2xl text-2xl';
  const emoji = ICON_EMOJI[iconKey] || '🎮';

  return (
    <div
      style={{background: `linear-gradient(145deg, ${color}22, ${color}44)`}}
      className={`${dim} shrink-0 flex items-center justify-center border-2 border-white shadow-sm select-none`}
      aria-hidden="true"
    >
      <span>{emoji}</span>
    </div>
  );
};
