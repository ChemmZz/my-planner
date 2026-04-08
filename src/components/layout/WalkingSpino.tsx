'use client';

import { useEffect, useState, useCallback } from 'react';

/* A tiny spinosaurus that walks across the bottom of the sidebar at random
   intervals. It enters from the left, crosses the full width, and exits right.
   Between appearances it waits a random 12-40 seconds. */

function SpinoSVG() {
  return (
    <svg
      width="70"
      height="68"
      viewBox="0 0 70 68"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
    >
      {/* tail — long, sweeping behind for balance */}
      <path d="M18 32 Q6 28 2 20 Q0 16 3 18" stroke="#6366f1" strokeWidth="3.5" strokeLinecap="round" fill="none" />
      {/* body — tilted forward, oval torso */}
      <ellipse cx="30" cy="30" rx="14" ry="9" fill="#6366f1" transform="rotate(-15 30 30)" />
      {/* sail — big dorsal fin */}
      <path d="M20 28 Q22 8 30 10 Q38 8 40 28" fill="#818cf8" />
      <path d="M24 24 Q26 12 30 13 Q34 12 36 24" fill="#a5b4fc" opacity="0.5" />
      {/* neck */}
      <path d="M40 26 Q44 20 46 16" stroke="#6366f1" strokeWidth="6" strokeLinecap="round" fill="none" />
      {/* head */}
      <ellipse cx="50" cy="14" rx="7" ry="4.5" fill="#6366f1" />
      {/* snout */}
      <ellipse cx="56" cy="14.5" rx="4" ry="3" fill="#7c3aed" opacity="0.3" />
      {/* eye */}
      <circle cx="52" cy="12.5" r="1.8" fill="white" />
      <circle cx="52.5" cy="12.2" r="0.9" fill="#1e1b4b" />
      {/* mouth line */}
      <path d="M54 15.5 L59 16 L58 17" stroke="#4f46e5" strokeWidth="1" strokeLinecap="round" fill="none" />
      {/* nostril */}
      <circle cx="57" cy="13" r="0.5" fill="#4f46e5" />
      {/* tiny arms — classic theropod style */}
      <line x1="38" y1="28" x2="42" y2="33" stroke="#4f46e5" strokeWidth="2" strokeLinecap="round" />
      <line x1="42" y1="33" x2="40" y2="35" stroke="#4f46e5" strokeWidth="1.5" strokeLinecap="round" />
      {/* right hind leg (front when walking right) */}
      <line className="spino-leg-front" x1="34" y1="37" x2="38" y2="52" stroke="#4f46e5" strokeWidth="3.5" strokeLinecap="round" />
      {/* right foot */}
      <line className="spino-foot-front" x1="38" y1="52" x2="42" y2="54" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" />
      {/* left hind leg (back when walking right) */}
      <line className="spino-leg-back" x1="28" y1="37" x2="24" y2="52" stroke="#4f46e5" strokeWidth="3.5" strokeLinecap="round" />
      {/* left foot */}
      <line className="spino-foot-back" x1="24" y1="52" x2="20" y2="54" stroke="#4f46e5" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

export default function WalkingSpino() {
  const [walking, setWalking] = useState(false);

  const scheduleWalk = useCallback(() => {
    const delay = 12000 + Math.random() * 28000; // 12-40s
    const id = setTimeout(() => setWalking(true), delay);
    return id;
  }, []);

  useEffect(() => {
    const id = scheduleWalk();
    return () => clearTimeout(id);
  }, [scheduleWalk]);

  const handleAnimationEnd = () => {
    setWalking(false);
    // schedule next walk after this one finishes
    scheduleWalk();
  };

  if (!walking) return null;

  return (
    <div
      className="spino-walk"
      onAnimationEnd={handleAnimationEnd}
      style={{ position: 'absolute', bottom: 2, left: 0, pointerEvents: 'none' }}
    >
      <div className="spino-bounce">
        <SpinoSVG />
      </div>
    </div>
  );
}
