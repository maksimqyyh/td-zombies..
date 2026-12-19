import { BuffRarity, UnitBuff } from '../types/td';

export const MAX_UNIT_LEVEL = 10;

export function getUpgradeCost(unitCost: number, currentLevel: number): number {
  return Math.round(unitCost * 0.55 * currentLevel);
}

const PREFIXES = [
  'Бронебойный',
  'Усиленный',
  'Штурмовой',
  'Тактический',
  'Турбо',
  'Снайперский',
  'Вольфрамовый',
  'Калиброванный',
  'Элитный',
  'Гвардейский',
];

const SUFFIXES = [
  'импульс',
  'калибр',
  'заряд',
  'фокус',
  'шквал',
  'прицел',
  'удар',
  'натиск',
  'разгон',
  'протокол',
];

function formatSummary(b: {
  damagePct: number;
  fireRatePct: number;
  rangePct: number;
  aoePct: number;
  critChancePct: number;
}): string {
  const parts: string[] = [];
  if (b.damagePct > 0) parts.push(`+${b.damagePct}% урон`);
  if (b.fireRatePct > 0) parts.push(`+${b.fireRatePct}% скорость`);
  if (b.rangePct > 0) parts.push(`+${b.rangePct}% дальность`);
  if (b.aoePct > 0) parts.push(`+${b.aoePct}% AoE`);
  if (b.critChancePct > 0) parts.push(`${b.critChancePct}% крит x2`);
  return parts.join(', ');
}

function getRarityAndColor(index0: number): {
  rarity: BuffRarity;
  accentColor: string;
} {
  if (index0 >= 90) return { rarity: 'Легендарный', accentColor: '#facc15' };
  if (index0 >= 65) return { rarity: 'Эпический', accentColor: '#c084fc' };
  if (index0 >= 30) return { rarity: 'Редкий', accentColor: '#38bdf8' };
  return { rarity: 'Обычный', accentColor: '#4ade80' };
}

export const UNIT_BUFFS_100: UnitBuff[] = Array.from(
  { length: 100 },
  (_, i) => {
    const id = i + 1;
    const prefix = PREFIXES[i % PREFIXES.length];
    const suffix = SUFFIXES[Math.floor(i / PREFIXES.length)];
    const tierBoost = Math.floor(i / 20) * 5; // 0, 5, 10, 15, 20

    let damagePct = 0;
    let fireRatePct = 0;
    let rangePct = 0;
    let aoePct = 0;
    let critChancePct = 0;

    if (i < 18) {
      // Pure Damage focus (+25%..+55%)
      damagePct = 25 + (i % 7) * 5 + Math.floor(tierBoost * 0.5);
    } else if (i < 36) {
      // Pure Fire Rate focus (+25%..+55%)
      fireRatePct = 25 + ((i - 18) % 7) * 5 + Math.floor(tierBoost * 0.5);
    } else if (i < 50) {
      // Range + Optics (+20%..+45%)
      rangePct = 20 + ((i - 36) % 6) * 5;
      if (i % 2 === 0) damagePct = 15;
    } else if (i < 66) {
      // Critical Hit x2 (+20%..+45% crit chance)
      critChancePct = 20 + ((i - 50) % 6) * 5;
      if (i % 2 === 1) damagePct = 15;
    } else if (i < 80) {
      // Splash / Explosive AoE
      aoePct = 25 + ((i - 66) % 6) * 5;
      damagePct = 15 + ((i - 66) % 3) * 5;
    } else if (i < 90) {
      // Hybrid Assault (Damage + Fire Rate)
      damagePct = 20 + ((i - 80) % 5) * 4;
      fireRatePct = 20 + ((i - 80) % 5) * 4;
    } else {
      // Legendary Level 10 Apex Buffs (#91..#100)
      damagePct = 35 + (i - 90) * 2;
      fireRatePct = 30 + (i - 90) * 2;
      rangePct = 20 + (i - 90);
      critChancePct = 25;
    }

    const { rarity, accentColor } = getRarityAndColor(i);
    const stats = { damagePct, fireRatePct, rangePct, aoePct, critChancePct };

    return {
      id,
      nameRu: `${prefix} ${suffix} #${id}`,
      summaryRu: formatSummary(stats),
      rarity,
      accentColor,
      ...stats,
    };
  }
);

export function getBuffById(buffId?: number): UnitBuff | undefined {
  if (!buffId) return undefined;
  return UNIT_BUFFS_100.find((b) => b.id === buffId);
}

export function rollRandomBuffId(): number {
  return Math.floor(Math.random() * UNIT_BUFFS_100.length) + 1;
}
