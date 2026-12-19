import React, { useEffect, useState } from 'react';
import {
  Award,
  Box,
  Play,
  ShoppingBag,
  Smartphone,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { GAME_MODES } from '../data/tdUnitsAndLuau';
import { GameModeId } from '../types/td';
import { playStudioSound, unlockStudioAudio } from '../utils/studioAudio';

interface LoadingScreenProps {
  onComplete: () => void;
}

const LOADING_STAGES = [
  'Инициализация 3D-арены и текстур…',
  'Загрузка бойцов и зомби…',
  'Подключение звуков шагов и стрельбы…',
  'Готово к бою!',
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [fading, setFading] = useState(false);

  useEffect(() => {
    const start = performance.now();
    const duration = 1450;
    let rafId = 0;
    let doneTimer = 0;

    const frame = (now: number) => {
      const elapsed = now - start;
      const pct = Math.min(100, Math.round((elapsed / duration) * 100));
      setProgress(pct);
      if (pct < 100) {
        rafId = requestAnimationFrame(frame);
      } else {
        setFading(true);
        doneTimer = window.setTimeout(onComplete, 320);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => {
      cancelAnimationFrame(rafId);
      if (doneTimer) window.clearTimeout(doneTimer);
    };
  }, [onComplete]);

  const stageIndex =
    progress < 30 ? 0 : progress < 65 ? 1 : progress < 95 ? 2 : 3;

  return (
    <div
      className={`fixed inset-0 z-[100] bg-[#0e131d] flex flex-col items-center justify-center px-6 text-center transition-opacity duration-300 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden shadow-2xl border border-amber-400/40 mb-6 bg-[#172030]">
        <img
          src="/icon.svg"
          alt="TD Zombies"
          className="w-full h-full object-cover"
        />
      </div>

      <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white">
        Tower Defense
      </h1>
      <p className="text-sm sm:text-base font-bold text-amber-400 tracking-wide mt-1">
        Военные vs Зомби
      </p>

      <div className="w-full max-w-xs sm:max-w-sm mt-8">
        <div className="h-3 w-full rounded-md bg-[#1d2535] border border-white/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 via-amber-400 to-amber-500 transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className="flex items-center justify-between mt-2.5 text-xs">
          <span className="text-slate-300 truncate pr-2">
            {LOADING_STAGES[stageIndex]}
          </span>
          <span className="font-mono font-bold tabular-nums text-amber-300 shrink-0">
            {progress}%
          </span>
        </div>
      </div>

      <p className="absolute bottom-6 text-[11px] text-slate-500 tracking-wide">
        Поддержка сенсорного управления, звука и установки на телефон
      </p>
    </div>
  );
};

interface MainMenuOverlayProps {
  playerLevel: number;
  lobbyCredits: number;
  unlockedCount: number;
  totalUnits: number;
  claimableContractsCount: number;
  muted: boolean;
  onPlay: () => void;
  onSelectMode: (modeId: GameModeId) => void;
  onOpenShop: (tab: 'units' | 'cases' | 'contracts') => void;
  onOpenApkModal: () => void;
  onToggleMute: () => void;
}

export const MainMenuOverlay: React.FC<MainMenuOverlayProps> = ({
  playerLevel,
  lobbyCredits,
  unlockedCount,
  totalUnits,
  claimableContractsCount,
  muted,
  onPlay,
  onSelectMode,
  onOpenShop,
  onOpenApkModal,
  onToggleMute,
}) => {
  const handlePressPlay = () => {
    unlockStudioAudio();
    playStudioSound('menuStart', muted);
    onPlay();
  };

  const handleModeClick = (modeId: GameModeId) => {
    unlockStudioAudio();
    playStudioSound('menuStart', muted);
    onSelectMode(modeId);
  };

  const handleUi = (fn: () => void) => {
    unlockStudioAudio();
    playStudioSound('uiClick', muted);
    fn();
  };

  return (
    <div className="fixed inset-0 z-[80] bg-[#0e131d]/78 flex flex-col items-center justify-between p-4 sm:p-8 overflow-y-auto">
      {/* Top Bar */}
      <div className="w-full max-w-2xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 text-xs sm:text-sm font-semibold text-slate-200 bg-[#151c29]/90 border border-white/10 rounded-lg px-3.5 py-2">
          <span className="font-mono font-bold text-sky-400">
            Ур. {playerLevel}
          </span>
          <span className="text-slate-600">/</span>
          <span className="font-mono font-bold text-amber-400 tabular-nums">
            {lobbyCredits} кред.
          </span>
          <span className="text-slate-600 hidden sm:inline">/</span>
          <span className="text-slate-300 hidden sm:inline">
            Бойцы: {unlockedCount}/{totalUnits}
          </span>
        </div>

        <button
          type="button"
          onClick={() => handleUi(onToggleMute)}
          aria-label={muted ? 'Включить звук' : 'Выключить звук'}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#151c29]/90 border border-white/10 text-xs font-semibold text-slate-200 hover:bg-[#1e2738]"
        >
          {muted ? (
            <VolumeX className="w-4 h-4 text-slate-400" />
          ) : (
            <Volume2 className="w-4 h-4 text-emerald-400" />
          )}
          <span className="hidden sm:inline">{muted ? 'Тихо' : 'Звук'}</span>
        </button>
      </div>

      {/* Center Hero Title + Primary Actions */}
      <div className="w-full max-w-md flex flex-col items-center text-center my-6">
        <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-amber-400/50 shadow-2xl mb-4 bg-[#172030]">
          <img
            src="/icon.svg"
            alt="TD Zombies"
            className="w-full h-full object-cover"
          />
        </div>

        <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white drop-shadow-lg">
          Tower Defense
        </h1>
        <p className="text-sm sm:text-lg font-bold text-amber-400 mt-1">
          Военные vs Зомби
        </p>

        <button
          type="button"
          onClick={handlePressPlay}
          className="mt-7 w-full flex items-center justify-center gap-3 px-6 py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-base sm:text-lg font-black text-white shadow-xl border border-emerald-300/40 transition-all"
        >
          <Play className="w-5 h-5 fill-current" />
          <span>ИГРАТЬ</span>
        </button>

        {/* Quick Mode Selector */}
        <div className="w-full grid grid-cols-3 gap-2 mt-3">
          {GAME_MODES.map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => handleModeClick(m.id)}
              className="py-2.5 px-2 rounded-lg text-xs font-bold text-white border border-white/15 active:scale-95 transition-transform shadow-md"
              style={{ backgroundColor: m.accentColor }}
            >
              <div>{m.nameRu.replace(' режим', '')}</div>
              <div className="text-[10px] font-normal opacity-90 mt-0.5">
                {m.maxWaves} волн
              </div>
            </button>
          ))}
        </div>

        {/* Secondary Menu Actions */}
        <div className="w-full grid grid-cols-2 gap-2 mt-3">
          <button
            type="button"
            onClick={() => handleUi(() => onOpenShop('units'))}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg bg-[#1b2333]/95 hover:bg-[#242f45] border border-white/10 text-xs sm:text-sm font-bold text-amber-300 active:scale-95 transition-transform"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Магазин</span>
          </button>

          <button
            type="button"
            onClick={() => handleUi(() => onOpenShop('cases'))}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg bg-[#1b2333]/95 hover:bg-[#242f45] border border-white/10 text-xs sm:text-sm font-bold text-violet-300 active:scale-95 transition-transform"
          >
            <Box className="w-4 h-4" />
            <span>Кейсы</span>
          </button>

          <button
            type="button"
            onClick={() => handleUi(() => onOpenShop('contracts'))}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg bg-[#1b2333]/95 hover:bg-[#242f45] border border-white/10 text-xs sm:text-sm font-bold text-emerald-300 active:scale-95 transition-transform"
          >
            <Award className="w-4 h-4" />
            <span>
              Контракты
              {claimableContractsCount > 0
                ? ` (${claimableContractsCount})`
                : ''}
            </span>
          </button>

          <button
            type="button"
            onClick={() => handleUi(onOpenApkModal)}
            className="flex items-center justify-center gap-2 py-3 px-3 rounded-lg bg-[#0078d4]/90 hover:bg-[#0086ed] border border-sky-300/30 text-xs sm:text-sm font-bold text-white active:scale-95 transition-transform"
          >
            <Smartphone className="w-4 h-4" />
            <span>Установить / APK</span>
          </button>
        </div>
      </div>

      <p className="text-[11px] text-slate-400 text-center max-w-sm">
        На телефоне в режиме 1-го лица доступны джойстик, поворот экрана пальцем, прыжок, шаги и стрельба.
      </p>
    </div>
  );
};
