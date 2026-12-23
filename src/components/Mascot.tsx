import React, {useState} from 'react';
import mascotImg from '../assets/images/wonderkids_mascot_1798004167756.jpg';

interface MascotProps {
  size?: number;
  floating?: boolean;
  className?: string;
}

export const Mascot: React.FC<MascotProps> = ({size = 64, floating = false, className = ''}) => {
  const [failed, setFailed] = useState(false);

  return (
    <div
      style={{width: size, height: size}}
      className={`relative shrink-0 rounded-full overflow-hidden border-[3px] border-white shadow-md bg-gradient-to-br from-sky-200 to-sky-400 flex items-center justify-center ${
        floating ? 'wk-animate-float' : ''
      } ${className}`}
    >
      {!failed ? (
        <img
          src={mascotImg}
          alt="Wondy the WonderKids explorer mascot"
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          className="w-full h-full object-cover"
        />
      ) : (
        <span className="text-3xl select-none" role="img" aria-label="Fox mascot">
          🦊
        </span>
      )}
    </div>
  );
};
