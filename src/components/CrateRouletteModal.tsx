import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, FastForward, RotateCcw, Sparkles, X } from 'lucide-react';
import {
  CrateDefinition,
  CrateDropResult,
  UnitDefinition,
  UnitTypeId,
} from '../types/td';
import { playStudioSound } from '../utils/studioAudio';

interface CrateRouletteModalProps {
  crate: CrateDefinition;
  drop: CrateDropResult;
  units: UnitDefinition[];
  unitPortraits: Partial<Record<UnitTypeId, string>>;
  muted: boolean;
  canSpinAgain: boolean;
  onComplete: () => void;
  onSpinAgain: () => void;
  onClose: () => void;
}

interface ReelCard {
  uid: number;
  unit: UnitDefinition;
  weight: number;
  rarityLabel: string;
  rarityColor: string;
  rarityGlow: string;
}

const CARD_W = 132;
const CARD_GAP = 10;
const STEP = CARD_W + CARD_GAP;
const TOTAL_CARDS = 48;
const WIN_INDEX = 38;
const SPIN_DURATION_MS = 4600;

function getRarityMeta(weight: number): {
  label: string;
  color: string;
  glow: string;
} {
  if (weight <= 10) {
    return {
      label: 'Тайное',
      color: '#f59e0b',
      glow: 'rgba(245, 158, 11, 0.45)',
    };
  }
  if (weight <= 16) {
    return {
      label: 'Засекреченное',
      color: '#ec4899',
      glow: 'rgba(236, 72, 153, 0.38)',
    };
  }
  if (weight <= 23) {
    return {
      label: 'Запрещённое',
      color: '#a855f7',
      glow: 'rgba(168, 85, 247, 0.34)',
    };
  }
  return {
    label: 'Армейское',
    color: '#3b82f6',
    glow: 'rgba(59, 130, 246, 0.30)',
  };
}

function pickWeightedPoolEntry(
  crate: CrateDefinition,
  units: UnitDefinition[]
): { unit: UnitDefinition; weight: number } {
  const totalWeight = crate.pool.reduce((s, e) => s + e.weight, 0);
  let r = Math.random() * totalWeight;
  for (const entry of crate.pool) {
    r -= entry.weight;
    if (r <= 0) {
      const unit = units.find((u) => u.id === entry.unitId) ?? units[0];
      return { unit, weight: entry.weight };
    }
  }
  const fallback = crate.pool[0];
  return {
    unit: units.find((u) => u.id === fallback.unitId) ?? units[0],
    weight: fallback.weight,
  };
}

