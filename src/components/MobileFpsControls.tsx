import React, { useRef, useState } from 'react';
import { ArrowUp, Crosshair, Eye, Video } from 'lucide-react';
import { CameraViewMode } from '../types/td';
import { unlockStudioAudio } from '../utils/studioAudio';

export interface MobileInputState {
  moveX: number;
  moveY: number;
  lookDeltaX: number;
  lookDeltaY: number;
  firing: boolean;
  jumpQueued: boolean;
}

interface MobileFpsControlsProps {
  inputRef: React.MutableRefObject<MobileInputState>;
  viewMode: CameraViewMode;
  onToggleView: () => void;
  showControls: boolean;
}

const JOY_MAX_RADIUS = 44;

export const MobileFpsControls: React.FC<MobileFpsControlsProps> = ({
  inputRef,
  viewMode,
  onToggleView,
  showControls,
}) => {
  const [knobOffset, setKnobOffset] = useState<{ x: number; y: number }>({
    x: 0,
    y: 0,
  });
  const [isSprinting, setIsSprinting] = useState(false);
  const [isFiring, setIsFiring] = useState(false);

  const joyPointerId = useRef<number | null>(null);
  const joyOrigin = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const lookPointerId = useRef<number | null>(null);
  const lookLast = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const firePointerId = useRef<number | null>(null);

  if (!showControls || viewMode !== 'fps') {
    return null;
  }

  const updateJoystick = (clientX: number, clientY: number) => {
    const dx = clientX - joyOrigin.current.x;
    const dy = clientY - joyOrigin.current.y;
    const dist = Math.hypot(dx, dy);
    const clamped = Math.min(dist, JOY_MAX_RADIUS);
    const angle = Math.atan2(dy, dx);
    const kx = dist > 0.1 ? Math.cos(angle) * clamped : 0;
    const ky = dist > 0.1 ? Math.sin(angle) * clamped : 0;
    const nx = kx / JOY_MAX_RADIUS;
    const ny = ky / JOY_MAX_RADIUS;
    inputRef.current.moveX = Math.abs(nx) < 0.08 ? 0 : nx;
    inputRef.current.moveY = Math.abs(ny) < 0.08 ? 0 : -ny;
    setKnobOffset({ x: kx, y: ky });
    setIsSprinting(clamped / JOY_MAX_RADIUS > 0.78);
  };

  const resetJoystick = () => {
    joyPointerId.current = null;
    inputRef.current.moveX = 0;
    inputRef.current.moveY = 0;
    setKnobOffset({ x: 0, y: 0 });
    setIsSprinting(false);
  };

  const handleJoyDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (joyPointerId.current !== null) return;
    unlockStudioAudio();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    joyPointerId.current = e.pointerId;
    const rect = e.currentTarget.getBoundingClientRect();
    joyOrigin.current = {
      x: rect.left + rect.width / 2,
      y: rect.top + rect.height / 2,
    };
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    updateJoystick(e.clientX, e.clientY);
  };

  const handleJoyUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== joyPointerId.current) return;
    e.stopPropagation();
    resetJoystick();
  };

  const handleLookDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (lookPointerId.current !== null) return;
    unlockStudioAudio();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    lookPointerId.current = e.pointerId;
    lookLast.current = { x: e.clientX, y: e.clientY };
  };

  const handleLookMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== lookPointerId.current) return;
    e.stopPropagation();
    const dx = e.clientX - lookLast.current.x;
    const dy = e.clientY - lookLast.current.y;
    lookLast.current = { x: e.clientX, y: e.clientY };
    inputRef.current.lookDeltaX += dx;
    inputRef.current.lookDeltaY += dy;
  };

  const handleLookUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerId !== lookPointerId.current) return;
    e.stopPropagation();
    lookPointerId.current = null;
  };

  const handleFireDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    unlockStudioAudio();
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    firePointerId.current = e.pointerId;
    inputRef.current.firing = true;
    setIsFiring(true);
  };

  const handleFireUp = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (firePointerId.current !== null && e.pointerId !== firePointerId.current) {
      return;
    }
    e.stopPropagation();
    firePointerId.current = null;
    inputRef.current.firing = false;
    setIsFiring(false);
  };

  const handleJumpDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    unlockStudioAudio();
    e.stopPropagation();
    inputRef.current.jumpQueued = true;
  };

  return (
    <div className="pointer-events-none absolute inset-0 z-20 select-none overflow-hidden">
      {/* Right-half invisible touch aim pad for smooth camera rotation */}
      <div
        aria-label="Зона поворота камеры"
        onPointerDown={handleLookDown}
        onPointerMove={handleLookMove}
        onPointerUp={handleLookUp}
        onPointerCancel={handleLookUp}
        className="pointer-events-auto absolute top-14 right-0 bottom-24 w-1/2 touch-none"
      />

      {/* Left Virtual Movement Joystick */}
      <div
        aria-label="Джойстик передвижения"
        onPointerDown={handleJoyDown}
        onPointerMove={handleJoyMove}
        onPointerUp={handleJoyUp}
        onPointerCancel={handleJoyUp}
        className={`pointer-events-auto absolute left-4 bottom-24 sm:bottom-28 w-28 h-28 rounded-full border-2 touch-none flex items-center justify-center transition-colors ${
          isSprinting
            ? 'bg-amber-500/15 border-amber-400/75'
            : 'bg-black/35 border-white/25'
        }`}
      >
        <div
          className={`w-12 h-12 rounded-full border flex items-center justify-center shadow-lg ${
            isSprinting
              ? 'bg-amber-400/80 border-amber-200'
              : 'bg-white/30 border-white/60'
          }`}
          style={{
            transform: `translate3d(${knobOffset.x}px, ${knobOffset.y}px, 0)`,
          }}
        >
          <div className="w-3 h-3 rounded-full bg-white/90" />
        </div>
        <span className="pointer-events-none absolute -top-5 text-[10px] font-semibold tracking-wide text-slate-200 drop-shadow">
          {isSprinting ? 'БЕГ' : 'ХОДЬБА'}
        </span>
      </div>

      {/* Right Action Buttons: Fire, Jump, Camera */}
      <div className="pointer-events-auto absolute right-4 bottom-24 sm:bottom-28 flex items-end gap-3 touch-none">
        <div className="flex flex-col items-center gap-2.5">
          <button
            type="button"
            onClick={onToggleView}
            title="Переключить камеру"
            className="w-12 h-12 rounded-full bg-[#161a24]/85 border border-white/25 text-slate-100 flex items-center justify-center active:scale-95 transition-transform shadow-lg"
          >
            {viewMode === 'fps' ? (
              <Eye className="w-5 h-5 text-amber-300" />
            ) : (
              <Video className="w-5 h-5" />
            )}
          </button>

          <button
            type="button"
            onPointerDown={handleJumpDown}
            aria-label="Прыжок"
            className="w-14 h-14 rounded-full bg-[#161a24]/85 border border-sky-400/55 text-sky-200 flex flex-col items-center justify-center active:scale-95 transition-transform shadow-lg"
          >
            <ArrowUp className="w-5 h-5" />
            <span className="text-[9px] font-bold leading-none mt-0.5">
              ПРЫЖОК
            </span>
          </button>
        </div>

        <button
          type="button"
          onPointerDown={handleFireDown}
          onPointerUp={handleFireUp}
          onPointerCancel={handleFireUp}
          aria-label="Огонь"
          className={`w-20 h-20 rounded-full border-2 flex flex-col items-center justify-center shadow-2xl active:scale-95 transition-transform touch-none ${
            isFiring
              ? 'bg-red-500/90 border-amber-300 text-white'
              : 'bg-red-600/75 border-red-300/80 text-white'
          }`}
        >
          <Crosshair className="w-7 h-7" />
          <span className="text-[10px] font-bold tracking-wide mt-0.5">
            ОГОНЬ
          </span>
        </button>
      </div>
    </div>
  );
};
