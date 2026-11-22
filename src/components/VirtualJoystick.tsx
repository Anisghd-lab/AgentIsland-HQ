import React, { useRef, useState } from 'react';

interface JoystickProps {
  onMove: (data: { x: number; y: number }) => void;
  onStop: () => void;
  label?: string;
  side: 'left' | 'right';
}

export const VirtualJoystick: React.FC<JoystickProps> = ({ onMove, onStop, label, side }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [stickPos, setStickPos] = useState({ x: 0, y: 0 });
  const [active, setActive] = useState(false);
  const touchIdRef = useRef<number | null>(null);

  const radius = 55; // rayon max du joystick

  const handleTouchStart = (e: React.TouchEvent) => {
    if (touchIdRef.current !== null) return;
    const touch = e.changedTouches[0];
    touchIdRef.current = touch.identifier;
    setActive(true);
    updatePosition(touch.clientX, touch.clientY);
  };

  const handleTouchMove = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      const touch = e.changedTouches[i];
      if (touch.identifier === touchIdRef.current) {
        updatePosition(touch.clientX, touch.clientY);
        break;
      }
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    for (let i = 0; i < e.changedTouches.length; i++) {
      if (e.changedTouches[i].identifier === touchIdRef.current) {
        touchIdRef.current = null;
        setActive(false);
        setStickPos({ x: 0, y: 0 });
        onStop();
        break;
      }
    }
  };

  const updatePosition = (clientX: number, clientY: number) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;

    const dx = clientX - centerX;
    const dy = clientY - centerY;
    const dist = Math.hypot(dx, dy);

    let normX = dx;
    let normY = dy;

    if (dist > radius) {
      normX = (dx / dist) * radius;
      normY = (dy / dist) * radius;
    }

    setStickPos({ x: normX, y: normY });
    onMove({
      x: normX / radius, // -1 à 1
      y: normY / radius, // -1 à 1
    });
  };

  return (
    <div
      className={`fixed bottom-8 ${side === 'left' ? 'left-8' : 'right-8'} z-40 select-none pointer-events-auto flex flex-col items-center gap-2`}
    >
      <div
        ref={containerRef}
        onTouchStart={handleTouchStart}
        onTouchMove={handleTouchMove}
        onTouchEnd={handleTouchEnd}
        onTouchCancel={handleTouchEnd}
        className="relative w-32 h-32 rounded-full flex items-center justify-center"
        style={{
          background: 'radial-gradient(circle, rgba(255, 255, 255, 0.08) 0%, rgba(255, 255, 255, 0.02) 70%)',
          border: '1.5px solid rgba(255, 255, 255, 0.22)',
          backdropFilter: 'blur(16px)',
          boxShadow: '0 8px 32px rgba(0, 0, 0, 0.4), inset 0 1px 1px rgba(255, 255, 255, 0.35)',
        }}
      >
        {/* Réticule de centrage */}
        <div className="absolute w-2 h-2 rounded-full bg-white/20" />
        <div className="absolute w-12 h-12 rounded-full border border-white/10" />

        {/* Le Stick tactile flottant */}
        <div
          className="absolute w-14 h-14 rounded-full flex items-center justify-center transition-transform duration-75"
          style={{
            transform: `translate3d(${stickPos.x}px, ${stickPos.y}px, 0)`,
            background: active
              ? 'linear-gradient(135deg, rgba(0, 210, 255, 0.45) 0%, rgba(67, 141, 255, 0.25) 100%)'
              : 'linear-gradient(135deg, rgba(255, 255, 255, 0.25) 0%, rgba(255, 255, 255, 0.08) 100%)',
            border: active ? '1.5px solid rgba(0, 210, 255, 0.7)' : '1.5px solid rgba(255, 255, 255, 0.35)',
            boxShadow: active
              ? '0 0 20px rgba(0, 210, 255, 0.4), inset 0 1px 2px rgba(255, 255, 255, 0.6)'
              : '0 4px 16px rgba(0, 0, 0, 0.3), inset 0 1px 1px rgba(255, 255, 255, 0.4)',
            backdropFilter: 'blur(8px)',
          }}
        >
          <div className="w-4 h-4 rounded-full bg-white/60" />
        </div>
      </div>
      {label && (
        <span className="text-[11px] font-medium tracking-wider uppercase text-slate-300/80 px-2.5 py-0.5 rounded-full bg-black/30 border border-white/10">
          {label}
        </span>
      )}
    </div>
  );
};