export const CrateRouletteModal: React.FC<CrateRouletteModalProps> = ({
  crate,
  drop,
  units,
  unitPortraits,
  muted,
  canSpinAgain,
  onComplete,
  onSpinAgain,
  onClose,
}) => {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const completedRef = useRef(false);
  const skippedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const mutedRef = useRef(muted);
  onCompleteRef.current = onComplete;
  mutedRef.current = muted;

  const [finished, setFinished] = useState(false);

  const subOffset = useMemo(
    () => (Math.random() - 0.5) * (CARD_W * 0.58),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [crate.id, drop.unit.id]
  );

  const cards = useMemo<ReelCard[]>(() => {
    const winEntry = crate.pool.find((e) => e.unitId === drop.unit.id);
    const list: ReelCard[] = [];
    for (let i = 0; i < TOTAL_CARDS; i++) {
      const picked =
        i === WIN_INDEX
          ? { unit: drop.unit, weight: winEntry?.weight ?? 15 }
          : pickWeightedPoolEntry(crate, units);
      const rarity = getRarityMeta(picked.weight);
      list.push({
        uid: i,
        unit: picked.unit,
        weight: picked.weight,
        rarityLabel: rarity.label,
        rarityColor: rarity.color,
        rarityGlow: rarity.glow,
      });
    }
    return list;
  }, [crate, drop.unit, units]);

  const winCard = cards[WIN_INDEX];

  const finishSpin = () => {
    if (completedRef.current) return;
    completedRef.current = true;
    setFinished(true);
    onCompleteRef.current();
  };

  useEffect(() => {
    completedRef.current = false;
    skippedRef.current = false;
    setFinished(false);

    const vp = viewportRef.current;
    const track = trackRef.current;
    if (!vp || !track) return;

    const getTargetTranslateX = () => {
      const center = (vp.clientWidth || 640) / 2;
      return -(WIN_INDEX * STEP + CARD_W / 2 + subOffset - center);
    };

    const startX = -STEP * 1.5;
    track.style.transform = `translate3d(${startX.toFixed(2)}px, 0, 0)`;
    let rafId = 0;
    let startTime: number | null = null;
    let lastTickCardIdx = -1;

    const step = (now: number) => {
      if (startTime === null) startTime = now;
      if (skippedRef.current) {
        const finalX = getTargetTranslateX();
        track.style.transform = `translate3d(${finalX.toFixed(2)}px, 0, 0)`;
        finishSpin();
        return;
      }

      const elapsed = Math.max(0, now - startTime);
      const t = Math.min(1, elapsed / SPIN_DURATION_MS);
      // CS-style smooth fast launch + long dramatic deceleration
      const eased = 1 - Math.pow(1 - t, 4.1);
      const targetX = getTargetTranslateX();
      const curX = startX + (targetX - startX) * eased;
      track.style.transform = `translate3d(${curX.toFixed(2)}px, 0, 0)`;

      const center = (vp.clientWidth || 640) / 2;
      const cardUnderNeedle = Math.floor((center - curX) / STEP);
      if (cardUnderNeedle !== lastTickCardIdx) {
        lastTickCardIdx = cardUnderNeedle;
        if (t < 0.995) {
          playStudioSound('crateTick', mutedRef.current);
        }
      }

      if (t < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        track.style.transform = `translate3d(${targetX.toFixed(2)}px, 0, 0)`;
        finishSpin();
      }
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [cards, subOffset]);

  const handleSkip = () => {
    skippedRef.current = true;
    const vp = viewportRef.current;
    const track = trackRef.current;
    if (vp && track) {
      const center = (vp.clientWidth || 640) / 2;
      const finalX = -(WIN_INDEX * STEP + CARD_W / 2 + subOffset - center);
      track.style.transform = `translate3d(${finalX.toFixed(2)}px, 0, 0)`;
    }
    finishSpin();
  };

  return (
    <div className="fixed inset-0 z-[60] bg-black/82 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-3xl rounded-xl bg-[#161922] border border-white/15 shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 bg-[#1d212d] border-b border-white/10">
          <div className="flex items-center gap-2.5">
            <div
              className="w-8 h-8 rounded-md flex items-center justify-center border border-white/15"
              style={{ backgroundColor: `${crate.accentColor}26` }}
            >
              <Box className="w-4 h-4" style={{ color: crate.accentColor }} />
            </div>
            <div>
              <h3 className="text-sm font-bold text-white">{crate.nameRu}</h3>
              <p className="text-[11px] text-slate-400">
                {finished
                  ? 'Предмет получен!'
                  : 'Идёт прокрутка кейса...'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {!finished ? (
              <button
                type="button"
                onClick={handleSkip}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-white/8 hover:bg-white/15 text-xs font-semibold text-slate-200 transition-colors"
              >
                <FastForward className="w-3.5 h-3.5" />
                <span>Пропустить</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 rounded hover:bg-white/10 text-slate-300"
                aria-label="Закрыть окно кейса"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* CS-Style Roulette Viewport */}
        <div className="p-5 bg-[#11141c]">
          <div
            ref={viewportRef}
            className="relative w-full h-44 rounded-lg bg-[#0b0e14] border border-white/12 overflow-hidden shadow-inner"
          >
            {/* Top & bottom center markers + laser needle */}
            <div
              className="pointer-events-none absolute top-0 bottom-0 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
              aria-hidden="true"
            >
              <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-t-[9px] border-l-transparent border-r-transparent border-t-amber-400 drop-shadow" />
              <div className="w-[3px] flex-1 bg-gradient-to-b from-amber-400 via-rose-500 to-amber-400 shadow-[0_0_12px_rgba(244,63,94,0.9)]" />
              <div className="w-0 h-0 border-l-[7px] border-r-[7px] border-b-[9px] border-l-transparent border-r-transparent border-b-amber-400 drop-shadow" />
            </div>

            {/* Edge vignette */}
            <div className="pointer-events-none absolute inset-y-0 left-0 w-24 z-10 bg-gradient-to-r from-[#0b0e14] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-24 z-10 bg-gradient-to-l from-[#0b0e14] to-transparent" />

            {/* Moving track */}
            <div
              ref={trackRef}
              className="absolute left-0 top-4 flex items-center w-max will-change-transform"
              style={{ gap: `${CARD_GAP}px` }}
            >
              {cards.map((c, idx) => {
                const isWinner = finished && idx === WIN_INDEX;
                const portrait = unitPortraits[c.unit.id];
                return (
                  <div
                    key={c.uid}
                    style={{
                      width: `${CARD_W}px`,
                      boxShadow: isWinner
                        ? `0 0 24px ${c.rarityGlow}, inset 0 0 18px ${c.rarityGlow}`
                        : undefined,
                      borderColor: isWinner ? c.rarityColor : undefined,
                    }}
                    className={`shrink-0 h-36 rounded-md bg-[#1a1f2b] border transition-transform duration-300 flex flex-col overflow-hidden ${
                      isWinner ? 'scale-105 border-2' : 'border-white/10'
                    }`}
                  >
                    <div className="flex-1 flex items-center justify-center p-2 bg-gradient-to-b from-[#232938] to-[#151923] relative">
                      {portrait ? (
                        <img
                          src={portrait}
                          alt={c.unit.nameRu}
                          className="w-20 h-20 object-contain drop-shadow-md select-none"
                          draggable={false}
                        />
                      ) : (
                        <div className="text-xs font-bold text-slate-300">
                          {c.unit.nameRu}
                        </div>
                      )}
                    </div>
                    <div
                      className="px-2 py-1.5 bg-[#141822] border-b-[4px]"
                      style={{ borderBottomColor: c.rarityColor }}
                    >
                      <div className="text-[11px] font-bold text-white truncate">
                        {c.unit.nameRu}
                      </div>
                      <div
                        className="text-[10px] font-semibold truncate"
                        style={{ color: c.rarityColor }}
                      >
                        {c.rarityLabel}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Winner Reveal Panel */}
          <div className="mt-4 min-h-[116px] flex items-center justify-center">
            {finished ? (
              <div
                className="w-full p-4 rounded-lg bg-[#1b202c] border flex flex-wrap sm:flex-nowrap items-center justify-between gap-4"
                style={{
                  borderColor: winCard.rarityColor,
                  boxShadow: `0 0 28px ${winCard.rarityGlow}`,
                }}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {unitPortraits[drop.unit.id] && (
                    <img
                      src={unitPortraits[drop.unit.id]}
                      alt={drop.unit.nameRu}
                      className="w-16 h-16 rounded-md object-cover bg-[#11141c] border shrink-0"
                      style={{ borderColor: winCard.rarityColor }}
                    />
                  )}
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wide text-black"
                        style={{ backgroundColor: winCard.rarityColor }}
                      >
                        {winCard.rarityLabel}
                      </span>
                      <span className="flex items-center gap-1 text-sm font-bold text-white">
                        <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                        <span>{drop.unit.nameRu}</span>
                      </span>
                    </div>
                    <p className="text-xs text-slate-200 mt-1">
                      {drop.isDuplicate
                        ? `Повторка! Компенсация: +${drop.bonusCredits} кредитов и +${drop.bonusXp} XP.`
                        : `Новый боец разблокирован в отряд! Бонус +${drop.bonusXp} XP.`}
                    </p>
                    <p className="text-[11px] font-mono text-amber-300 mt-0.5">
                      Урон: {drop.unit.damage} · Дальность: {drop.unit.range} · Скорость:{' '}
                      {drop.unit.fireRate}/с
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
                  {canSpinAgain && (
                    <button
                      type="button"
                      onClick={onSpinAgain}
                      className="flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-violet-600 hover:bg-violet-500 text-xs font-bold text-white transition-colors whitespace-nowrap"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>Ещё ({crate.costCredits})</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white transition-colors whitespace-nowrap"
                  >
                    Забрать
                  </button>
                </div>
              </div>
            ) : (
              <div className="text-xs text-slate-400 flex items-center gap-2">
                <span className="inline-block w-2 h-2 rounded-full bg-amber-400 animate-ping" />
                <span>Рулетка выбирает бойца из «{crate.nameRu}»...</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
